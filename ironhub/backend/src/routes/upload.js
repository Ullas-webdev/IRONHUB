const express = require('express');
const router  = express.Router();
const auth    = require('../middleware/auth');
const upload  = require('../middleware/upload');
const ctrl    = require('../controllers/uploadController');

router.post('/photo',   auth, upload.single('photo'), ctrl.uploadPhoto);
router.delete('/photo', auth,                          ctrl.deletePhoto);

module.exports = router;
