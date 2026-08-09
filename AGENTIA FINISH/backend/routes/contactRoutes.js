const express = require('express');
const auth = require('../middleware/auth');
const {
  getContacts,
  getContact,
  createContact,
  updateContact,
  deleteContact,
  generateAIReply,
} = require('../controllers/contactController');
const router = express.Router();

// Public route for contact submission
router.post('/contact', createContact);

// Protected routes (admin only)
router.get('/contacts', auth, getContacts);
router.get('/contacts/:id', auth, getContact);
router.put('/contacts/:id', auth, updateContact);
router.delete('/contacts/:id', auth, deleteContact);
router.post('/contacts/:id/generate-ai', auth, generateAIReply);

module.exports = router;