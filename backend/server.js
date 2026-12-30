require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const enquiriesRouter = require('./routes/enquiries');
const adminRouter = require('./routes/admin');
const { publicRouter: contentPublicRouter, adminContentRouter } = require('./routes/content');
const { publicReviewsRouter, adminReviewsRouter } = require('./routes/reviews');

const app = express();
const PORT = process.env.PORT || 5000;

app.set('trust proxy', 1);
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use(
  cors({
    origin: (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
      .split(',')
      .map((origin) => origin.trim().replace(/\/+$/, '')),
  }),
);
app.use(express.json({ limit: '64kb' }));

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    service: 'sm-construction-api',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'local-file-fallback',
    time: new Date().toISOString(),
  });
});

app.use('/api/enquiries', enquiriesRouter);
app.use('/api/content', contentPublicRouter);
app.use('/api/reviews', publicReviewsRouter);
app.use('/api/admin', adminRouter);
app.use('/api/admin/content', adminContentRouter);
app.use('/api/admin/reviews', adminReviewsRouter);

app.use((req, res) => res.status(404).json({ ok: false, message: 'Not found.' }));

async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.warn(
      '⚠  MONGODB_URI is not set — API is running without a database. ' +
        '/api/health works, but enquiry saving will return 503 until you add MONGODB_URI to backend/.env (see .env.example).',
    );
    return;
  }
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
    console.log('✓ Connected to MongoDB');
  } catch (err) {
    console.warn(`⚠  Could not connect to MongoDB (${err.message}). API continues without database.`);
  }
}

connectDatabase();

app.listen(PORT, () => {
  console.log(`✓ S.M Construction API listening on http://localhost:${PORT}`);
  console.log(`  Health check: http://localhost:${PORT}/api/health`);
});
