const User = require('../models/User');

// ── GET /api/notifications ────────────────────────────────────
exports.getAll = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).lean();
    res.json({ success: true, data: user.notifications || [] });
  } catch (err) { next(err); }
};

// ── PUT /api/notifications/read ───────────────────────────────
exports.markAllRead = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    
    if (user.notifications) {
      user.notifications = user.notifications.map(n => ({ ...n, read: true }));
      // Tell mongoose that the Mixed Array field was modified
      user.markModified('notifications');
      await user.save();
    }

    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (err) { next(err); }
};

// ── PUT /api/notifications/read/:index ───────────────────────
exports.markOneRead = async (req, res, next) => {
  try {
    const idx = parseInt(req.params.index);
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    if (user.notifications && user.notifications[idx]) {
      user.notifications[idx].read = true;
      user.markModified('notifications');
      await user.save();
    }
    
    res.json({ success: true });
  } catch (err) { next(err); }
};

// ── Internal: push a notification to a user ───────────────────
exports.push = async (userId, { type, title, message, link }) => {
  try {
    const notif = { type, title, message, link, read: false, createdAt: new Date().toISOString() };
    await User.findByIdAndUpdate(userId, {
      $push: { notifications: notif }
    });
  } catch (err) {
    console.error('Notification push failed:', err.message);
  }
};
