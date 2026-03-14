const path = require('path');
const fs   = require('fs');
const Member = require('../models/Member');
const Trainer = require('../models/Trainer');

// ── POST /api/upload/photo ────────────────────────────────────
exports.uploadPhoto = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const photoUrl = `/uploads/${req.file.filename}`;
    const { role, id } = req.user;

    if (role === 'member') {
      await Member.findOneAndUpdate({ user: id }, { photoUrl });
    } else if (role === 'trainer') {
      await Trainer.findOneAndUpdate({ user: id }, { photoUrl });
    }

    res.json({ success: true, data: { photoUrl } });
  } catch (err) { next(err); }
};

// ── DELETE /api/upload/photo ──────────────────────────────────
exports.deletePhoto = async (req, res, next) => {
  try {
    const { role, id } = req.user;

    let existing;
    if (role === 'member') {
      const p = await Member.findOneAndUpdate({ user: id }, { photoUrl: null });
      existing = p?.photoUrl;
    } else if (role === 'trainer') {
      const p = await Trainer.findOneAndUpdate({ user: id }, { photoUrl: null });
      existing = p?.photoUrl;
    }

    // Remove file from disk
    if (existing) {
      const filePath = path.join(__dirname, '../../', existing);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    res.json({ success: true, message: 'Photo removed' });
  } catch (err) { next(err); }
};
