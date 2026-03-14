const mongoose = require('mongoose');

const memberSchema = new mongoose.Schema({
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
  phone: {
    type: String,
  },
  address: {
    type: String,
  },
  dateOfBirth: {
    type: Date,
  },
  emergencyContact: {
    type: String,
  },
  medicalConditions: {
    type: String,
  },
  photoUrl: {
    type: String,
  },
});

module.exports = mongoose.model('Member', memberSchema);
