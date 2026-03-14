const mongoose = require('mongoose');

const exerciseSchema = new mongoose.Schema({
  day: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'WorkoutDay',
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  sets: {
    type: Number,
    required: true,
  },
  reps: {
    type: String, // String because it might be "8-10" or "Failure" or "20"
    required: true,
  },
  restSeconds: {
    type: Number,
    default: 60,
  },
  orderIndex: {
    type: Number,
    required: true,
  },
});

module.exports = mongoose.model('Exercise', exerciseSchema);
