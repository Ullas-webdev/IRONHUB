const mongoose = require('mongoose');

const trainerSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  firstName: {
    type: String,
    required: true,
  },
  lastName: {
    type: String,
    required: true,
  },
  specialty: {
    type: String,
  },
  phone: {
    type: String,
  },
  bio: {
    type: String,
  },
  rating: {
    type: Number,
    default: 0,
  },
  photoUrl: {
    type: String,
  },
});

module.exports = mongoose.model('Trainer', trainerSchema);
