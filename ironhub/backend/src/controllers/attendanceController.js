const Attendance = require('../models/Attendance');

// ── POST /api/attendance/checkin ──────────────────────────────
exports.checkIn = async (req, res, next) => {
  try {
    const { memberId } = req.body;

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const existing = await Attendance.findOne({
      member: memberId,
      checkIn: { $gte: startOfDay, $lte: endOfDay },
      checkOut: { $exists: false } // Only if they haven't checked out yet or let's just do any checkin
    });

    if (existing && !existing.checkOut) {
      return res.status(409).json({ success: false, message: 'Already checked in today' });
    }

    const rec = await Attendance.create({ member: memberId });
    const data = rec.toObject();
    data.id = data._id;
    data.check_in = data.checkIn;

    res.status(201).json({ success: true, data });
  } catch (err) { next(err); }
};

// ── PUT /api/attendance/checkout/:id ─────────────────────────
exports.checkOut = async (req, res, next) => {
  try {
    const rec = await Attendance.findByIdAndUpdate(
      req.params.id,
      { checkOut: new Date() },
      { new: true }
    ).lean();

    if (!rec) return res.status(404).json({ success: false, message: 'Session not found' });
    
    rec.id = rec._id;
    rec.check_in = rec.checkIn;
    rec.check_out = rec.checkOut;

    res.json({ success: true, data: rec });
  } catch (err) { next(err); }
};

// ── GET /api/attendance/member/:memberId ──────────────────────
exports.getMemberHistory = async (req, res, next) => {
  try {
    const { memberId } = req.params;
    const { from, to } = req.query;

    let query = { member: memberId };
    
    if (from || to) {
      query.checkIn = {};
      if (from) query.checkIn.$gte = new Date(from);
      if (to) {
        const toDate = new Date(to);
        toDate.setHours(23, 59, 59, 999);
        query.checkIn.$lte = toDate;
      }
    }

    const att = await Attendance.find(query).sort({ checkIn: -1 }).lean();
    
    const data = att.map(a => ({
      ...a,
      id: a._id,
      member_id: a.member,
      check_in: a.checkIn,
      check_out: a.checkOut
    }));

    res.json({ success: true, data });
  } catch (err) { next(err); }
};

// ── GET /api/attendance/stats/:memberId ───────────────────────
exports.getStats = async (req, res, next) => {
  try {
    const { memberId } = req.params;

    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyStats = await Attendance.aggregate([
      { $match: { member: new require('mongoose').Types.ObjectId(memberId), checkIn: { $gte: sixMonthsAgo } } },
      { $group: {
          _id: {
            year: { $year: "$checkIn" },
            month: { $month: "$checkIn" }
          },
          sessions: { $sum: 1 }
        }
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]);

    const formattedMonthly = monthlyStats.map(stat => {
      // pad month with 0
      const jsMonth = String(stat._id.month).padStart(2, '0');
      const dateStr = `${stat._id.year}-${jsMonth}-01T00:00:00.000Z`;
      return { month: dateStr, sessions: stat.sessions };
    });

    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0,0,0,0);

    const thisMonth = await Attendance.countDocuments({
      member: memberId,
      checkIn: { $gte: startOfMonth }
    });

    res.json({
      success: true,
      data: {
        monthly: formattedMonthly,
        thisMonth,
      }
    });
  } catch (err) { next(err); }
};

// ── GET /api/attendance/today ─────────────────────────────────
exports.getToday = async (req, res, next) => {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const att = await Attendance.find({ checkIn: { $gte: startOfDay } })
      .populate('member', 'firstName lastName')
      .sort({ checkIn: -1 })
      .lean();

    const data = att.map(a => ({
      ...a,
      id: a._id,
      member_id: a.member?._id,
      check_in: a.checkIn,
      check_out: a.checkOut,
      first_name: a.member?.firstName,
      last_name: a.member?.lastName
    }));

    res.json({ success: true, data, count: data.length });
  } catch (err) { next(err); }
};
