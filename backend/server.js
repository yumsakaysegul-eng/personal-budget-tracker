const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { initDb } = require('./config/db');

// Import routes
const authRoutes = require('./routes/authRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const budgetRoutes = require('./routes/budgetRoutes');
const savingRoutes = require('./routes/savingRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Initialize Database (Verify & Create Tables)
initDb();

// Middlewares
app.use(cors({
  origin: '*', // Allows connection from any client for testing and easy deployment
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Routes mapping
app.use('/api/auth', authRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/budgets', budgetRoutes);
app.use('/api/savings', savingRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Base route for server health check
app.get('/', (req, res) => {
  res.json({ message: 'Kişisel Bütçe Takip API çalışıyor.' });
});

// 404 Route handler
app.use((req, res, next) => {
  res.status(404).json({ message: 'İstenen sayfa veya servis bulunamadı.' });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Sunucu Hatası:', err.stack);
  res.status(500).json({
    message: 'Sunucu tarafında bir hata oluştu.',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

// Start Server
app.listen(PORT, () => {
  console.log(`Sunucu ${PORT} portunda çalışmaya başladı.`);
});
