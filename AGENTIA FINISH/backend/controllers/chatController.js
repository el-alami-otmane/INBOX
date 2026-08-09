const Settings = require('../models/Settings');
const { callAI } = require('../services/aiService');

// Chat endpoint
exports.chat = async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const settings = await Settings.getSettings();
    if (!settings.chatbotEnabled) {
      return res.status(403).json({ error: 'Chatbot is disabled by administrator' });
    }

    if (!settings.apiKey || !settings.pdfText) {
      return res.status(400).json({ error: 'AI not configured' });
    }

    const prompt = `
Vous êtes un assistant pour la CACS Africa.
Répondez UNIQUEMENT avec la base de connaissances.
Si la réponse n'y est pas, dites : "Désolé, je n'ai pas trouvé cette information."

Base de connaissances:
${settings.pdfText.slice(0, 10000)}

Question de l'utilisateur: ${message}

Réponse (en français, claire et professionnelle):
`;

    const reply = await callAI(settings.provider, settings.apiKey, prompt);
    res.json({ reply });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: error.message });
  }
};