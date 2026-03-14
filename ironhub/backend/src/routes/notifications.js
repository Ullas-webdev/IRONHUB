const express = require('express');
const router  = express.Router();
const auth    = require('../middleware/auth');
const ctrl    = require('../controllers/notificationController');

router.get('/',              auth, ctrl.getAll);
router.put('/read',          auth, ctrl.markAllRead);
router.put('/read/:index',   auth, ctrl.markOneRead);

module.exports = router;
