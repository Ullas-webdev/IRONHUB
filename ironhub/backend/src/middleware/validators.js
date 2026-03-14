const { body, validationResult } = require('express-validator');

// ── Helper: run validators and return 400 on failure ─────────
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array()[0].msg,
      errors:  errors.array(),
    });
  }
  next();
};

// ── Auth Validators ───────────────────────────────────────────
exports.registerRules = [
  body('email')
    .isEmail().withMessage('Valid email is required')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/[A-Z]/).withMessage('Password must contain an uppercase letter')
    .matches(/[0-9]/).withMessage('Password must contain a number'),
  body('firstName')
    .trim().notEmpty().withMessage('First name is required')
    .isLength({ max: 100 }),
  body('lastName')
    .trim().notEmpty().withMessage('Last name is required')
    .isLength({ max: 100 }),
  body('role')
    .optional()
    .isIn(['member','trainer','admin']).withMessage('Invalid role'),
  validate,
];

exports.loginRules = [
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
  validate,
];

// ── Member Validators ─────────────────────────────────────────
exports.updateMemberRules = [
  body('firstName').optional().trim().isLength({ min:1, max:100 }),
  body('lastName').optional().trim().isLength({ min:1, max:100 }),
  body('phone').optional().isMobilePhone().withMessage('Invalid phone number'),
  validate,
];

// ── Workout Validators ────────────────────────────────────────
exports.createWorkoutRules = [
  body('memberId').isUUID().withMessage('Valid memberId is required'),
  body('name').trim().notEmpty().withMessage('Plan name is required'),
  body('difficulty')
    .isIn(['beginner','intermediate','advanced'])
    .withMessage('Invalid difficulty'),
  body('weeks').isInt({ min:1, max:52 }).withMessage('Weeks must be 1–52'),
  body('days').isArray({ min:1 }).withMessage('At least one training day is required'),
  validate,
];

// ── Payment Validators ────────────────────────────────────────
exports.renewRules = [
  body('planId').isUUID().withMessage('Valid planId is required'),
  validate,
];
