// ============================================================
// middleware/validate.js — Input Validation
// ============================================================

const { validationResult, body } = require('express-validator');

// Run validation and return errors
exports.validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array()[0].msg,
      errors:  errors.array(),
    });
  }
  next();
};

// ---- Auth Validators ----
exports.registerRules = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ max: 50 }).withMessage('Name max 50 characters'),
  body('email')
    .isEmail().withMessage('Valid email is required')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];

exports.loginRules = [
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

// ---- Nutrition Log Validators ----
exports.foodEntryRules = [
  body('name').trim().notEmpty().withMessage('Food name is required'),
  body('protein').isNumeric().withMessage('Protein must be a number'),
  body('calories').isNumeric().withMessage('Calories must be a number'),
  body('meal')
    .isIn(['breakfast', 'lunch', 'dinner', 'snack'])
    .withMessage('Meal must be breakfast, lunch, dinner, or snack'),
];

// ---- Order Validators ----
exports.orderRules = [
  body('items').isArray({ min: 1 }).withMessage('Order must have at least 1 item'),
  body('items.*.product').notEmpty().withMessage('Product ID is required'),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('shippingAddress.name').notEmpty().withMessage('Shipping name is required'),
  body('shippingAddress.phone').notEmpty().withMessage('Phone number is required'),
  body('shippingAddress.address').notEmpty().withMessage('Address is required'),
  body('shippingAddress.pincode').notEmpty().withMessage('Pincode is required'),
];
