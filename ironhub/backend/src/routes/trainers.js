const express   = require('express');
const router    = express.Router();
const auth      = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const ctrl      = require('../controllers/trainerController');

router.get('/me',              auth,                              ctrl.getMe);
router.get('/',                auth,                              ctrl.getAll);
router.get('/:id',             auth,                              ctrl.getOne);
router.put('/:id',             auth, roleGuard('admin','trainer'), ctrl.update);
router.post('/:id/schedule',   auth, roleGuard('admin','trainer'), ctrl.setSchedule);

module.exports = router;
