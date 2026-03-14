const express   = require('express');
const router    = express.Router();
const auth      = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const ctrl      = require('../controllers/statsController');

router.get('/overview',           auth, roleGuard('admin'),   ctrl.getOverview);
router.get('/trainer/:trainerId', auth, roleGuard('admin','trainer'), ctrl.getTrainerStats);

module.exports = router;
