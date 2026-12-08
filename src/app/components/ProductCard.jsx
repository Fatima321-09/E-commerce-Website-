import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Heart, Eye, ShoppingBag } from "lucide-react";
import { useWishlist } from "../context/WishlistContext";

export function ProductCard({ product }) {
  const { isSaved, toggle } = useWishlist();
  const isWished = isSaved(product);
  const [isHovered, setIsHovered] = useState(false);
  const navigate = useNavigate();

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null;
  const productId = product._id || product.id;
  const productPath = `/product/${productId}`;

  return (
    <div
      className="group relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Image Container */}
      <div className="relative aspect-[3/4] overflow-hidden rounded-lg" style={{ backgroundColor: "var(--color-shop-panel)" }}>
        <div className="absolute inset-0">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          {/* Overlay */}
          <div
            className={`pointer-events-none absolute inset-0 bg-black transition-opacity duration-300 ${
              isHovered ? "opacity-20" : "opacity-0"
            }`}
          />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-2">
            {(product.isNewArrival ?? product.isNew) && (
              <span
                className="shop-badge rounded-sm px-3 py-1 text-xs font-bold tracking-widest"
              >
                NEW
              </span>
            )}
            {product.isSale && discount && (
              <span
                className="shop-badge rounded-sm px-3 py-1 text-xs font-bold tracking-widest"
              >
                -{discount}%
              </span>
            )}
          </div>

        </div>

          {/* Actions */}
          <div
            className="absolute top-3 right-3 z-20 flex flex-col gap-2"
          >
            <button
              type="button"
              aria-label={`${isWished ? "Remove" : "Save"} ${product.name} ${isWished ? "from" : "to"} wishlist`}
              aria-pressed={isWished}
              onClick={() => toggle(product)}
              className="w-9 h-9 flex items-center justify-center transition-colors"
              style={{ backgroundColor: "var(--color-shop-panel)", border: "1px solid var(--color-shop-line)" }}
            >
              <Heart
                className="w-4 h-4"
                aria-hidden="true"
                style={{ color: isWished ? "var(--color-shop-stitch)" : "var(--color-shop-ink)" }}
                fill={isWished ? "var(--color-shop-stitch)" : "none"}
              />
            </button>
            <button
              onClick={(e) => {
                e.preventDefault();
                navigate(productPath);
              }}
              aria-label={`View ${product.name}`}
              className="w-9 h-9 flex items-center justify-center transition-colors"
              style={{ backgroundColor: "var(--color-shop-panel)", border: "1px solid var(--color-shop-line)" }}
            >
              <Eye className="w-4 h-4 text-shop-ink" aria-hidden="true" />
            </button>
          </div>

          {/* Quick Add */}
          <div
            className={`pointer-events-none absolute bottom-0 left-0 right-0 z-20 flex items-center justify-center bg-shop-page py-2 transition-all duration-300 group-focus-within:translate-y-0 group-focus-within:opacity-100 ${
              isHovered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            <button
              onClick={(e) => {
                e.preventDefault();
                navigate(productPath);
              }}
              className={`shop-button inline-flex items-center gap-2 px-3 py-2 text-xs tracking-widest transition-colors group-focus-within:pointer-events-auto ${isHovered ? "pointer-events-auto" : ""}`}
              style={{ fontWeight: 700 }}
            >
              <ShoppingBag className="size-4 shrink-0" aria-hidden="true" />
              QUICK ADD
            </button>
          </div>
      </div>

      {/* Product Info */}
      <div className="mt-4 px-1">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p
              className="text-shop-muted text-xs tracking-widest uppercase mb-1"
              style={{ fontWeight: 600 }}
            >
              {product.fit} FIT
            </p>
            <Link to={productPath} className="after:absolute after:inset-0 after:z-10 after:content-['']">
              <h3
                className="text-shop-ink text-sm tracking-wide hover:text-shop-muted transition-colors"
                style={{ fontWeight: 700 }}
              >
                {product.name}
              </h3>
            </Link>
          </div>
          <div className="text-right shrink-0">
            <p className="text-shop-ink text-sm" style={{ fontWeight: 700 }}>
              ${product.price}
            </p>
            {product.originalPrice && (
              <p className="text-shop-muted text-xs line-through">${product.originalPrice}</p>
            )}
          </div>
        </div>

        {/* Color swatches */}
        <div className="flex items-center gap-2 mt-3">
          {(product.colors ?? []).map((color, i) => (
            <span
              key={i}
              aria-hidden="true"
              className="w-4 h-4 rounded-full border border-shop-line hover:scale-110 transition-transform"
              style={{ backgroundColor: color }}
            />
          ))}
        </div>

        {/* Rating */}
        <div className="flex items-center gap-2 mt-2">
          <div className="flex gap-0.5">
            {[...Array(5)].map((_, i) => (
              <svg
                key={i}
                viewBox="0 0 12 12"
                className="w-2.5 h-2.5"
                fill={i < Math.round(product.rating) ? "var(--color-shop-primary)" : "none"}
                stroke={i < Math.round(product.rating) ? "var(--color-shop-primary)" : "var(--color-shop-muted)"}
                strokeWidth="1"
              >
                <polygon points="6,0.5 7.9,4.3 12,4.9 9,7.8 9.7,12 6,10 2.3,12 3,7.8 0,4.9 4.1,4.3" />
              </svg>
            ))}
          </div>
          <span className="text-shop-muted text-xs">({product.reviews})</span>
        </div>
      </div>
    </div>
  );
}
