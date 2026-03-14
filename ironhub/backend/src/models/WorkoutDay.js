const mongoose = require('mongoose');

const workoutDaySchema = new mongoose.Schema({
  plan: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'WorkoutPlan',
    required: true,
  },
  dayOfWeek: {
    type: String,
    required: true,
  },
  focus: {
    type: String,
  },
  orderIndex: {
    type: Number,
    required: true,
  },
});

module.exports = mongoose.model('WorkoutDay', workoutDaySchema);
