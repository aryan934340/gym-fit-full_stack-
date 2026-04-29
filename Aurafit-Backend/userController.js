// ============================================================
// controllers/userController.js
// ============================================================

const User        = require('../models/User');
const WorkoutLog  = require('../models/WorkoutLog');
const NutritionLog = require('../models/NutritionLog');

// @route  GET /api/user/dashboard
// @desc   Get full dashboard data for home screen
// @access Private
exports.getDashboard = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const today  = new Date().toISOString().split('T')[0];

    const user = await User.findById(userId);

    // Today's nutrition
    const todayNutrition = await NutritionLog.findOne({ user: userId, date: today });

    // Last 7 workouts
    const recentWorkouts = await WorkoutLog.find({ user: userId })
      .sort({ completedAt: -1 })
      .limit(7)
      .select('location category totalCalories durationMinutes completedAt');

    // Weekly burn
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const weeklyWorkouts = await WorkoutLog.find({
      user: userId,
      completedAt: { $gte: weekAgo },
    });
    const weeklyCalories = weeklyWorkouts.reduce((s, w) => s + w.totalCalories, 0);

    res.json({
      success: true,
      data: {
        user: {
          name:        user.name,
          avatar:      user.avatar,
          streak:      user.streak,
          totalWorkouts: user.totalWorkouts,
          totalCaloriesBurned: user.totalCaloriesBurned,
          preferences: user.preferences,
          profile:     user.profile,
        },
        today: {
          protein:  todayNutrition?.totals.protein  || 0,
          calories: todayNutrition?.totals.calories || 0,
          proteinGoal:  user.preferences.proteinGoal,
          caloriesGoal: user.preferences.caloriesGoal,
        },
        recentWorkouts,
        weeklyCalories,
        soreness: user.sorenessMap,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @route  PUT /api/user/profile
// @desc   Update user profile & preferences
// @access Private
exports.updateProfile = async (req, res, next) => {
  try {
    const updates = {};

    const profileFields = ['age', 'weight', 'height', 'bodyFat', 'maxBench', 'targetWeight', 'fitnessLevel'];
    profileFields.forEach(f => {
      if (req.body[f] !== undefined) updates[`profile.${f}`] = req.body[f];
    });

    const prefFields = ['dietMode', 'proteinGoal', 'caloriesGoal', 'preferredLocation'];
    prefFields.forEach(f => {
      if (req.body[f] !== undefined) updates[`preferences.${f}`] = req.body[f];
    });

    if (req.body.name)  updates.name  = req.body.name;
    if (req.body.email) updates.email = req.body.email;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

// @route  PUT /api/user/soreness
// @desc   Update soreness map
// @access Private
exports.updateSoreness = async (req, res, next) => {
  try {
    const { sorenessMap } = req.body;

    // sorenessMap = [{ muscle: 'Quads', level: 'high' }, ...]
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: { sorenessMap } },
      { new: true }
    );

    res.json({ success: true, sorenessMap: user.sorenessMap });
  } catch (err) {
    next(err);
  }
};

// @route  GET /api/user/progress
// @desc   Get full progress / transformation journal data
// @access Private
exports.getProgress = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const user   = await User.findById(userId);

    // All workouts
    const logs = await WorkoutLog.find({ user: userId })
      .sort({ completedAt: -1 })
      .limit(30);

    // Weekly totals for chart (last 7 days)
    const chartData = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayLogs = logs.filter(l => l.completedAt.toISOString().startsWith(dateStr));
      const cal = dayLogs.reduce((s, l) => s + l.totalCalories, 0);
      chartData.push({ date: dateStr, calories: cal, sessions: dayLogs.length });
    }

    res.json({
      success: true,
      data: {
        profile: user.profile,
        streak:  user.streak,
        longestStreak: user.longestStreak,
        totalWorkouts: user.totalWorkouts,
        totalCaloriesBurned: user.totalCaloriesBurned,
        logs,
        chartData,
      },
    });
  } catch (err) {
    next(err);
  }
};
