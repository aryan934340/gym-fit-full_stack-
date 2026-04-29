// ============================================================
// routes/user.js
// ============================================================

const express = require('express');
const router  = express.Router();
const { getDashboard, updateProfile, updateSoreness, getProgress } = require('../controllers/userController');
const { protect } = require('../middleware/auth');

router.get ('/dashboard', protect, getDashboard);
router.put ('/profile',   protect, updateProfile);
router.put ('/soreness',  protect, updateSoreness);
router.get ('/progress',  protect, getProgress);

module.exports = router;
