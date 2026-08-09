const nodemailer = require('nodemailer');

async function sendEmail({ to, subject, html, gmailUser, gmailAppPassword }) {
  if (!gmailUser || !gmailAppPassword) {
    throw new Error('Gmail credentials not configured');
  }

  // Remove any spaces from the password (just in case)
  const cleanPassword = gmailAppPassword.replace(/\s/g, '');

  // Use explicit SMTP settings (more reliable)
  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true, // SSL
    auth: {
      user: gmailUser,
      pass: cleanPassword,
    },
  });

  const mailOptions = {
    from: gmailUser,
    to,
    subject,
    html,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Email sent to ${to}`, info.messageId);
    return info;
  } catch (error) {
    console.error('❌ Email send error:', error.message);
    throw new Error(`Email sending failed: ${error.message}`);
  }
}

module.exports = { sendEmail };