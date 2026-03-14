const mongoose = require('mongoose');

const trainerScheduleSchema = new mongoose.Schema({
  trainer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Trainer',
    required: true,
  },
  dayOfWeek: {
    type: String,
    required: true,
  },
  startTime: {
    type: String, // e.g. "09:00"
    required: true,
  },
  endTime: {
    type: String, // e.g. "17:00"
    required: true,
  },
});

module.exports = mongoose.model('TrainerSchedule', trainerScheduleSchema);
