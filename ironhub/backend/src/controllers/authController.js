const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Member = require('../models/Member');
const Trainer = require('../models/Trainer');

const signToken = (user) =>
  jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

// ── POST /api/auth/register ───────────────────────────────────
exports.register = async (req, res, next) => {
  try {
    const { email, password, role = 'member', firstName, lastName, phone } = req.body;

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(409).json({ success: false, message: 'Email already registered' });
    }

    const hash = await bcrypt.hash(password, 10);

    const user = await User.create({ email, password: hash, role });

    if (role === 'member') {
      await Member.create({ user: user._id, firstName, lastName, phone: phone || null });
    } else if (role === 'trainer') {
      await Trainer.create({ user: user._id, firstName, lastName, phone: phone || null });
    }

    res.status(201).json({
      success: true,
      token: signToken(user),
      user: { id: user._id, email: user.email, role: user.role }
    });
  } catch (err) { next(err); }
};

// ── POST /api/auth/login ──────────────────────────────────────
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    let profile = null;
    if (user.role === 'member') {
      const p = await Member.findOne({ user: user._id });
      if (p) {
        profile = p.toObject();
        profile.id = p._id;
      }
    } else if (user.role === 'trainer') {
      const p = await Trainer.findOne({ user: user._id });
      if (p) {
        profile = p.toObject();
        profile.id = p._id;
      }
    }

    res.json({
      success: true,
      token: signToken(user),
      user: { id: user._id, email: user.email, role: user.role, profile },
    });
  } catch (err) { next(err); }
};

// ── GET /api/auth/me ──────────────────────────────────────────
exports.me = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('email role createdAt');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({ success: true, user: { id: user._id, email: user.email, role: user.role, created_at: user.createdAt } });
  } catch (err) { next(err); }
};
