const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  // AI Settings
  provider: {
    type: String,
    enum: ['gemini', 'mistral', 'openai'],
    default: 'gemini',
  },
  apiKey: {
    type: String,
    default: '',
  },
  autoReply: {
    type: Boolean,
    default: false,
  },
  chatbotEnabled: {
    type: Boolean,
    default: true,
  },

  // Gmail Settings
  gmailUser: {
    type: String,
    default: '',
  },
  gmailAppPassword: {
    type: String,
    default: '',
  },

  // Knowledge Base
  pdfText: {
    type: String,
    default: '',
  },
  pdfName: {
    type: String,
    default: '',
  },
  pdfSize: {
    type: Number,
    default: 0,
  },
  pdfDate: {
    type: Date,
  },

  // Site settings (optional)
  siteName: { type: String, default: 'CACS Africa' },
  siteTagline: { type: String, default: 'Chambre Africaine du Commerce et des Services' },
  siteEmail: { type: String, default: '' },
  sitePhone: { type: String, default: '' },
  siteAddress: { type: String, default: '' },
}, { timestamps: true });

// Only one settings document should exist; enforce a single document by using a static method
settingsSchema.statics.getSettings = async function () {
  let settings = await this.findOne();
  if (!settings) {
    // Create default settings
    settings = await this.create({});
  }
  return settings;
};

module.exports = mongoose.model('Settings', settingsSchema);