const express = require('express');
const mongoose = require('mongoose');
const Review = require('../models/Review');
const localStore = require('../utils/localStore');
const { requireAdmin } = require('./admin');

const publicReviewsRouter = express.Router();
const adminReviewsRouter = express.Router();

const ALLOWED_STATUSES = ['pending', 'approved', 'rejected'];
const clean = (v, max) =>
  typeof v === 'string' ? v.replace(/<[^>]*>/g, '').trim().slice(0, max) : '';

// Simple in-memory rate limit for public review submissions (5 per hour per IP)
const submitBuckets = new Map();
const checkSubmitRate = (ip) => {
  const now = Date.now();
  const windowMs = 60 * 60 * 1000;
  const entry = submitBuckets.get(ip) || [];
  const fresh = entry.filter((ts) => now - ts < windowMs);
  if (fresh.length >= 5) return false;
  fresh.push(now);
  submitBuckets.set(ip, fresh);
  return true;
};

// Public: GET /api/reviews (approved only)
publicReviewsRouter.get('/', async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    const formatted = localStore.listReviews(true).map((r) => ({
      id: String(r._id),
      name: r.name,
      location: r.location,
      projectType: r.projectType,
      packageUsed: r.packageUsed,
      rating: r.rating,
      quote: r.quote,
      date: new Date(r.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
    }));
    return res.json({ ok: true, reviews: formatted, source: 'local-file' });
  }
  try {
    const reviews = await Review.find({ status: 'approved' })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    const formatted = reviews.map((r) => ({
      id: String(r._id),
      name: r.name,
      location: r.location,
      projectType: r.projectType,
      packageUsed: r.packageUsed,
      rating: r.rating,
      quote: r.quote,
      date: new Date(r.createdAt).toLocaleDateString('en-IN', {
        month: 'long',
        year: 'numeric',
      }),
    }));
    return res.json({ ok: true, reviews: formatted, source: 'database' });
  } catch (err) {
    console.error('Failed to load approved reviews:', err.message);
    return res.status(500).json({ ok: false, message: 'Could not load reviews.' });
  }
});

// Public: POST /api/reviews (saved as pending for admin moderation)
publicReviewsRouter.post('/', async (req, res) => {
  const ip = req.ip || req.socket?.remoteAddress || 'unknown';
  if (!checkSubmitRate(ip)) {
    return res.status(429).json({
      ok: false,
      message: 'Too many review submissions from this device. Please try again later.',
    });
  }

  const name = clean(req.body?.name, 80);
  const location = clean(req.body?.location, 80) || 'Thirukazhukundram';
  const projectType = clean(req.body?.projectType, 80) || '2 BHK Residence';
  const packageUsed = clean(req.body?.packageUsed, 60) || 'Premium Plus';
  const quote = clean(req.body?.quote, 1200);
  const rating = Math.max(1, Math.min(5, Math.round(Number(req.body?.rating) || 5)));

  if (name.length < 2) {
    return res.status(400).json({ ok: false, message: 'Please enter your name.' });
  }
  if (quote.length < 10) {
    return res.status(400).json({ ok: false, message: 'Please write at least 10 characters.' });
  }

  if (mongoose.connection.readyState !== 1) {
    const doc = localStore.createReview({ name, location, projectType, packageUsed, rating, quote });
    return res.status(201).json({
      ok: true,
      source: 'local-file',
      id: doc._id,
      message: 'Thank you! Your review has been submitted for approval.',
    });
  }

  try {
    const doc = await Review.create({
      name,
      location,
      projectType,
      packageUsed,
      rating,
      quote,
      status: 'pending',
    });
    return res.status(201).json({
      ok: true,
      id: doc._id,
      message: 'Thank you! Your review has been submitted for approval.',
    });
  } catch (err) {
    console.error('Failed to save review:', err.message);
    return res.status(500).json({ ok: false, message: 'Could not save review right now.' });
  }
});

// Admin: GET /api/admin/reviews
adminReviewsRouter.get('/', requireAdmin, async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.json({ ok: true, source: 'local-file', reviews: localStore.listReviews(false) });
  }
  try {
    const reviews = await Review.find().sort({ createdAt: -1 }).limit(200).lean();
    return res.json({ ok: true, reviews });
  } catch (err) {
    console.error('Admin list reviews failed:', err.message);
    return res.status(500).json({ ok: false, message: 'Could not load reviews.' });
  }
});

// Admin: PATCH /api/admin/reviews/:id
adminReviewsRouter.patch('/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  const status = clean(req.body?.status, 20);
  if (!ALLOWED_STATUSES.includes(status)) {
    return res.status(400).json({ ok: false, message: 'Invalid status.' });
  }
  if (mongoose.connection.readyState !== 1) {
    const updated = localStore.updateReview(id, status);
    if (!updated) return res.status(404).json({ ok: false, message: 'Review not found.' });
    return res.json({ ok: true, source: 'local-file', review: updated });
  }
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ ok: false, message: 'Invalid review ID.' });
  }
  try {
    const updated = await Review.findByIdAndUpdate(id, { status }, { new: true }).lean();
    if (!updated) return res.status(404).json({ ok: false, message: 'Review not found.' });
    return res.json({ ok: true, review: updated });
  } catch (err) {
    console.error('Admin update review failed:', err.message);
    return res.status(500).json({ ok: false, message: 'Could not update review.' });
  }
});

// Admin: DELETE /api/admin/reviews/:id
adminReviewsRouter.delete('/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  if (mongoose.connection.readyState !== 1) {
    const deleted = localStore.deleteReview(id);
    if (!deleted) return res.status(404).json({ ok: false, message: 'Review not found.' });
    return res.json({ ok: true, source: 'local-file', deletedId: id });
  }
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ ok: false, message: 'Invalid review ID.' });
  }
  try {
    const deleted = await Review.findByIdAndDelete(id).lean();
    if (!deleted) return res.status(404).json({ ok: false, message: 'Review not found.' });
    return res.json({ ok: true, deletedId: id });
  } catch (err) {
    console.error('Admin delete review failed:', err.message);
    return res.status(500).json({ ok: false, message: 'Could not delete review.' });
  }
});

module.exports = { publicReviewsRouter, adminReviewsRouter };
