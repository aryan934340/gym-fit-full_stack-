// ============================================================
// routes/recovery.js
// ============================================================

const express = require('express');
const router  = express.Router();
const { getToday, logBiometrics, getHistory } = require('../controllers/recoveryController');
const { protect } = require('../middleware/auth');

router.get('/today',      protect, getToday);
router.put('/biometrics', protect, logBiometrics);
router.get('/history',    protect, getHistory);

module.exports = router;
