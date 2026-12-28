const express = require('express');
const mongoose = require('mongoose');
const Enquiry = require('../models/Enquiry');

const router = express.Router();

const clean = (value, max) =>
  typeof value === 'string' ? value.replace(/<[^>]*>/g, '').trim().slice(0, max) : '';

router.post('/', async (req, res) => {
  const name = clean(req.body?.name, 100);
  const phone = clean(req.body?.phone, 20);
  const service = clean(req.body?.service, 80) || 'Construction';
  const pkg = clean(req.body?.package, 40);
  const plotSize = clean(req.body?.plotSize, 160);
  const message = clean(req.body?.message, 2000);

  if (name.length < 2) {
    return res.status(400).json({ ok: false, message: 'Please enter your name.' });
  }
  if (!/^[+\d][\d\s-]{7,14}$/.test(phone)) {
    return res.status(400).json({ ok: false, message: 'Please enter a valid phone number.' });
  }

  // Server stays up without MongoDB; be honest instead of crashing.
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      ok: false,
      message: 'Online enquiry saving is not configured yet.',
    });
  }

  try {
    const enquiry = await Enquiry.create({
      name,
      phone,
      service,
      package: pkg,
      plotSize,
      message,
    });
    return res.status(201).json({
      ok: true,
      message: 'Enquiry received. We will call you back soon.',
      id: enquiry._id,
    });
  } catch (err) {
    console.error('Failed to save enquiry:', err.message);
    return res.status(500).json({ ok: false, message: 'Could not save your enquiry. Please try WhatsApp.' });
  }
});

module.exports = router;
