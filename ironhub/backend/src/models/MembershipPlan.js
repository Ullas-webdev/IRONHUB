const mongoose = require('mongoose');

const membershipPlanSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
  },
  price: {
    type: Number,
    required: true,
  },
  durationDays: {
    type: Number,
    default: 30,
  },
  sessionsPerMonth: {
    type: Number,
  },
  features: {
    type: Object,
    default: {},
  },
  isActive: {
    type: Boolean,
    default: true,
  },
});

module.exports = mongoose.model('MembershipPlan', membershipPlanSchema);
