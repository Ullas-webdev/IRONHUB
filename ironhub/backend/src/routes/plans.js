const express   = require('express');
const router    = express.Router();
const auth      = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const ctrl      = require('../controllers/plansController');

router.get('/',      auth,                     ctrl.getAll);
router.get('/:id',   auth,                     ctrl.getOne);
router.post('/',     auth, roleGuard('admin'),  ctrl.create);
router.put('/:id',   auth, roleGuard('admin'),  ctrl.update);
router.delete('/:id',auth, roleGuard('admin'),  ctrl.remove);

module.exports = router;
