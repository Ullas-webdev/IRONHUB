const Trainer = require('../models/Trainer');
const User = require('../models/User');
const Membership = require('../models/Membership');
const TrainerSchedule = require('../models/TrainerSchedule');

// ── GET /api/trainers ─────────────────────────────────────────
exports.getAll = async (req, res, next) => {
  try {
    const trainers = await Trainer.find().populate('user', 'email').lean();
    
    const data = await Promise.all(trainers.map(async (t) => {
      const clientCount = await Membership.countDocuments({ trainer: t._id, status: 'active' });
      const schedules = await TrainerSchedule.find({ trainer: t._id }).distinct('dayOfWeek');
      
      return {
        id: t._id,
        first_name: t.firstName,
        last_name: t.lastName,
        specialty: t.specialty,
        bio: t.bio,
        photo_url: t.photoUrl,
        rating: t.rating,
        email: t.user?.email,
        client_count: clientCount,
        schedule_days: schedules || []
      };
    }));

    // Sort by rating DESC
    data.sort((a,b) => (b.rating || 0) - (a.rating || 0));

    res.json({ success: true, data });
  } catch (err) { next(err); }
};

// ── GET /api/trainers/:id ─────────────────────────────────────
exports.getOne = async (req, res, next) => {
  try {
    const { id } = req.params;
    const t = await Trainer.findById(id).populate('user', 'email').lean();
    if (!t) return res.status(404).json({ success:false, message:'Not found' });

    t.id = t._id;
    t.first_name = t.firstName;
    t.last_name = t.lastName;
    t.email = t.user?.email;

    const schedules = await TrainerSchedule.find({ trainer: t._id }).sort({ dayOfWeek: 1 }).lean();
    const mappedSchedules = schedules.map(s => ({
      id: s._id,
      trainer_id: t._id,
      day_of_week: s.dayOfWeek,
      start_time: s.startTime,
      end_time: s.endTime
    }));

    const memberships = await Membership.find({ trainer: t._id, status: 'active' })
      .populate('member', 'firstName lastName')
      .lean();
    
    const mappedClients = memberships.map(mb => ({
      id: mb.member._id,
      first_name: mb.member.firstName,
      last_name: mb.member.lastName,
      status: mb.status
    }));

    res.json({
      success: true,
      data: { ...t, schedule: mappedSchedules, clients: mappedClients }
    });
  } catch (err) { next(err); }
};

// ── PUT /api/trainers/:id ─────────────────────────────────────
exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { firstName, lastName, phone, specialty, bio } = req.body;
    
    const t = await Trainer.findByIdAndUpdate(
      id,
      { firstName, lastName, phone, specialty, bio },
      { new: true }
    ).lean();

    if(t) {
      t.id = t._id;
      t.first_name = t.firstName;
      t.last_name = t.lastName;
    }

    res.json({ success: true, data: t });
  } catch (err) { next(err); }
};

// ── POST /api/trainers/:id/schedule ──────────────────────────
exports.setSchedule = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { schedule } = req.body; // [{ dayOfWeek, startTime, endTime }]

    await TrainerSchedule.deleteMany({ trainer: id });

    const inserts = schedule.map(s => ({
      trainer: id,
      dayOfWeek: s.dayOfWeek,
      startTime: s.startTime,
      endTime: s.endTime
    }));

    await TrainerSchedule.insertMany(inserts);

    res.json({ success: true, message: 'Schedule updated' });
  } catch (err) { next(err); }
};

// ── GET /api/trainers/me ──────────────────────────────────────
exports.getMe = async (req, res, next) => {
  try {
    const t = await Trainer.findOne({ user: req.user.id }).populate('user', 'email').lean();
    if (!t) return res.status(404).json({ success:false, message:'Profile not found' });
    
    t.id = t._id;
    t.first_name = t.firstName;
    t.last_name = t.lastName;
    t.email = t.user?.email;

    res.json({ success: true, data: t });
  } catch (err) { next(err); }
};
