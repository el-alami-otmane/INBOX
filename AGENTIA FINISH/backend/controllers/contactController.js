const Contact = require('../models/Contact');
const Settings = require('../models/Settings');
const { callAI } = require('../services/aiService');
const { sendEmail } = require('../services/emailService');
const { processMembershipApplication } = require('../services/membershipAIService');

// ----- Get all contacts (with filtering) -----
exports.getContacts = async (req, res) => {
  try {
    const { status, search } = req.query;
    const filter = {};

    if (status && status !== 'all') {
      filter.status = status;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { subject: { $regex: search, $options: 'i' } },
        { message: { $regex: search, $options: 'i' } },
      ];
    }

    const contacts = await Contact.find(filter).sort({ createdAt: -1 });
    res.json(contacts);
  } catch (error) {
    console.error('Get contacts error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// ----- Get single contact -----
exports.getContact = async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);
    if (!contact) {
      return res.status(404).json({ error: 'Contact not found' });
    }
    res.json(contact);
  } catch (error) {
    console.error('Get contact error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// ----- Create contact (public) -----
exports.createContact = async (req, res) => {
  try {
    const {
      name, email, phone, subject, message, type,
      country, company, position, sector, website
    } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Name, email, and message are required' });
    }

    const contact = new Contact({
      name,
      email,
      phone,
      subject,
      message,
      type: type || 'contact',
      country,
      company,
      position,
      sector,
      website,
    });
    await contact.save();

    // Auto-reply only for general contacts (not membership)
    const settings = await Settings.getSettings();
    if (type !== 'membership' && settings.autoReply && settings.apiKey && settings.pdfText && settings.gmailUser && settings.gmailAppPassword) {
      // Fire and forget – don't wait for the reply to finish
      generateAndSendAutoReply(contact, settings);
    }

    res.status(201).json({ message: 'Contact saved successfully', contactId: contact._id });
  } catch (error) {
    console.error('Create contact error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// ----- Update contact -----
exports.updateContact = async (req, res) => {
  try {
    const { status, reply } = req.body;
    const contact = await Contact.findById(req.params.id);
    if (!contact) {
      return res.status(404).json({ error: 'Contact not found' });
    }

    if (status) contact.status = status;

    if (reply) {
      if (typeof reply === 'string') {
        contact.reply = {
          status: 'prepared',
          content: reply,
          type: 'manual',
          sentAt: new Date(),
        };
      } else if (typeof reply === 'object' && reply !== null) {
        contact.reply = {
          status: reply.status || 'prepared',
          content: reply.content || '',
          type: reply.type || 'manual',
          sentAt: reply.sentAt ? new Date(reply.sentAt) : new Date(),
        };
      }
    }

    await contact.save();
    res.json(contact);
  } catch (error) {
    console.error('Update contact error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// ----- Delete contact -----
exports.deleteContact = async (req, res) => {
  try {
    const contact = await Contact.findByIdAndDelete(req.params.id);
    if (!contact) {
      return res.status(404).json({ error: 'Contact not found' });
    }
    res.json({ message: 'Contact deleted successfully' });
  } catch (error) {
    console.error('Delete contact error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// ================================================================
// ----- Helper: Generate and send auto-reply (for general contacts) -----
// ================================================================
async function generateAndSendAutoReply(contact, settings) {
  try {
    // Validate required settings
    if (!settings.gmailUser || !settings.gmailAppPassword) {
      console.error('❌ Gmail credentials missing. Auto-reply aborted.');
      return;
    }
    if (!settings.apiKey) {
      console.error('❌ AI API key missing. Auto-reply aborted.');
      return;
    }

    // Build the prompt with strict "only from knowledge base" instruction
    const prompt = `
Vous êtes un assistant professionnel pour CACS Africa.
Vous disposez d'une base de connaissances (ci-dessous).
Vous devez répondre UNIQUEMENT en utilisant les informations de cette base.
Si vous ne trouvez pas la réponse dans la base, dites exactement :
"Je n'ai pas cette information dans ma base de données. Veuillez contacter notre équipe pour plus de détails."
N'inventez rien, ne répondez pas de manière générale.

BASE DE CONNAISSANCES :
${settings.pdfText ? settings.pdfText.slice(0, 10000) : 'Aucune base de connaissances fournie.'}

QUESTION DE L'UTILISATEUR :
Nom : ${contact.name || 'Non renseigné'}
Email : ${contact.email || 'Non renseigné'}
Sujet : ${contact.subject || 'Sans sujet'}
Message :
${contact.message || 'Aucun message'}

INSTRUCTIONS :
- Répondez directement à la question posée.
- Utilisez le nom de l'utilisateur pour personnaliser la réponse.
- Si la question est vague, demandez des précisions sur ce qu'il cherche.
- Votre réponse doit être professionnelle, en français.
- Terminez par la signature : "Cordialement, L'équipe CACS Africa".
- Ne copiez pas le message original, répondez-y.

RÉPONSE :
`;

    console.log(`🤖 Generating AI reply for ${contact.email}...`);
    const aiReply = await callAI(settings.provider, settings.apiKey, prompt);

    // Save reply to contact
    contact.reply = {
      status: 'sent',
      content: aiReply,
      type: 'auto',
      sentAt: new Date(),
    };
    await contact.save();

    // Send email
    const subject = `Re: ${contact.subject || 'Votre message'}`;
    const html = aiReply.replace(/\n/g, '<br>');
    console.log(`📧 Sending email to ${contact.email}...`);
    await sendEmail({
      to: contact.email,
      subject,
      html: `<p>${html}</p>`,
      gmailUser: settings.gmailUser,
      gmailAppPassword: settings.gmailAppPassword,
    });

    console.log(`✅ Auto-reply sent to ${contact.email}`);
  } catch (error) {
    console.error('❌ Auto-reply failed:', error.message);
    try {
      contact.reply.status = 'failed';
      await contact.save();
    } catch (e) {
      console.error('Failed to update contact reply status:', e);
    }
  }
}

// ================================================================
// ----- Manual AI generation (admin) -----
// ================================================================
exports.generateAIReply = async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);
    if (!contact) {
      return res.status(404).json({ error: 'Contact not found' });
    }

    const settings = await Settings.getSettings();
    if (!settings.apiKey) {
      return res.status(400).json({ error: 'AI not configured (API key missing)' });
    }

    let aiReply;

    // If it's a membership application, use the membership AI service
    if (contact.type === 'membership') {
      const application = {
        name: contact.name,
        email: contact.email,
        phone: contact.phone || '',
        country: contact.country || '',
        company: contact.company || '',
        position: contact.position || '',
        sector: contact.sector || '',
        website: contact.website || '',
        message: contact.message || '',
      };
      aiReply = await processMembershipApplication(application, settings.provider, settings.apiKey);
    } else {
      // General contact message – must have knowledge base
      if (!settings.pdfText) {
        return res.status(400).json({ error: 'Knowledge base missing. Please upload a PDF/JSON.' });
      }

      const prompt = `
Vous êtes un assistant professionnel pour CACS Africa.
Vous avez accès à la base de connaissances suivante.
Vous devez répondre UNIQUEMENT en vous basant sur ces informations.
Si la réponse n'y figure pas, dites exactement :
"Je n'ai pas cette information dans ma base de données. Veuillez contacter notre équipe pour plus de détails."
N'inventez rien.

BASE DE CONNAISSANCES :
${settings.pdfText.slice(0, 10000)}

MESSAGE DE L'UTILISATEUR :
Nom: ${contact.name}
Email: ${contact.email}
Sujet: ${contact.subject || 'Sans sujet'}
Message: ${contact.message}

INSTRUCTIONS :
- Répondez en français, de manière professionnelle.
- Utilisez le nom de l'utilisateur.
- Terminez par "Cordialement, L'équipe CACS Africa".
- Ne répondez pas si la réponse n'est pas dans la base (dites le message ci-dessus).

RÉPONSE :
`;
      aiReply = await callAI(settings.provider, settings.apiKey, prompt);
    }

    // Return the generated reply (frontend will display and optionally save it)
    res.json({ reply: aiReply });
  } catch (error) {
    console.error('Generate AI reply error:', error);
    res.status(500).json({ error: error.message });
  }
};