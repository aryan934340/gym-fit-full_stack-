// ============================================================
// controllers/orderController.js
// ============================================================

const Order   = require('../models/Order');
const Product = require('../models/Product');

// @route  POST /api/orders
// @desc   Place a new order
// @access Private
exports.placeOrder = async (req, res, next) => {
  try {
    const { items, shippingAddress, paymentMethod } = req.body;

    // Validate products and build order items
    const orderItems = [];
    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) {
        return res.status(404).json({ success: false, message: `Product ${item.product} not found` });
      }
      if (!product.inStock) {
        return res.status(400).json({ success: false, message: `${product.name} is out of stock` });
      }
      orderItems.push({
        product:  product._id,
        name:     product.name,
        image:    product.image,
        price:    product.price,
        quantity: item.quantity,
      });
    }

    const order = await Order.create({
      user:            req.user._id,
      items:           orderItems,
      shippingAddress,
      paymentMethod:   paymentMethod || 'cod',
    });

    res.status(201).json({
      success: true,
      message: `Order placed! 📦 Your gear is on its way.`,
      data:    order,
    });
  } catch (err) {
    next(err);
  }
};

// @route  GET /api/orders/my
// @desc   Get current user's orders
// @access Private
exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .populate('items.product', 'name image category');

    res.json({ success: true, count: orders.length, data: orders });
  } catch (err) {
    next(err);
  }
};

// @route  GET /api/orders/:id
// @desc   Get single order
// @access Private
exports.getOrder = async (req, res, next) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id })
      .populate('items.product');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};

// @route  PUT /api/orders/:id/cancel
// @desc   Cancel an order
// @access Private
exports.cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (['shipped', 'delivered'].includes(order.status)) {
      return res.status(400).json({ success: false, message: 'Cannot cancel after shipping' });
    }
    order.status = 'cancelled';
    await order.save();
    res.json({ success: true, message: 'Order cancelled', data: order });
  } catch (err) {
    next(err);
  }
};

// ---- Admin ----
// @route  GET /api/orders (Admin)
exports.getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email')
      .populate('items.product', 'name')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: orders.length, data: orders });
  } catch (err) {
    next(err);
  }
};

// @route  PUT /api/orders/:id/status (Admin)
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      {
        status,
        ...(status === 'delivered' ? { deliveredAt: new Date(), isPaid: true, paidAt: new Date() } : {}),
      },
      { new: true }
    );
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};
