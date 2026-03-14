const User = require('../models/User');
const Member = require('../models/Member');
const Trainer = require('../models/Trainer');
const Membership = require('../models/Membership');
const MembershipPlan = require('../models/MembershipPlan');
const Attendance = require('../models/Attendance');
const Payment = require('../models/Payment');

// ── GET /api/members ──────────────────────────────────────────
exports.getAll = async (req, res, next) => {
  try {
    const members = await Member.find().populate('user', 'email').lean();
    
    // Using Promise.all for fetching relationships (easier than complex mongo aggregation here)
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const data = await Promise.all(members.map(async (m) => {
      const activeMembership = await Membership.findOne({ member: m._id, status: 'active' })
        .populate('plan', 'name price')
        .populate('trainer', 'firstName lastName')
        .lean();

      const attendanceCount = await Attendance.countDocuments({
        member: m._id,
        checkIn: { $gte: startOfMonth }
      });

      return {
        id: m._id,
        first_name: m.firstName,
        last_name: m.lastName,
        phone: m.phone,
        photo_url: m.photoUrl,
        email: m.user?.email,
        membership_status: activeMembership ? activeMembership.status : null,
        end_date: activeMembership ? activeMembership.endDate : null,
        plan_name: activeMembership?.plan?.name || null,
        plan_price: activeMembership?.plan?.price || null,
        trainer_name: activeMembership?.trainer ? `${activeMembership.trainer.firstName} ${activeMembership.trainer.lastName}` : null,
        sessions_this_month: attendanceCount
      };
    }));

    // Sort by created at roughly (mongos _id encodes timestamp)
    data.sort((a,b) => b.id.toString().localeCompare(a.id.toString()));

    res.json({ success: true, data });
  } catch (err) { next(err); }
};

// ── GET /api/members/:id ──────────────────────────────────────
exports.getOne = async (req, res, next) => {
  try {
    const { id } = req.params;
    const m = await Member.findById(id).populate('user', 'email').lean();
    if (!m) return res.status(404).json({ success: false, message: 'Member not found' });

    const activeMembership = await Membership.findOne({ member: m._id, status: 'active' })
        .populate('plan', 'name price')
        .populate('trainer', 'firstName lastName')
        .lean();

    const data = {
      ...m,
      id: m._id,
      first_name: m.firstName,
      last_name: m.lastName,
      email: m.user?.email,
      membership_id: activeMembership ? activeMembership._id : null,
      membership_status: activeMembership ? activeMembership.status : null,
      start_date: activeMembership ? activeMembership.startDate : null,
      end_date: activeMembership ? activeMembership.endDate : null,
      plan_name: activeMembership?.plan?.name || null,
      plan_price: activeMembership?.plan?.price || null,
      trainer_name: activeMembership?.trainer ? `${activeMembership.trainer.firstName} ${activeMembership.trainer.lastName}` : null,
    };

    res.json({ success: true, data });
  } catch (err) { next(err); }
};

// ── PUT /api/members/:id ──────────────────────────────────────
exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { firstName, lastName, phone, address, emergencyContact } = req.body;
    
    const m = await Member.findByIdAndUpdate(
      id,
      { firstName, lastName, phone, address, emergencyContact },
      { new: true }
    ).lean();

    if(m) {
      m.id = m._id;
      m.first_name = m.firstName;
      m.last_name = m.lastName;
      m.emergency_contact = m.emergencyContact;
    }
    
    res.json({ success: true, data: m });
  } catch (err) { next(err); }
};

// ── DELETE /api/members/:id ───────────────────────────────────
exports.remove = async (req, res, next) => {
  try {
    const { id } = req.params;
    const m = await Member.findById(id);
    if (m) {
      await User.findByIdAndDelete(m.user);
      await Member.findByIdAndDelete(id);
      // We might want to cascade delete memberships, payments, attendance but let's stick to base logic
    }
    res.json({ success: true, message: 'Member removed' });
  } catch (err) { next(err); }
};

// ── POST /api/members/:id/renew ───────────────────────────────
exports.renewMembership = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { planId, trainerId } = req.body;

    // Expire old
    await Membership.updateMany(
      { member: id, status: 'active' },
      { $set: { status: 'expired' } }
    );

    const plan = await MembershipPlan.findById(planId);
    if (!plan) return res.status(404).json({ success: false, message: 'Plan not found' });

    const start = new Date();
    const end = new Date();
    end.setMonth(end.getMonth() + plan.durationMonths);

    const newMb = await Membership.create({
      member: id,
      plan: planId,
      trainer: trainerId || null,
      startDate: start,
      endDate: end,
      status: 'active'
    });

    await Payment.create({
      membership: newMb._id,
      member: id,
      amount: plan.price,
      status: 'pending',
      dueDate: start
    });

    const data = newMb.toObject();
    data.id = newMb._id;

    res.status(201).json({ success: true, data });
  } catch (err) { next(err); }
};

// ── GET /api/members/me ───────────────────────────────────────
exports.getMe = async (req, res, next) => {
  try {
    const m = await Member.findOne({ user: req.user.id }).populate('user', 'email').lean();
    if (!m) return res.status(404).json({ success: false, message: 'Profile not found' });
    
    m.id = m._id;
    m.first_name = m.firstName;
    m.last_name = m.lastName;
    m.email = m.user?.email;

    res.json({ success: true, data: m });
  } catch (err) { next(err); }
};
