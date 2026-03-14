const express    = require('express');
const router     = express.Router();
const auth       = require('../middleware/auth');
const roleGuard  = require('../middleware/roleGuard');
const ctrl       = require('../controllers/memberController');

router.get('/me',           auth,                       ctrl.getMe);
router.get('/',             auth, roleGuard('admin'),    ctrl.getAll);
router.get('/:id',          auth,                        ctrl.getOne);
router.put('/:id',          auth,                        ctrl.update);
router.delete('/:id',       auth, roleGuard('admin'),    ctrl.remove);
router.post('/:id/renew',   auth, roleGuard('admin'),    ctrl.renewMembership);

module.exports = router;
