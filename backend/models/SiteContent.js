const mongoose = require('mongoose');

const siteContentSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'main' },
    client: { type: mongoose.Schema.Types.Mixed, default: null },
    packages: { type: [mongoose.Schema.Types.Mixed], default: null },
    services: { type: [mongoose.Schema.Types.Mixed], default: null },
    processSteps: { type: [mongoose.Schema.Types.Mixed], default: null },
    trustPoints: { type: [mongoose.Schema.Types.Mixed], default: null },
    gallery: { type: [mongoose.Schema.Types.Mixed], default: null },
    reviews: { type: [mongoose.Schema.Types.Mixed], default: null },
  },
  { timestamps: true, minimize: false },
);

module.exports = mongoose.model('SiteContent', siteContentSchema);
