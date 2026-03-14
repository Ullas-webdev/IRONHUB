const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ['admin', 'trainer', 'member'],
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  notifications: {
    type: Array,
    default: [],
  },
});

module.exports = mongoose.model('User', userSchema);
