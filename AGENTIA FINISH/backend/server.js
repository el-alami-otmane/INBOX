require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/database');
const { createDefaultAdmin } = require('./controllers/authController');
const authRoutes = require('./routes/authRoutes');
const contactRoutes = require('./routes/contactRoutes');
const settingsRoutes = require('./routes/settingsRoutes');
const chatRoutes = require('./routes/chatRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

connectDB();
createDefaultAdmin();

app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.use('/api', authRoutes);
app.use('/api', contactRoutes);
app.use('/api', settingsRoutes);
app.use('/api', chatRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'CACS Africa Backend is running' });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});