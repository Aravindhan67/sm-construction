const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    location: { type: String, trim: true, maxlength: 80, default: 'Thirukazhukundram' },
    projectType: { type: String, trim: true, maxlength: 80, default: '2 BHK Residence' },
    packageUsed: { type: String, trim: true, maxlength: 60, default: 'Premium Plus' },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    quote: { type: String, required: true, trim: true, maxlength: 1200 },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model('Review', reviewSchema);
