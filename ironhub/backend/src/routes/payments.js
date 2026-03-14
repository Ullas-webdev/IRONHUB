const express   = require('express');
const router    = express.Router();
const auth      = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const ctrl      = require('../controllers/paymentController');

router.get('/',                      auth, roleGuard('admin'),  ctrl.getAll);
router.get('/summary',               auth, roleGuard('admin'),  ctrl.getSummary);
router.get('/member/:memberId',      auth,                      ctrl.getMemberPayments);
router.put('/:id/pay',               auth, roleGuard('admin'),  ctrl.markPaid);
router.post('/remind/:id',           auth, roleGuard('admin'),  ctrl.sendReminder);

module.exports = router;
