const multer  = require('multer');
const path    = require('path');
const fs      = require('fs');

// ── Ensure upload dir exists ──────────────────────────────────
const UPLOAD_DIR = path.join(__dirname, '../../uploads');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// ── Storage engine ────────────────────────────────────────────
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename:    (req,  file,  cb) => {
    const ext  = path.extname(file.originalname).toLowerCase();
    const name = `${req.user.id}-${Date.now()}${ext}`;
    cb(null, name);
  },
});

// ── File filter — images only ─────────────────────────────────
const fileFilter = (_req, file, cb) => {
  const allowed = ['.jpg','.jpeg','.png','.webp'];
  const ext     = path.extname(file.originalname).toLowerCase();
  if (allowed.includes(ext)) cb(null, true);
  else cb(new Error('Only .jpg, .jpeg, .png, and .webp files are allowed'), false);
};

// ── Upload instance ───────────────────────────────────────────
const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 3 * 1024 * 1024 }, // 3 MB max
});

module.exports = upload;
