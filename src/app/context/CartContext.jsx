import { createContext, useContext, useSyncExternalStore } from "react";

import { toast } from "sonner";
import orderPricing from "../../../denim-hub-server/utils/orderPricing.js";

export const { calculateCartTotals, getPromoPercentage } = orderPricing;

const CartContext = createContext(null);

const cartKey = "denim-hub-cart";
const cartChanged = "denim-hub-cart-changed";
let storedSnapshot;
let cartSnapshot = [];

function readCart() {
  let stored;
  try {
    stored = localStorage.getItem(cartKey);
  } catch {
    return cartSnapshot;
  }
  if (stored === storedSnapshot) return cartSnapshot;

  storedSnapshot = stored;
  try {
    const entries = JSON.parse(stored);
    cartSnapshot = Array.isArray(entries) ? entries.flatMap((item) => {
      const product = item?.product;
      const price = parseStoredNumber(product?.price);
      const quantity = parseStoredNumber(item?.quantity);
      if (!(product?._id || product?.id) || !Number.isFinite(price) || price < 0 ||
          !Number.isSafeInteger(quantity) || quantity < 1) return [];
      const colors = Array.isArray(product.colors) ? product.colors : [];
      return [{ ...item, quantity, product: { ...product, price, colors } }];
    }) : [];
  } catch {
    cartSnapshot = [];
  }
  return cartSnapshot;
}

function parseStoredNumber(value) {
  return typeof value === "number" || (typeof value === "string" && value.trim()) ? Number(value) : NaN;
}

function subscribeToCart(onChange) {
  const onStorage = (event) => {
    if (event.key === cartKey || event.key === null) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener("focus", onChange);
  window.addEventListener(cartChanged, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("focus", onChange);
    window.removeEventListener(cartChanged, onChange);
  };
}

function setCartItems(update) {
  const items = update(readCart());
  try {
    const serialized = JSON.stringify(items);
    localStorage.setItem(cartKey, serialized);
    storedSnapshot = serialized;
  } catch {
    // Keep the current cart usable when browser storage is unavailable.
  }
  cartSnapshot = items;
  window.dispatchEvent(new Event(cartChanged));
}

export function CartProvider({ children }) {
  const cartItems = useSyncExternalStore(subscribeToCart, readCart);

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

  const clearCart = () => setCartItems(() => []);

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
