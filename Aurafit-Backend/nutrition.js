// ============================================================
// routes/nutrition.js
// ============================================================

const express = require('express');
const router  = express.Router();
const {
  getToday,
  addFoodEntry,
  removeFoodEntry,
  getHistory,
  switchDietMode,
  logWater,
} = require('../controllers/nutritionController');
const { protect } = require('../middleware/auth');
const { foodEntryRules, validate } = require('../middleware/validate');

router.get   ('/today',           protect, getToday);
router.post  ('/log',             protect, foodEntryRules, validate, addFoodEntry);
router.delete('/entry/:index',    protect, removeFoodEntry);
router.get   ('/history',         protect, getHistory);
router.put   ('/diet-mode',       protect, switchDietMode);
router.put   ('/water',           protect, logWater);

module.exports = router;
