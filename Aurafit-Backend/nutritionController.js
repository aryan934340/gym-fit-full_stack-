// ============================================================
// controllers/nutritionController.js
// ============================================================

const NutritionLog = require('../models/NutritionLog');
const User         = require('../models/User');

// Helper: today's date string
const todayStr = () => new Date().toISOString().split('T')[0];

// @route  GET /api/nutrition/today
// @desc   Get today's nutrition log
// @access Private
exports.getToday = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    let log = await NutritionLog.findOne({ user: req.user._id, date: todayStr() });

    if (!log) {
      // Create empty log for today
      log = await NutritionLog.create({
        user:     req.user._id,
        date:     todayStr(),
        dietMode: user.preferences.dietMode,
        goals: {
          protein:  user.preferences.proteinGoal,
          calories: user.preferences.caloriesGoal,
        },
      });
    }

    const gap = Math.max(0, log.goals.protein - log.totals.protein);

    res.json({
      success: true,
      data:    log,
      proteinGap: gap,
      isGapAlert: gap > 20,
    });
  } catch (err) {
    next(err);
  }
};

// @route  POST /api/nutrition/log
// @desc   Add a food entry to today's log
// @access Private
exports.addFoodEntry = async (req, res, next) => {
  try {
    const { name, meal, protein, carbs, fats, calories, quantity } = req.body;
    const user = await User.findById(req.user._id);

    let log = await NutritionLog.findOne({ user: req.user._id, date: todayStr() });

    if (!log) {
      log = new NutritionLog({
        user:     req.user._id,
        date:     todayStr(),
        dietMode: user.preferences.dietMode,
        goals: {
          protein:  user.preferences.proteinGoal,
          calories: user.preferences.caloriesGoal,
        },
      });
    }

    log.entries.push({ name, meal, protein, carbs, fats, calories, quantity: quantity || 1 });
    await log.save(); // triggers pre-save to recalculate totals

    const gap = Math.max(0, log.goals.protein - log.totals.protein);

    res.status(201).json({
      success: true,
      message: `+${protein}g protein logged 💪`,
      data:    log,
      proteinGap: gap,
    });
  } catch (err) {
    next(err);
  }
};

// @route  DELETE /api/nutrition/entry/:index
// @desc   Remove a food entry by index
// @access Private
exports.removeFoodEntry = async (req, res, next) => {
  try {
    const log = await NutritionLog.findOne({ user: req.user._id, date: todayStr() });
    if (!log) return res.status(404).json({ success: false, message: 'No log for today' });

    log.entries.splice(parseInt(req.params.index), 1);
    await log.save();
    res.json({ success: true, data: log });
  } catch (err) {
    next(err);
  }
};

// @route  GET /api/nutrition/history
// @desc   Get past nutrition logs
// @access Private
exports.getHistory = async (req, res, next) => {
  try {
    const days = parseInt(req.query.days) || 7;
    const logs = await NutritionLog.find({ user: req.user._id })
      .sort({ date: -1 })
      .limit(days);

    res.json({ success: true, data: logs });
  } catch (err) {
    next(err);
  }
};

// @route  PUT /api/nutrition/diet-mode
// @desc   Switch diet mode (veg/nonveg/hybrid)
// @access Private
exports.switchDietMode = async (req, res, next) => {
  try {
    const { dietMode } = req.body;
    if (!['veg', 'nonveg', 'hybrid'].includes(dietMode)) {
      return res.status(400).json({ success: false, message: 'Invalid diet mode' });
    }

    // Update user preference
    await User.findByIdAndUpdate(req.user._id, {
      'preferences.dietMode': dietMode,
    });

    // Update today's log
    await NutritionLog.findOneAndUpdate(
      { user: req.user._id, date: todayStr() },
      { dietMode },
      { upsert: false }
    );

    res.json({ success: true, message: `Diet mode switched to ${dietMode}`, dietMode });
  } catch (err) {
    next(err);
  }
};

// @route  PUT /api/nutrition/water
// @desc   Log water intake
// @access Private
exports.logWater = async (req, res, next) => {
  try {
    const { ml } = req.body;
    const log = await NutritionLog.findOneAndUpdate(
      { user: req.user._id, date: todayStr() },
      { $inc: { waterIntakeMl: ml } },
      { new: true, upsert: true }
    );
    res.json({ success: true, waterIntakeMl: log.waterIntakeMl });
  } catch (err) {
    next(err);
  }
};
