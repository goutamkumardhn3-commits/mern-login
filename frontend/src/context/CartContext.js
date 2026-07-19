import React, { createContext, useState, useContext, useEffect, useCallback } from "react";
import api from "../api/axios";

const CartContext = createContext();

const normalizeCartItems = (items = []) =>
  items.map((item) => ({
    ...item,
    id: item.productId ?? item.id,
    productId: item.productId ?? item.id,
  }));

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);

  const refreshCart = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setCart([]);
      return;
    }

    try {
      const { data } = await api.get("/cart");
      setCart(normalizeCartItems(data.items || []));
    } catch (err) {
      if (err.response?.status === 401) {
        setCart([]);
      } else {
        console.error("Failed to load cart", err);
      }
    }
  }, []);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addToCart = async (product) => {
    const payload = {
      productId: product.id,
      name: product.name,
      category: product.category,
      price: product.price,
      originalPrice: product.originalPrice,
      rating: product.rating,
      reviews: product.reviews,
      image: product.image,
      quantity: 1,
    };

    const token = localStorage.getItem("token");
    if (token) {
      try {
        const { data } = await api.post("/cart/add", payload);
        setCart(normalizeCartItems(data.items || []));
        return;
      } catch (err) {
        console.error("Failed to add item to cart", err);
      }
    }

    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.id === product.id);

      if (existingItem) {
        return prevCart.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }

      return [
        ...prevCart,
        {
          ...product,
          id: product.id,
          productId: product.id,
          quantity: 1,
        },
      ];
    });
  };

  const removeFromCart = async (productId) => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const { data } = await api.delete(`/cart/item/${productId}`);
        setCart(normalizeCartItems(data.items || []));
        return;
      } catch (err) {
        console.error("Failed to remove item from cart", err);
      }
    }

    setCart((prevCart) => prevCart.filter((item) => item.id !== productId));
  };

  const updateQuantity = async (productId, quantity) => {
    if (quantity <= 0) {
      await removeFromCart(productId);
      return;
    }

    const token = localStorage.getItem("token");
    if (token) {
      try {
        const { data } = await api.put(`/cart/item/${productId}`, { quantity });
        setCart(normalizeCartItems(data.items || []));
        return;
      } catch (err) {
        console.error("Failed to update cart quantity", err);
      }
    }

    setCart((prevCart) =>
      prevCart.map((item) => (item.id === productId ? { ...item, quantity } : item))
    );
  };

  const clearCart = async () => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const { data } = await api.delete("/cart");
        setCart(normalizeCartItems(data.items || []));
        return;
      } catch (err) {
        console.error("Failed to clear cart", err);
      }
    }

    setCart([]);
  };

  const clearLocalCart = () => {
    setCart([]);
  };

  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + item.price * item.quantity, 0).toFixed(2);
  };

  const getTotalItems = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQuantity, clearCart, clearLocalCart, getTotalPrice, getTotalItems, refreshCart }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }
  return context;
};
