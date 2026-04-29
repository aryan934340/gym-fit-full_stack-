// ============================================================
// routes/workout.js
// ============================================================

const express = require('express');
const router  = express.Router();
const {
  getExercises,
  getSmartSwap,
  logWorkout,
  getHistory,
  getWorkout,
  deleteWorkout,
} = require('../controllers/workoutController');
const { protect } = require('../middleware/auth');

// Exercise data
router.get('/exercises/:location/:category', protect, getExercises);
router.get('/smart-swap/:exerciseName/:location', protect, getSmartSwap);

// Workout logs
router.post  ('/',       protect, logWorkout);
router.get   ('/history',protect, getHistory);
router.get   ('/:id',    protect, getWorkout);
router.delete('/:id',    protect, deleteWorkout);

module.exports = router;
