const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

// Login
exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // Find admin by email (we treat username as email)
    const admin = await Admin.findOne({ email: username });
    if (!admin) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: admin._id, email: admin.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      admin: {
        id: admin._id,
        email: admin.email,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error during login' });
  }
};

// (Optional) Create default admin if not exists
exports.createDefaultAdmin = async () => {
  try {
    const existing = await Admin.findOne({ email: process.env.DEFAULT_ADMIN_EMAIL || 'admin@cacs.africa' });
    if (!existing) {
      const admin = new Admin({
        email: process.env.DEFAULT_ADMIN_EMAIL || 'admin@cacs.africa',
        password: process.env.DEFAULT_ADMIN_PASSWORD || 'admin123',
      });
      await admin.save();
      console.log('✅ Default admin created');
    }
  } catch (error) {
    console.error('Error creating default admin:', error);
  }
};