// ============================================================
// routes/order.js
// ============================================================

const express = require('express');
const router  = express.Router();
const {
  placeOrder,
  getMyOrders,
  getOrder,
  cancelOrder,
  getAllOrders,
  updateOrderStatus,
} = require('../controllers/orderController');
const { protect, adminOnly } = require('../middleware/auth');
const { orderRules, validate } = require('../middleware/validate');

// User
router.post('/',           protect, orderRules, validate, placeOrder);
router.get ('/my',         protect, getMyOrders);
router.get ('/:id',        protect, getOrder);
router.put ('/:id/cancel', protect, cancelOrder);

// Admin
router.get('/',             protect, adminOnly, getAllOrders);
router.put('/:id/status',   protect, adminOnly, updateOrderStatus);

module.exports = router;
