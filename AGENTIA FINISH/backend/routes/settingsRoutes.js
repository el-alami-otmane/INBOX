const express = require('express');
const auth = require('../middleware/auth');
const { getSettings, updateSettings } = require('../controllers/settingsController');
const router = express.Router();

router.get('/settings', auth, getSettings);
router.put('/settings', auth, updateSettings);

module.exports = router;