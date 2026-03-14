const Payment = require('../models/Payment');

// ── GET /api/payments ─────────────────────────────────────────
exports.getAll = async (req, res, next) => {
  try {
    const { status } = req.query;
    let query = {};
    if (status) query.status = status;

    const payments = await Payment.find(query)
      .populate('member', 'firstName lastName')
      .populate({
        path: 'membership',
        populate: { path: 'plan', select: 'name' }
      })
      .sort({ createdAt: -1 }) // Wait, Payment doesn't explicitly have createdAt. Mongoose auto _id sort works.
      .sort({ _id: -1 })
      .lean();

    const data = payments.map(p => ({
      ...p,
      id: p._id,
      member_id: p.member._id,
      membership_id: p.membership?._id,
      first_name: p.member.firstName,
      last_name: p.member.lastName,
      plan_name: p.membership?.plan?.name || null,
      due_date: p.dueDate,
      paid_at: p.paidAt,
      created_at: p._id.getTimestamp()
    }));

    res.json({ success: true, data });
  } catch (err) { next(err); }
};

// ── GET /api/payments/member/:memberId ────────────────────────
exports.getMemberPayments = async (req, res, next) => {
  try {
    const payments = await Payment.find({ member: req.params.memberId })
      .populate({
        path: 'membership',
        populate: { path: 'plan', select: 'name' }
      })
      .sort({ _id: -1 })
      .lean();

    const data = payments.map(p => ({
      ...p,
      id: p._id,
      plan_name: p.membership?.plan?.name || null,
      due_date: p.dueDate,
      paid_at: p.paidAt,
      created_at: p._id.getTimestamp()
    }));

    res.json({ success: true, data });
  } catch (err) { next(err); }
};

// ── PUT /api/payments/:id/pay ─────────────────────────────────
exports.markPaid = async (req, res, next) => {
  try {
    const { method } = req.body;
    const p = await Payment.findByIdAndUpdate(
      req.params.id,
      { status: 'paid', paidAt: new Date(), notes: method || 'cash' },
      { new: true }
    ).lean();

    if (!p) return res.status(404).json({ success: false, message: 'Payment not found' });
    
    p.id = p._id;
    p.paid_at = p.paidAt;
    p.due_date = p.dueDate;

    res.json({ success: true, data: p });
  } catch (err) { next(err); }
};

// ── GET /api/payments/summary ─────────────────────────────────
exports.getSummary = async (req, res, next) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const matchStage = {
      $match: {
        $expr: { $gte: [{ $toDate: "$_id" }, startOfMonth] } // Simulate created_at matching for ObjectId
      }
    };

    const groupStage = {
      $group: {
        _id: null,
        collected: { $sum: { $cond: [{ $eq: ["$status", "paid"] }, "$amount", 0] } },
        pending: { $sum: { $cond: [{ $eq: ["$status", "pending"] }, "$amount", 0] } },
        overdue: { $sum: { $cond: [{ $eq: ["$status", "overdue"] }, "$amount", 0] } },
        paid_count: { $sum: { $cond: [{ $eq: ["$status", "paid"] }, 1, 0] } },
        pending_count: { $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] } },
        overdue_count: { $sum: { $cond: [{ $eq: ["$status", "overdue"] }, 1, 0] } }
      }
    };

    const result = await Payment.aggregate([matchStage, groupStage]);
    
    let summary = { collected: 0, pending: 0, overdue: 0, paid_count: 0, pending_count: 0, overdue_count: 0 };
    if (result.length > 0) {
      summary = { ...result[0] };
      delete summary._id;
    }

    res.json({ success: true, data: summary });
  } catch (err) { next(err); }
};

// ── POST /api/payments/remind/:id ────────────────────────────
exports.sendReminder = async (req, res, next) => {
  try {
    const p = await Payment.findById(req.params.id);
    if (!p) return res.status(404).json({ success: false, message: 'Not found' });

    p.notes = (p.notes || '') + ' | Reminder sent ' + new Date().toISOString();
    await p.save();

    res.json({ success: true, message: 'Reminder sent' });
  } catch (err) { next(err); }
};
