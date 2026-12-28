const mongoose = require('mongoose');

const enquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    phone: { type: String, required: true, trim: true, maxlength: 20 },
    service: { type: String, trim: true, maxlength: 80, default: 'Construction' },
    package: { type: String, trim: true, maxlength: 40, default: '' },
    plotSize: { type: String, trim: true, maxlength: 160, default: '' },
    message: { type: String, trim: true, maxlength: 2000, default: '' },
    status: { type: String, enum: ['new', 'contacted', 'closed'], default: 'new' },
  },
  { timestamps: true },
);

module.exports = mongoose.model('Enquiry', enquirySchema);
