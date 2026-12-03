import { Heart } from "lucide-react";
import { Link } from "react-router-dom";
import { ProductCard } from "../components/ProductCard";
import { useWishlist, wishlistId } from "../context/WishlistContext";

export default function Wishlist() {
  const { items } = useWishlist();

  return (
    <section className="mx-auto min-h-[65vh] max-w-[1400px] px-6 pb-16 pt-32">
      <h1 className="text-3xl font-black uppercase tracking-tight sm:text-4xl">Wishlist</h1>
      {items.length ? (
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
          {items.map((product) => <ProductCard key={wishlistId(product)} product={product} />)}
        </div>
      ) : (
        <div className="mt-8 rounded-xl border border-shop-line bg-shop-panel px-6 py-16 text-center">
          <Heart className="mx-auto mb-4 size-9 text-shop-ink" aria-hidden="true" />
          <p className="mb-6 text-shop-muted">Your wishlist is empty.</p>
          <Link to="/shop" className="inline-flex rounded-md bg-shop-primary px-5 py-3 font-semibold text-shop-ink hover:bg-shop-primary">
            Browse the shop
          </Link>
        </div>
      )}
    </section>
  );
}
