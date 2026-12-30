const express = require('express');
const mongoose = require('mongoose');
const Enquiry = require('../models/Enquiry');
const localStore = require('../utils/localStore');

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

  const useMongo = mongoose.connection.readyState === 1;

  try {
    const enquiry = useMongo
      ? await Enquiry.create({ name, phone, service, package: pkg, plotSize, message })
      : localStore.createEnquiry({ name, phone, service, package: pkg, plotSize, message });

    // Optional instant notification webhook (Slack, Discord, Zapier, Make, n8n…)
    if (process.env.NOTIFY_WEBHOOK_URL && typeof fetch === 'function') {
      fetch(process.env.NOTIFY_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: 'new_enquiry',
          name,
          phone,
          service,
          package: pkg,
          plotSize,
          message,
          createdAt: enquiry.createdAt,
        }),
      }).catch((e) => console.warn('Webhook notify failed:', e.message));
    }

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
