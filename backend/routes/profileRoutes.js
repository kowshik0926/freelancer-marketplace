const express = require('express');
const router = express.Router();
const { updateProfile, getProfile } = require('../controllers/profileController');
const { protect } = require('../middleware/auth');
const upload = require('../config/multer');

router.put('/update', protect, upload.single('profileImage'), updateProfile);
router.get('/:id', getProfile);

module.exports = router;
