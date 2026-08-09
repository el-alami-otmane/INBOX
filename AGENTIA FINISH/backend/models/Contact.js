const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true },
  phone: { type: String, trim: true },
  subject: { type: String, trim: true },
  message: { type: String, required: true, trim: true },

  // Membership-specific fields
  country: { type: String, trim: true },
  company: { type: String, trim: true },
  position: { type: String, trim: true },
  sector: { type: String, trim: true },
  website: { type: String, trim: true },

  type: {
    type: String,
    enum: ['contact', 'membership'],
    default: 'contact',
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'replied'],
    default: 'pending',
  },
  reply: {
    status: {
      type: String,
      enum: ['none', 'prepared', 'sent', 'failed'],
      default: 'none',
    },
    content: { type: String, default: '' },
    type: { type: String, enum: ['auto', 'manual', 'ai'] },
    sentAt: { type: Date },
  },
}, { timestamps: true });

module.exports = mongoose.model('Contact', contactSchema);