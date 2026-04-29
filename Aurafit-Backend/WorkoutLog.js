// ============================================================
// models/WorkoutLog.js
// ============================================================

const mongoose = require('mongoose');

const SetSchema = new mongoose.Schema({
  setNumber: { type: Number },
  reps:      { type: Number },
  weight:    { type: Number, default: 0 }, // kg (0 = bodyweight)
  formScore: { type: Number, min: 0, max: 100, default: null },
  completed: { type: Boolean, default: true },
}, { _id: false });

const ExerciseLogSchema = new mongoose.Schema({
  name:        { type: String, required: true },
  muscle:      { type: String },
  equipment:   { type: String },
  sets:        [SetSchema],
  totalReps:   { type: Number, default: 0 },
  totalVolume: { type: Number, default: 0 }, // kg × reps
  calories:    { type: Number, default: 0 },
  swapped:     { type: Boolean, default: false }, // Smart Swap used
  swappedFrom: { type: String, default: null },
}, { _id: false });

const WorkoutLogSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  location: {
    type: String,
    enum: ['gym', 'home', 'park'],
    required: true,
  },
  category: {
    type: String,
    enum: ['Regular Fitness', 'Bodybuilding', 'Calisthenics', 'Powerlifting'],
    required: true,
  },
  exercises:       [ExerciseLogSchema],
  durationMinutes: { type: Number, default: 0 },
  totalCalories:   { type: Number, default: 0 },
  totalVolume:     { type: Number, default: 0 },
  averageFormScore: { type: Number, default: null },
  notes:           { type: String, default: '' },
  completedAt:     { type: Date, default: Date.now },
}, { timestamps: true });

// Auto-calculate totals before save
WorkoutLogSchema.pre('save', function (next) {
  this.totalCalories = this.exercises.reduce((s, e) => s + (e.calories || 0), 0);
  this.totalVolume   = this.exercises.reduce((s, e) => s + (e.totalVolume || 0), 0);

  const scores = this.exercises
    .flatMap(e => e.sets)
    .map(s => s.formScore)
    .filter(f => f !== null);
  if (scores.length > 0) {
    this.averageFormScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  }
  next();
});

module.exports = mongoose.model('WorkoutLog', WorkoutLogSchema);
