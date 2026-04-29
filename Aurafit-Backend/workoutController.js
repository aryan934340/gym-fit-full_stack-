// ============================================================
// controllers/workoutController.js
// ============================================================

const WorkoutLog = require('../models/WorkoutLog');
const User       = require('../models/User');

// ---- Static exercise database (same as frontend) ----
const EXERCISES = require('../utils/exercisesData');

// @route  GET /api/workouts/exercises/:location/:category
// @desc   Get exercise list with warmups for given location + category
// @access Private
exports.getExercises = (req, res) => {
  const { location, category } = req.params;

  const locData = EXERCISES[location.toLowerCase()];
  if (!locData) {
    return res.status(404).json({ success: false, message: `Location '${location}' not found` });
  }

  const catData = locData[category];
  if (!catData) {
    return res.status(404).json({ success: false, message: `Category '${category}' not found` });
  }

  res.json({ success: true, data: catData });
};

// @route  GET /api/workouts/smart-swap/:exerciseName/:location
// @desc   Get Smart Swap alternative for an exercise
// @access Private
exports.getSmartSwap = (req, res) => {
  const { exerciseName, location } = req.params;

  const swapMap = {
    'Barbell Bench Press':     { alt: 'Floor Press',       reason: 'No bench available' },
    'Barbell Back Squat':      { alt: 'Goblet Squat',       reason: 'No rack available' },
    'Conventional Deadlift':   { alt: 'Romanian Deadlift',  reason: 'Lighter load option' },
    'Lat Pulldown':            { alt: 'Pull-ups',           reason: 'No cable machine' },
    'Chest Press Machine':     { alt: 'Push-ups',           reason: 'No machine access' },
    'Cable Flyes':             { alt: 'Dumbbell Flyes',     reason: 'No cable available' },
    'Dips on Parallel Bars':   { alt: 'Bench Dips',         reason: 'Park variation' },
    'default':                 { alt: 'Bodyweight variation', reason: 'Equipment unavailable' },
  };

  const swap = swapMap[exerciseName] || swapMap['default'];
  res.json({ success: true, swap });
};

// @route  POST /api/workouts/log
// @desc   Log a completed workout session
// @access Private
exports.logWorkout = async (req, res, next) => {
  try {
    const { location, category, exercises, durationMinutes, notes } = req.body;
    const userId = req.user._id;

    const log = await WorkoutLog.create({
      user: userId,
      location,
      category,
      exercises: exercises || [],
      durationMinutes: durationMinutes || 0,
      notes: notes || '',
    });

    // Update user stats
    const user = await User.findById(userId);
    const today = new Date().toDateString();
    const lastDate = user.lastWorkoutDate ? new Date(user.lastWorkoutDate).toDateString() : null;
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    let newStreak = user.streak;
    if (lastDate === yesterday.toDateString()) {
      newStreak += 1;
    } else if (lastDate !== today) {
      newStreak = 1;
    }

    await User.findByIdAndUpdate(userId, {
      $inc: {
        totalWorkouts: 1,
        totalCaloriesBurned: log.totalCalories,
      },
      $set: {
        streak:          newStreak,
        longestStreak:   Math.max(newStreak, user.longestStreak),
        lastWorkoutDate: new Date(),
      },
    });

    res.status(201).json({
      success: true,
      message: `Workout logged! 🔥 +${log.totalCalories} kcal burned`,
      data: log,
    });
  } catch (err) {
    next(err);
  }
};

// @route  GET /api/workouts/history
// @desc   Get workout history (paginated)
// @access Private
exports.getHistory = async (req, res, next) => {
  try {
    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip  = (page - 1) * limit;

    const total = await WorkoutLog.countDocuments({ user: req.user._id });
    const logs  = await WorkoutLog.find({ user: req.user._id })
      .sort({ completedAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      success: true,
      count: logs.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data:  logs,
    });
  } catch (err) {
    next(err);
  }
};

// @route  GET /api/workouts/:id
// @desc   Get single workout log
// @access Private
exports.getWorkout = async (req, res, next) => {
  try {
    const log = await WorkoutLog.findOne({ _id: req.params.id, user: req.user._id });
    if (!log) return res.status(404).json({ success: false, message: 'Workout not found' });
    res.json({ success: true, data: log });
  } catch (err) {
    next(err);
  }
};

// @route  DELETE /api/workouts/:id
// @desc   Delete a workout log
// @access Private
exports.deleteWorkout = async (req, res, next) => {
  try {
    const log = await WorkoutLog.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!log) return res.status(404).json({ success: false, message: 'Workout not found' });
    res.json({ success: true, message: 'Workout deleted' });
  } catch (err) {
    next(err);
  }
};
