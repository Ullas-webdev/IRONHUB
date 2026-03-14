const express = require('express');
const router  = express.Router();
const auth    = require('../middleware/auth');
const { registerRules, loginRules } = require('../middleware/validators');
const ctrl    = require('../controllers/authController');

router.post('/register', registerRules, ctrl.register);
router.post('/login',    loginRules,    ctrl.login);
router.get('/me',        auth,          ctrl.me);

module.exports = router;

// ── Password change (added) ───────────────────────────────────
const pwCtrl = require('../controllers/passwordController');
router.put('/password', auth, pwCtrl.changePassword);
