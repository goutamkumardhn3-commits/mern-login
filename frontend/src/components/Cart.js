import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";

function Cart() {
  const navigate = useNavigate();
  const { cart, removeFromCart, updateQuantity, getTotalPrice, clearCart, clearLocalCart, refreshCart, getTotalItems } = useCart();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    refreshCart();
  }, [navigate, refreshCart]);

  const handleCheckout = async () => {
    if (cart.length === 0) {
      alert("Your cart is empty!");
      return;
    }
    alert(`Order placed! Total: ₹${getTotalPrice()}`);
    await clearCart();
    navigate("/dashboard");
  };

  const handleLogout = () => {
    clearLocalCart();
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  return (
    <div className="dashboard-container">
      <nav className="navbar">
        <h1>🛒 ShopHub</h1>
        <div className="user-info">
          <button onClick={() => navigate("/dashboard")} className="logout-btn">Continue Shopping</button>
          <button onClick={handleLogout} className="logout-btn">Logout</button>
        </div>
      </nav>

      <div className="cart-container">
        <div className="cart-header">
          <h2>Shopping Cart ({getTotalItems()} items)</h2>
        </div>

        {cart.length === 0 ? (
          <div className="empty-cart">
            <p>Your cart is empty</p>
            <button onClick={() => navigate("/dashboard")} style={{
              padding: "10px 20px",
              background: "#2874f0",
              color: "white",
              border: "none",
              borderRadius: "2px",
              cursor: "pointer",
              fontSize: "14px",
              fontWeight: "500"
            }}>
              Start Shopping
            </button>
          </div>
        ) : (
          <div className="cart-content">
            <div className="cart-items">
              {cart.map(item => (
                <div key={item.id} className="cart-item">
                  <div className="item-image">{item.image}</div>
                  <div className="item-details">
                    <h3>{item.name}</h3>
                    <p className="item-category">{item.category}</p>
                  </div>
                  <div className="item-price">
                    <p>₹{item.price}</p>
                  </div>
                  <div className="item-quantity">
                    <button onClick={() => updateQuantity(item.id, item.quantity - 1)}>−</button>
                    <span>{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
                  </div>
                  <div className="item-total">
                    <p>₹{(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                  <button 
                    className="remove-btn"
                    onClick={() => removeFromCart(item.id)}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>

            <div className="cart-summary">
              <h3>Order Summary</h3>
              <div className="summary-item">
                <span>Subtotal ({getTotalItems()} items)</span>
                <span>₹{getTotalPrice()}</span>
              </div>
              <div className="summary-item">
                <span>Shipping</span>
                <span style={{ color: "#31a049", fontWeight: "500" }}>FREE</span>
              </div>
              <div className="summary-item" style={{ borderTop: "1px solid #e0e0e0", paddingTop: "12px", marginTop: "12px" }}>
                <span style={{ fontWeight: "600", fontSize: "16px" }}>Total</span>
                <span style={{ fontWeight: "600", fontSize: "16px", color: "#2874f0" }}>₹{getTotalPrice()}</span>
              </div>
              <button onClick={handleCheckout} className="checkout-btn">
                Proceed to Checkout
              </button>
              <button onClick={() => navigate("/dashboard")} className="continue-shopping-btn">
                Continue Shopping
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Cart;
