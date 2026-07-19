import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useCart } from "../context/CartContext";

function Dashboard() {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [notification, setNotification] = useState("");
  const navigate = useNavigate();
  const { addToCart, getTotalItems, refreshCart, clearLocalCart } = useCart();

  // Mock product data with ratings and discounts
  const products = [
    { id: 1, name: "Laptop Pro", category: "electronics", price: 999, originalPrice: 1299, rating: 4.5, reviews: 1200, image: "💻" },
    { id: 2, name: "Smartphone X", category: "electronics", price: 699, originalPrice: 899, rating: 4.4, reviews: 2500, image: "📱" },
    { id: 3, name: "Wireless Headphones", category: "electronics", price: 199, originalPrice: 299, rating: 4.3, reviews: 890, image: "🎧" },
    { id: 4, name: "Cotton T-Shirt", category: "clothing", price: 29, originalPrice: 49, rating: 4.2, reviews: 450, image: "👕" },
    { id: 5, name: "Blue Jeans", category: "clothing", price: 59, originalPrice: 99, rating: 4.1, reviews: 680, image: "👖" },
    { id: 6, name: "Sports Shoes", category: "clothing", price: 89, originalPrice: 149, rating: 4.6, reviews: 1100, image: "👟" },
    { id: 7, name: "Leather Sofa", category: "furniture", price: 599, originalPrice: 899, rating: 4.4, reviews: 320, image: "🛋️" },
    { id: 8, name: "Wooden Dining Table", category: "furniture", price: 399, originalPrice: 599, rating: 4.3, reviews: 210, image: "🪑" },
    { id: 9, name: "Modern Bookshelf", category: "furniture", price: 199, originalPrice: 349, rating: 4.5, reviews: 540, image: "📚" },
  ];

  const categories = [
    { id: "all", name: "All Products" },
    { id: "electronics", name: "Electronics" },
    { id: "clothing", name: "Clothing" },
    { id: "furniture", name: "Furniture" },
  ];

  const filteredProducts = products.filter(p => {
    const categoryMatch = selectedCategory === "all" || p.category === selectedCategory;
    const searchMatch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    return categoryMatch && searchMatch;
  });

  const getDiscount = (original, current) => {
    return Math.round(((original - current) / original) * 100);
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    refreshCart();

    const fetchProfile = async () => {
      try {
        const { data } = await api.get("/auth/profile");
        setProfile(data);
      } catch (err) {
        setError("Session expired. Please login again.");
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setTimeout(() => navigate("/login"), 1500);
      }
    };

    fetchProfile();
  }, [navigate, refreshCart]);

  const handleLogout = () => {
    clearLocalCart();
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  const handleAddToCart = async (product) => {
    await addToCart(product);
    setNotification(`${product.name} added to cart!`);
    setTimeout(() => setNotification(""), 2000);
  };

  if (error) return <div className="auth-container"><p className="error-msg">{error}</p></div>;
  if (!profile) return <div className="auth-container"><p>Loading...</p></div>;

  return (
    <div className="dashboard-container">
      <nav className="navbar">
        <h1>🛒 ShopHub</h1>
        <div className="user-info">
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
            <span>Welcome, {profile.name}!</span>
            <span style={{ fontSize: "12px", color: "#bdbdbd" }}>{profile.email}</span>
          </div>
          <button onClick={() => navigate("/cart")} className="cart-btn">
            🛒 Cart ({getTotalItems()})
          </button>
          <button onClick={handleLogout} className="logout-btn">Logout</button>
        </div>
      </nav>

      {notification && <div className="notification">{notification}</div>}

      <div className="main-content">
        <div className="filters">
          <h3>Categories</h3>
          {categories.map(cat => (
            <button
              key={cat.id}
              className={`filter-btn ${selectedCategory === cat.id ? "active" : ""}`}
              onClick={() => setSelectedCategory(cat.id)}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="products-section">
          <div style={{ marginBottom: "16px" }}>
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: "100%",
                padding: "10px 12px",
                border: "1px solid #e0e0e0",
                borderRadius: "2px",
                fontSize: "14px",
                backgroundColor: "white"
              }}
            />
          </div>
          <h2>{categories.find(c => c.id === selectedCategory)?.name} ({filteredProducts.length})</h2>
          <div className="products-grid">
            {filteredProducts.map(product => (
              <div key={product.id} className="product-card">
                <div className="product-image">
                  {product.image}
                  <div style={{
                    position: "absolute",
                    top: "8px",
                    right: "8px",
                    background: "#31a049",
                    color: "white",
                    padding: "4px 8px",
                    borderRadius: "2px",
                    fontSize: "12px",
                    fontWeight: "bold"
                  }}>
                    {getDiscount(product.originalPrice, product.price)}% off
                  </div>
                </div>
                <h3>{product.name}</h3>
                <div style={{ padding: "0 12px", marginBottom: "8px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "4px", marginBottom: "4px" }}>
                    <span style={{ color: "#2874f0", fontWeight: "500", fontSize: "12px" }}>★ {product.rating}</span>
                    <span style={{ color: "#878787", fontSize: "12px" }}>({product.reviews.toLocaleString()})</span>
                  </div>
                </div>
                <div style={{ padding: "0 12px", marginBottom: "8px" }}>
                  <span style={{ fontSize: "18px", fontWeight: "600", color: "#2874f0" }}>₹{product.price}</span>
                  <span style={{ fontSize: "14px", color: "#878787", textDecoration: "line-through", marginLeft: "8px" }}>₹{product.originalPrice}</span>
                </div>
                <button className="add-to-cart" onClick={() => handleAddToCart(product)}>Add to Cart</button>
              </div>
            ))}
          </div>
          {filteredProducts.length === 0 && (
            <div style={{ textAlign: "center", padding: "40px", color: "#878787" }}>
              No products found
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
