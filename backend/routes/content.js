const express = require('express');
const mongoose = require('mongoose');
const SiteContent = require('../models/SiteContent');
const localStore = require('../utils/localStore');
const { requireAdmin } = require('./admin');

const publicRouter = express.Router();
const adminContentRouter = express.Router();

const CONTENT_KEYS = ['client', 'packages', 'services', 'processSteps', 'trustPoints', 'gallery', 'reviews'];

const sanitize = (obj) => {
  if (!obj || typeof obj !== 'object') return {};
  const out = {};
  CONTENT_KEYS.forEach((k) => {
    if (obj[k] !== undefined && obj[k] !== null) {
      out[k] = obj[k];
    }
  });
  return out;
};

// Public: GET /api/content
publicRouter.get('/', async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    const saved = localStore.getContent();
    if (!saved) return res.json({ ok: true, content: null, source: 'defaults' });
    return res.json({ ok: true, source: 'local-file', updatedAt: saved.updatedAt, content: sanitize(saved.content) });
  }
  try {
    const doc = await SiteContent.findOne({ key: 'main' }).lean();
    if (!doc) {
      return res.json({ ok: true, content: null, source: 'defaults' });
    }
    return res.json({
      ok: true,
      source: 'database',
      updatedAt: doc.updatedAt,
      content: sanitize(doc),
    });
  } catch (err) {
    console.error('Failed to read site content:', err.message);
    return res.json({ ok: true, content: null, source: 'defaults' });
  }
});

// Admin: PUT /api/admin/content
adminContentRouter.put('/', requireAdmin, async (req, res) => {
  const updates = sanitize(req.body);
  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ ok: false, message: 'No website content provided.' });
  }
  if (mongoose.connection.readyState !== 1) {
    const saved = localStore.saveContent(updates);
    return res.json({
      ok: true,
      source: 'local-file',
      message: 'Website content updated live (stored locally).',
      updatedAt: saved.updatedAt,
      content: sanitize(saved.content),
    });
  }
  try {
    const saved = await SiteContent.findOneAndUpdate(
      { key: 'main' },
      { $set: { key: 'main', ...updates } },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    ).lean();
    return res.json({
      ok: true,
      message: 'Website content updated live.',
      updatedAt: saved.updatedAt,
      content: sanitize(saved),
    });
  } catch (err) {
    console.error('Failed to save site content:', err.message);
    return res.status(500).json({ ok: false, message: 'Could not save website changes.' });
  }
});

// Admin: POST /api/admin/content/reset
adminContentRouter.post('/reset', requireAdmin, async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    localStore.resetContent();
    return res.json({ ok: true, source: 'local-file', message: 'Website content reset to built-in defaults.' });
  }
  try {
    await SiteContent.deleteOne({ key: 'main' });
    return res.json({ ok: true, message: 'Website content reset to built-in defaults.' });
  } catch (err) {
    console.error('Failed to reset site content:', err.message);
    return res.status(500).json({ ok: false, message: 'Could not reset website content.' });
  }
});

module.exports = { publicRouter, adminContentRouter };
