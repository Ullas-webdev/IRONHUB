const MembershipPlan = require('../models/MembershipPlan');

const mapPlan = (p) => {
  if (!p) return null;
  return {
    ...p,
    id: p._id,
    duration_days: p.durationDays,
    sessions_per_month: p.sessionsPerMonth
  };
};

// ── GET /api/plans ────────────────────────────────────────────
exports.getAll = async (req, res, next) => {
  try {
    const plans = await MembershipPlan.find().sort({ price: 1 }).lean();
    res.json({ success: true, data: plans.map(mapPlan) });
  } catch (err) { next(err); }
};

// ── GET /api/plans/:id ────────────────────────────────────────
exports.getOne = async (req, res, next) => {
  try {
    const p = await MembershipPlan.findById(req.params.id).lean();
    if (!p) return res.status(404).json({ success: false, message: 'Plan not found' });
    res.json({ success: true, data: mapPlan(p) });
  } catch (err) { next(err); }
};

// ── POST /api/plans ───────────────────────────────────────────
exports.create = async (req, res, next) => {
  try {
    const { name, price, durationDays, sessionsPerMonth, features } = req.body;
    let newPlan = await MembershipPlan.create({
      name,
      price,
      durationDays,
      sessionsPerMonth,
      features: features || {}
    });
    newPlan = newPlan.toObject();
    res.status(201).json({ success: true, data: mapPlan(newPlan) });
  } catch (err) { next(err); }
};

// ── PUT /api/plans/:id ────────────────────────────────────────
exports.update = async (req, res, next) => {
  try {
    const { name, price, durationDays, sessionsPerMonth, features } = req.body;
    const p = await MembershipPlan.findByIdAndUpdate(
      req.params.id,
      { name, price, durationDays, sessionsPerMonth, features: features || {} },
      { new: true }
    ).lean();
    res.json({ success: true, data: mapPlan(p) });
  } catch (err) { next(err); }
};

// ── DELETE /api/plans/:id ─────────────────────────────────────
exports.remove = async (req, res, next) => {
  try {
    await MembershipPlan.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Plan deleted' });
  } catch (err) { next(err); }
};
