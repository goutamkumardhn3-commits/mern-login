require('dotenv').config();
const connectDB = require('../config/db');
const mongoose = require('mongoose');
const Cart = require('../models/Cart');

const DRY_RUN = process.env.RUN !== 'true';

async function mergeDuplicateCarts() {
  await connectDB();

  const carts = await Cart.find({}).lean();

  const map = new Map();
  for (const c of carts) {
    const key = String(c.userId);
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(c);
  }

  let totalMerged = 0;

  for (const [userId, userCarts] of map.entries()) {
    if (userCarts.length <= 1) continue;

    // choose keeper as the most recently updated cart
    userCarts.sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt));
    const keeper = userCarts[0];
    const others = userCarts.slice(1);

    // Merge items by productId, summing quantities
    const itemMap = new Map();
    for (const cart of userCarts) {
      for (const it of cart.items || []) {
        const pid = String(it.productId);
        if (!itemMap.has(pid)) itemMap.set(pid, { ...it });
        else {
          const existing = itemMap.get(pid);
          existing.quantity = (existing.quantity || 0) + (it.quantity || 0);
        }
      }
    }

    const mergedItems = Array.from(itemMap.values());

    console.log(`User ${userId}: will merge ${userCarts.length} carts -> keeper ${keeper._id}, items ${mergedItems.length}`);
    if (DRY_RUN) {
      console.log('DRY RUN - no changes applied. Set RUN=true to apply changes.');
      continue;
    }

    // Apply changes: update keeper, remove others
    await Cart.updateOne({ _id: keeper._id }, { $set: { items: mergedItems } });
    const otherIds = others.map(o => o._id);
    await Cart.deleteMany({ _id: { $in: otherIds } });
    console.log(`Applied: updated ${keeper._id}, removed ${otherIds.length} carts`);
    totalMerged += otherIds.length;
  }

  console.log(`Done. Total duplicate carts removed: ${totalMerged}`);
  mongoose.disconnect();
}

mergeDuplicateCarts().catch(err => {
  console.error(err);
  mongoose.disconnect();
  process.exit(1);
});
