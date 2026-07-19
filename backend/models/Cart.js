const mongoose = require("mongoose");

const cartSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    items: [
      {
        productId: Number,
        name: String,
        category: String,
        price: Number,
        originalPrice: Number,
        rating: Number,
        reviews: Number,
        image: String,
        quantity: {
          type: Number,
          default: 1,
          min: 1,
        },
      },
    ],
    itemCount: {
      type: Number,
      default: 0,
    },
    totalPrice: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

cartSchema.pre("save", function (next) {
  this.itemCount = this.items.reduce((sum, item) => sum + (item.quantity || 0), 0);
  this.totalPrice = this.items.reduce((sum, item) => sum + ((item.price || 0) * (item.quantity || 0)), 0);
  next();
});

// Ensure there's only one cart document per user at the database level
cartSchema.index({ userId: 1 }, { unique: true });

module.exports = mongoose.model("Cart", cartSchema);
