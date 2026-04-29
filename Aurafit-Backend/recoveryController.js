// ============================================================
// controllers/recoveryController.js
// ============================================================

const Recovery = require('../models/Recovery');
const User     = require('../models/User');

// ---- Smart recovery recommendation logic ----
const getRecommendation = (soreness, readiness) => {
  const soreMuscles = soreness.filter(s => s.level === 'high').map(s => s.muscle);
  const hasLegSoreness = soreMuscles.some(m => ['Quads', 'Hamstrings', 'Glutes', 'Calves'].includes(m));

  if (readiness < 50) {
    return {
      message:      'Your recovery is low. Consider active rest or light mobility work.',
      suggestedCategory: 'Regular Fitness',
      suggestedLocation:  'home',
      avoidMuscles: soreMuscles,
    };
  }

  if (hasLegSoreness) {
    return {
      message:      'High soreness in lower body. Switch to Upper Body Calisthenics today.',
      suggestedCategory: 'Calisthenics',
      suggestedLocation:  'home',
      avoidMuscles: soreMuscles,
    };
  }

  if (readiness >= 80) {
    return {
      message:      'Your nervous system is ready for high-intensity power. Go heavy today.',
      suggestedCategory: null,
      suggestedLocation:  null,
      avoidMuscles: soreMuscles,
    };
  }

  return {
    message:      'Moderate readiness. Bodybuilding volume or park session recommended.',
    suggestedCategory: 'Bodybuilding',
    suggestedLocation:  'gym',
    avoidMuscles: soreMuscles,
  };
};

// @route  GET /api/recovery/today
// @desc   Get today's recovery snapshot
// @access Private
exports.getToday = async (req, res, next) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const user  = await User.findById(req.user._id);

    let recovery = await Recovery.findOne({ user: req.user._id, date: today });

    if (!recovery) {
      // Generate default from user's soreness
      const soreness = user.sorenessMap || [];
      const readiness = 75; // default
      recovery = await Recovery.create({
        user:          req.user._id,
        date:          today,
        recoveryScore: readiness,
        readiness,
        hrv:           user.profile?.hrv || 64,
        restingHR:     62,
        sleepHours:    8.0,
        sleepQuality:  'good',
        sorenessMap:   soreness.map(s => ({ muscle: s.muscle, level: s.level || 'mild' })),
        recommendation: getRecommendation(soreness, readiness),
      });
    }

    res.json({ success: true, data: recovery });
  } catch (err) {
    next(err);
  }
};

// @route  PUT /api/recovery/biometrics
// @desc   Log biometrics (sleep, HRV, HR)
// @access Private
exports.logBiometrics = async (req, res, next) => {
  try {
    const { hrv, restingHR, sleepHours, sleepQuality, recoveryScore } = req.body;
    const today = new Date().toISOString().split('T')[0];
    const user  = await User.findById(req.user._id);

    const readiness  = recoveryScore || Math.min(100, Math.round((sleepHours / 9) * 60 + (hrv / 100) * 40));
    const sorenessMap = (user.sorenessMap || []).map(s => ({ muscle: s.muscle, level: s.level }));
    const recommendation = getRecommendation(sorenessMap, readiness);

    const recovery = await Recovery.findOneAndUpdate(
      { user: req.user._id, date: today },
      {
        hrv, restingHR, sleepHours, sleepQuality,
        recoveryScore: readiness,
        readiness,
        sorenessMap,
        recommendation,
      },
      { new: true, upsert: true }
    );

    res.json({ success: true, data: recovery });
  } catch (err) {
    next(err);
  }
};

// @route  GET /api/recovery/history
// @desc   Get recovery history (last 7 days)
// @access Private
exports.getHistory = async (req, res, next) => {
  try {
    const days = parseInt(req.query.days) || 7;
    const logs = await Recovery.find({ user: req.user._id })
      .sort({ date: -1 })
      .limit(days);
    res.json({ success: true, data: logs });
  } catch (err) {
    next(err);
  }
};
