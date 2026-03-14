const mongoose = require('mongoose');

const progressLogSchema = new mongoose.Schema({
  member: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Member',
    required: true,
  },
  loggedAt: {
    type: Date,
    default: Date.now,
  },
  weightKg: {
    type: Number,
    required: true,
  },
  bodyFatPct: {
    type: Number,
  },
});

module.exports = mongoose.model('ProgressLog', progressLogSchema);
