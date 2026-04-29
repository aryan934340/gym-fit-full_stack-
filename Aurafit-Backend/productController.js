// ============================================================
// controllers/productController.js
// ============================================================

const Product = require('../models/Product');

// @route  GET /api/products
// @desc   Get all products (with filters)
// @access Public
exports.getProducts = async (req, res, next) => {
  try {
    const { category, dietMode, search, sort } = req.query;

    const query = {};
    if (category) query.category = category;
    if (dietMode) query.$or = [
      { dietMode: { $exists: false } },
      { dietMode: { $size: 0 } },
      { dietMode: { $in: [dietMode] } },
    ];
    if (search) query.$text = { $search: search };

    let sortObj = { createdAt: -1 };
    if (sort === 'price_asc')  sortObj = { price: 1 };
    if (sort === 'price_desc') sortObj = { price: -1 };
    if (sort === 'rating')     sortObj = { rating: -1 };

    const products = await Product.find(query).sort(sortObj);

    res.json({
      success: true,
      count:   products.length,
      data:    products,
    });
  } catch (err) {
    next(err);
  }
};

// @route  GET /api/products/:id
// @desc   Get single product
// @access Public
exports.getProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
};

// @route  POST /api/products (Admin)
// @desc   Create a product
// @access Private/Admin
exports.createProduct = async (req, res, next) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
};

// @route  PUT /api/products/:id (Admin)
exports.updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
};

// @route  DELETE /api/products/:id (Admin)
exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, message: 'Product deleted' });
  } catch (err) {
    next(err);
  }
};
