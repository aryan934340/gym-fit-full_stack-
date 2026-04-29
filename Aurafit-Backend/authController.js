// ============================================================
// controllers/authController.js
// ============================================================

const User = require('../models/User');

// Helper: send token response
const sendToken = (user, statusCode, res) => {
  const token = user.getSignedJWT();
  res.status(statusCode).json({
    success: true,
    token,
    user: {
      _id:         user._id,
      name:        user.name,
      email:       user.email,
      role:        user.role,
      avatar:      user.avatar,
      preferences: user.preferences,
      streak:      user.streak,
    },
  });
};

// @route  POST /api/auth/register
// @desc   Register new user
// @access Public
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, dietMode } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    const user = await User.create({
      name,
      email,
      password,
      preferences: { dietMode: dietMode || 'hybrid' },
    });

    sendToken(user, 201, res);
  } catch (err) {
    next(err);
  }
};

// @route  POST /api/auth/login
// @desc   Login user
// @access Public
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    sendToken(user, 200, res);
  } catch (err) {
    next(err);
  }
};

// @route  GET /api/auth/me
// @desc   Get current logged-in user
// @access Private
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

// @route  POST /api/auth/logout
// @desc   Logout (client should discard token)
// @access Private
exports.logout = (req, res) => {
  res.json({ success: true, message: 'Logged out successfully' });
};
