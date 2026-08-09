const Settings = require('../models/Settings');

// Get settings
exports.getSettings = async (req, res) => {
  try {
    const settings = await Settings.getSettings();
    // Don't send sensitive data like apiKey, gmailAppPassword unless necessary; but for admin we send everything.
    // In production, you might want to mask them.
    res.json(settings);
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Update settings
exports.updateSettings = async (req, res) => {
  try {
    const {
      provider,
      apiKey,
      autoReply,
      chatbotEnabled,
      gmailUser,
      gmailAppPassword,
      pdfText,
      pdfName,
      pdfSize,
      pdfDate,
      siteName,
      siteTagline,
      siteEmail,
      sitePhone,
      siteAddress,
    } = req.body;

    let settings = await Settings.getSettings();

    // Update fields if provided
    if (provider !== undefined) settings.provider = provider;
    if (apiKey !== undefined) settings.apiKey = apiKey;
    if (autoReply !== undefined) settings.autoReply = autoReply;
    if (chatbotEnabled !== undefined) settings.chatbotEnabled = chatbotEnabled;
    if (gmailUser !== undefined) settings.gmailUser = gmailUser;
    if (gmailAppPassword !== undefined) settings.gmailAppPassword = gmailAppPassword;
    if (pdfText !== undefined) settings.pdfText = pdfText;
    if (pdfName !== undefined) settings.pdfName = pdfName;
    if (pdfSize !== undefined) settings.pdfSize = pdfSize;
    if (pdfDate !== undefined) settings.pdfDate = pdfDate;
    if (siteName !== undefined) settings.siteName = siteName;
    if (siteTagline !== undefined) settings.siteTagline = siteTagline;
    if (siteEmail !== undefined) settings.siteEmail = siteEmail;
    if (sitePhone !== undefined) settings.sitePhone = sitePhone;
    if (siteAddress !== undefined) settings.siteAddress = siteAddress;

    await settings.save();
    res.json({ message: 'Settings updated', settings });
  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};