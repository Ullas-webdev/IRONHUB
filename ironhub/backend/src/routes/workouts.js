const express   = require('express');
const router    = express.Router();
const auth      = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const ctrl      = require('../controllers/workoutController');

router.get('/member/:memberId',          auth, ctrl.getMemberPlans);
router.post('/',                         auth, roleGuard('trainer','admin'), ctrl.createPlan);
router.delete('/:id',                    auth, roleGuard('trainer','admin'), ctrl.deletePlan);
router.get('/progress/:memberId',        auth, ctrl.getProgress);
router.post('/progress',                 auth, ctrl.logProgress);

module.exports = router;
