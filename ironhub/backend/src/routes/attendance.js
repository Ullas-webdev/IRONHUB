const express   = require('express');
const router    = express.Router();
const auth      = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const ctrl      = require('../controllers/attendanceController');

router.post('/checkin',              auth,                           ctrl.checkIn);
router.put('/checkout/:id',          auth,                           ctrl.checkOut);
router.get('/today',                 auth, roleGuard('admin'),        ctrl.getToday);
router.get('/stats/:memberId',       auth,                           ctrl.getStats);
router.get('/member/:memberId',      auth,                           ctrl.getMemberHistory);

module.exports = router;
