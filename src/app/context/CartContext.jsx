import { createContext, useContext, useState, useEffect } from "react";

import { toast } from "sonner";
import orderPricing from "../../../denim-hub-server/utils/orderPricing.js";

const CartContext = createContext(null);

export const { calculateCartTotals, getPromoPercentage } = orderPricing;

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("denim-hub-cart"));
      if (!Array.isArray(stored)) return [];
      return stored.filter((item) =>
        (item?.product?._id || item?.product?.id) &&
        Number.isFinite(item.product.price) &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0
      );
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("denim-hub-cart", JSON.stringify(cartItems));
    } catch {
      // Keep the current cart usable when browser storage is unavailable.
    }
  }, [cartItems]);

  const addToCart = (product, size, qty = 1) => {
    const incomingId = product._id || product.id;
    toast.success("Added to your cart.");
    setCartItems((prev) => {
      const existing = prev.find(
        (item) => (item.product._id || item.product.id) === incomingId && item.size === size
      );
      if (existing) {
        return prev.map((item) =>
          (item.product._id || item.product.id) === incomingId && item.size === size
            ? { ...item, quantity: item.quantity + qty }
            : item
        );
      }
      return [...prev, { product, size, quantity: qty }];
    });
  };

  const removeFromCart = (productId, size) => {
    toast.success("Removed from your cart.");
    setCartItems((prev) =>
      prev.filter(
        (item) => !((item.product._id || item.product.id) === productId && item.size === size)
      )
    );
  };

  const updateQuantity = (productId, size, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId, size);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        (item.product._id || item.product.id) === productId && item.size === size
          ? { ...item, quantity }
          : item
      )
    );
  };

  const clearCart = () => setCartItems([]);

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cartItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
