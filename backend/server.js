const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
dotenv.config();

const app = express();

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ─── MongoDB Connection ───────────────────────────────────────────────────────
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/resqai')
  .then(() => console.log('✅  MongoDB connected successfully'))
  .catch(err => console.error('❌  MongoDB connection error:', err.message));

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use('/api/auth',      require('./routes/auth'));
app.use('/api/incidents', require('./routes/incidents'));
app.use('/api/resources', require('./routes/resources'));
app.use('/api/dispatch',  require('./routes/dispatch'));

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/', (req, res) =>
  res.json({ message: '🆘 RESQAI API v2.0 — Operational', timestamp: new Date() })
);

// ─── Start Server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀  RESQAI Server running → http://localhost:${PORT}`);
});
