// ============================================================
// models/NutritionLog.js
// ============================================================

const mongoose = require('mongoose');

const FoodEntrySchema = new mongoose.Schema({
  name:     { type: String, required: true },
  meal:     { type: String, enum: ['breakfast', 'lunch', 'dinner', 'snack'], default: 'snack' },
  protein:  { type: Number, default: 0 },  // grams
  carbs:    { type: Number, default: 0 },
  fats:     { type: Number, default: 0 },
  calories: { type: Number, default: 0 },
  quantity: { type: Number, default: 1 },  // servings
  loggedAt: { type: Date,   default: Date.now },
}, { _id: false });

const NutritionLogSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  date: {
    type: String, // 'YYYY-MM-DD' — one doc per user per day
    required: true,
  },
  dietMode: {
    type: String,
    enum: ['veg', 'nonveg', 'hybrid'],
    default: 'hybrid',
  },
  entries: [FoodEntrySchema],

  // Auto-calculated totals
  totals: {
    protein:  { type: Number, default: 0 },
    carbs:    { type: Number, default: 0 },
    fats:     { type: Number, default: 0 },
    calories: { type: Number, default: 0 },
  },

  // Goals for that day (copied from user prefs)
  goals: {
    protein:  { type: Number, default: 150 },
    calories: { type: Number, default: 2200 },
  },

  waterIntakeMl: { type: Number, default: 0 },
  notes:         { type: String, default: '' },

}, { timestamps: true });

// Unique: one log per user per day
NutritionLogSchema.index({ user: 1, date: 1 }, { unique: true });

// Auto-recalculate totals
NutritionLogSchema.pre('save', function (next) {
  this.totals.protein  = this.entries.reduce((s, e) => s + e.protein  * e.quantity, 0);
  this.totals.carbs    = this.entries.reduce((s, e) => s + e.carbs    * e.quantity, 0);
  this.totals.fats     = this.entries.reduce((s, e) => s + e.fats     * e.quantity, 0);
  this.totals.calories = this.entries.reduce((s, e) => s + e.calories * e.quantity, 0);
  next();
});

module.exports = mongoose.model('NutritionLog', NutritionLogSchema);
