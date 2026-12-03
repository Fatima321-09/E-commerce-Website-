import { createContext, useContext, useEffect, useState } from "react";
import { toast } from "sonner";

const WishlistContext = createContext(null);
const storageKey = "denim-hub-wishlist";
export const wishlistId = (product) => String(product._id ?? product.id);

export function WishlistProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      return Array.isArray(saved) ? saved.filter((item) => item?.name && (item._id ?? item.id)) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(items));
    } catch {
      // Keep wishlist changes available for the current session.
    }
  }, [items]);

  const isSaved = (product) => items.some((item) => wishlistId(item) === wishlistId(product));

  const toggle = (product) => {
    const saved = isSaved(product);
    setItems((current) => {
      const remaining = current.filter((item) => wishlistId(item) !== wishlistId(product));
      return saved ? remaining : [...remaining, product];
    });
    toast.success(saved ? "Removed from your wishlist." : "Saved to your wishlist.");
  };

  return (
    <WishlistContext.Provider value={{ items, isSaved, toggle }}>
      {children}
    </WishlistContext.Provider>
  );
}

export const useWishlist = () => useContext(WishlistContext);
