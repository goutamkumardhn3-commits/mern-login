const express = require('express');
const Cart = require('../models/Cart');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// GET /api/cart - get current user's cart
router.get('/', protect, async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) return res.json({ items: [] });
    return res.json(cart);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// POST /api/cart/add - add an item to the cart (creates cart if needed)
router.post('/add', protect, async (req, res) => {
  try {
    const {
      productId,
      name,
      category,
      price,
      originalPrice,
      rating,
      reviews,
      image,
      quantity,
    } = req.body;

    if (!productId) return res.status(400).json({ message: 'productId is required' });

    let cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) cart = new Cart({ userId: req.user._id, items: [] });

    // normalize productId to string for comparison
    const pid = String(productId);
    const existing = cart.items.find((it) => String(it.productId) === pid);
    if (existing) {
      existing.quantity = (existing.quantity || 0) + (quantity || 1);
    } else {
      cart.items.push({
        productId,
        name,
        category,
        price,
        originalPrice,
        rating,
        reviews,
        image,
        quantity: quantity || 1,
      });
    }

    await cart.save();
    return res.json(cart);
  } catch (err) {
    // Handle duplicate-key when unique index exists but duplicates remain in DB
    if (err.code === 11000) {
      return res.status(409).json({ message: 'Cart conflict - duplicate carts exist for user' });
    }
    return res.status(500).json({ message: err.message });
  }
});

// PUT /api/cart/item/:productId - update quantity or remove item when quantity <= 0
router.put('/item/:productId', protect, async (req, res) => {
  try {
    const { quantity } = req.body;
    const pid = String(req.params.productId);

    const cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) return res.status(404).json({ message: 'Cart not found' });

    const idx = cart.items.findIndex((it) => String(it.productId) === pid);
    if (idx === -1) return res.status(404).json({ message: 'Item not found in cart' });

    if (!quantity || quantity <= 0) {
      cart.items.splice(idx, 1);
    } else {
      cart.items[idx].quantity = quantity;
    }

    await cart.save();
    return res.json(cart);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// DELETE /api/cart/item/:productId - remove item
router.delete('/item/:productId', protect, async (req, res) => {
  try {
    const pid = String(req.params.productId);
    const cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) return res.status(404).json({ message: 'Cart not found' });

    cart.items = cart.items.filter((it) => String(it.productId) !== pid);
    await cart.save();
    return res.json(cart);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// DELETE /api/cart - clear the current user's cart
router.delete('/', protect, async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) return res.json({ items: [] });

    cart.items = [];
    await cart.save();
    return res.json(cart);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

module.exports = router;
