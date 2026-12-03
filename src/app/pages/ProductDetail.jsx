import { useLayoutEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Heart, ShoppingBag, ChevronRight, Star, Ruler, Shield, Truck, ArrowLeft } from "lucide-react";
import { motion } from "motion/react";
import { useCatalog } from "../context/CatalogContext";
import { ProductCard } from "../components/ProductCard";
import { useCart } from "../context/CartContext";
import NotFound from "./NotFound";
import { toast } from "sonner";
import { useWishlist } from "../context/WishlistContext";

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { products, loading } = useCatalog();
  const product = products.find((p) => String(p._id || p.id) === id);
  const related = products
    .filter((p) => String(p._id || p.id) !== String(product?._id || product?.id))
    .slice(0, 4);

  const [selectedWaist, setSelectedWaist] = useState(null);
  const [selectedLength, setSelectedLength] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedColor, setSelectedColor] = useState(0);
  const [qty, setQty] = useState(1);
  const { isSaved, toggle } = useWishlist();
  const [addedToCart, setAddedToCart] = useState(false);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    setSelectedWaist(null);
    setSelectedLength(null);
    setSelectedSize(null);
    setSelectedColor(0);
    setQty(1);
    setAddedToCart(false);
  }, [id]);

  if (!product) return loading ? null : <NotFound />;
  const isWished = isSaved(product);

  const waistSizes = product.waistSizes || [];
  const lengths = product.lengths || [];
  const sizes = product.sizes || [];
  const isJeans = waistSizes.length > 0 && lengths.length > 0;

  const specs = product.specs ?? {};

  const isReadyToAdd = isJeans
    ? waistSizes.includes(selectedWaist) && lengths.includes(selectedLength)
    : Boolean(sizes[selectedSize]);

  const handleAddToCart = () => {
    if (!isReadyToAdd) {
      // Alert the user so they know why it's not working
      toast.error("Choose a size before adding to your cart.");
      return;
    }

    const size = isJeans
      ? `${selectedWaist}/${selectedLength}`
      : sizes[selectedSize];

    // This calls your CartContext logic from the screenshot
    addToCart(product, size, qty);

    setAddedToCart(true);
  };

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null;

  return (
    <div style={{ backgroundColor: "var(--color-shop-page)", minHeight: "100vh" }}>
      {/* Breadcrumb */}
      <div className="pt-24 pb-4 px-6 border-b border-shop-line">
        <div className="max-w-[1400px] mx-auto flex items-center gap-2 text-xs text-shop-muted tracking-widest">
          <Link to="/" className="hover:text-shop-ink transition-colors">HOME</Link>
          <ChevronRight className="w-3 h-3" />
          <Link to="/shop" className="hover:text-shop-ink transition-colors">SHOP</Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-shop-muted">{product.name.toUpperCase()}</span>
        </div>
      </div>

      {/* ── MAIN PRODUCT SECTION ── */}
      <div className="max-w-[1400px] mx-auto px-6 py-12">
        <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-16">

          {/* LEFT: Main Image */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="relative"
          >
            <div
              className="relative overflow-hidden"
              style={{ aspectRatio: "3/4", backgroundColor: "var(--color-shop-panel)" }}
            >
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              {/* Badges */}
              {product.isNewArrival && (
                <div
                  className="shop-badge absolute top-5 left-5 rounded-sm px-4 py-1.5 text-xs font-bold tracking-widest"
                >
                  NEW
                </div>
              )}
              {product.isSale && discount && (
                <div
                  className="shop-badge absolute top-5 left-5 rounded-sm px-4 py-1.5 text-xs font-bold tracking-widest"
                >
                  -{discount}% OFF
                </div>
              )}
            </div>
          </motion.div>

          {/* RIGHT: Product Info */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col"
          >
            {/* Tag */}
            <div className="flex items-center gap-2 mb-4">
              <span className="size-2 rounded-full bg-shop-stitch" />
              <p
                className="text-xs tracking-[0.35em] uppercase"
                style={{ color: "var(--color-shop-ink)", fontWeight: 700 }}
              >
                CRAFTED BY MACHINE
              </p>
            </div>

            {/* Product Name */}
            <h1
              className="text-shop-ink uppercase mb-5"
              style={{
                fontSize: "clamp(2rem, 3.5vw, 3.2rem)",
                fontWeight: 900,
                letterSpacing: "-0.01em",
                lineHeight: 0.95,
              }}
            >
              {product.name.toUpperCase()}
            </h1>

            {/* Rating */}
            <div className="flex items-center gap-3 mb-5">
              <div className="flex gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className="w-3.5 h-3.5"
                    fill={i < Math.round(product.rating) ? "var(--color-shop-primary)" : "none"}
                    stroke={i < Math.round(product.rating) ? "var(--color-shop-primary)" : "var(--color-shop-muted)"}
                    strokeWidth={1.5}
                  />
                ))}
              </div>
              <span className="text-shop-muted text-xs">
                {product.rating} ({product.reviews} reviews)
              </span>
            </div>

            {/* Description */}
            <p className="text-shop-muted text-sm leading-relaxed mb-8">
              {product.description}
            </p>

            <div className="border-t border-shop-line pt-8">
              {/* Color selection */}
              <div className="mb-7">
                <p className="text-shop-muted text-xs tracking-widest uppercase mb-3" style={{ fontWeight: 700 }}>
                  COLOR
                </p>
                <div className="flex items-center gap-3">
                  {(product.colors ?? []).map((color, i) => (
                    <button
                      key={i}
                      onClick={() => setSelectedColor(i)}
                      className="w-8 h-8 rounded-full transition-all cursor-pointer"
                      style={{
                        backgroundColor: color,
                        boxShadow: selectedColor === i ? "0 0 0 2px #fff, 0 0 0 4px var(--color-shop-primary)" : "none",
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* Waist / Size selection */}
              {isJeans ? (
                <>
                  {/* Waist */}
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-shop-muted text-xs tracking-widest uppercase" style={{ fontWeight: 700 }}>
                        FIT ENTHUSIASTS — WAIST
                      </p>
                      <Link to="/size-guide" className="flex items-center gap-1 text-shop-muted text-xs hover:text-shop-ink transition-colors">
                        <Ruler className="w-3 h-3" />
                        SIZE GUIDE
                      </Link>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {waistSizes.map((w) => (
                        <button
                          key={w}
                          onClick={() => setSelectedWaist(w)}
                          className="min-w-[52px] h-11 px-3 text-xs tracking-widest border transition-all cursor-pointer"
                          style={{
                            backgroundColor: selectedWaist === w ? "var(--color-shop-primary)" : "var(--color-shop-panel)",
                            color: selectedWaist === w ? "var(--color-shop-on-primary)" : "var(--color-shop-ink)",
                            borderColor: selectedWaist === w ? "var(--color-shop-primary)" : "var(--color-shop-muted)",
                            fontWeight: 700,
                          }}
                        >
                          {w}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Length */}
                  <div className="mb-8">
                    <p className="text-shop-muted text-xs tracking-widest uppercase mb-3" style={{ fontWeight: 700 }}>
                      SELECT INSEAM
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {lengths.map((l) => (
                        <button
                          key={l}
                          onClick={() => setSelectedLength(l)}
                          className="min-w-[58px] h-11 px-4 text-xs tracking-widest border transition-all cursor-pointer"
                          style={{
                            backgroundColor: selectedLength === l ? "var(--color-shop-primary)" : "var(--color-shop-panel)",
                            color: selectedLength === l ? "var(--color-shop-on-primary)" : "var(--color-shop-ink)",
                            borderColor: selectedLength === l ? "var(--color-shop-primary)" : "var(--color-shop-muted)",
                            fontWeight: 700,
                          }}
                        >
                          {l}
                        </button>
                      ))}
                    </div>
                    {(!selectedWaist || !selectedLength) && (
                      <p className="text-shop-muted text-xs mt-3 tracking-wide">
                        Please select waist and length
                      </p>
                    )}
                  </div>
                </>
              ) : (
                <div className="mb-8">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-shop-muted text-xs tracking-widest uppercase" style={{ fontWeight: 700 }}>
                      SIZE
                    </p>
                    <Link to="/size-guide" className="flex items-center gap-1 text-shop-muted text-xs hover:text-shop-ink transition-colors">
                      <Ruler className="w-3 h-3" />
                      SIZE GUIDE
                    </Link>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {sizes.map((size, i) => (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(i)}
                        className="min-w-[52px] h-11 px-3 text-xs tracking-widest border transition-all cursor-pointer"
                        style={{
                          backgroundColor: selectedSize === i ? "var(--color-shop-primary)" : "var(--color-shop-panel)",
                            color: selectedSize === i ? "var(--color-shop-on-primary)" : "var(--color-shop-ink)",
                            borderColor: selectedSize === i ? "var(--color-shop-primary)" : "var(--color-shop-muted)",
                          fontWeight: 700,
                        }}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                  {selectedSize === null && (
                    <p className="text-shop-muted text-xs mt-3 tracking-wide">Please select a size</p>
                  )}
                </div>
              )}

              {/* Price */}
              <div className="flex items-end gap-3 mb-6">
                <span
                  className="text-shop-ink"
                  style={{ fontSize: "2.2rem", fontWeight: 900, letterSpacing: "-0.02em" }}
                >
                  ${product.price.toFixed(2)}
                </span>
                {product.originalPrice && (
                  <span className="text-shop-muted line-through mb-1" style={{ fontSize: "1.1rem" }}>
                    ${product.originalPrice}
                  </span>
                )}
                {product.isSale && (
                  <span
                    className="text-xs tracking-widest mb-1.5"
                    style={{ color: "var(--color-shop-ink)", fontWeight: 700 }}
                  >
                    SALE
                  </span>
                )}
              </div>

              {/* Qty + Add to Cart */}
              <div className="flex gap-3 mb-5">
                <div
                  className="flex items-center border border-shop-line"
                  style={{ backgroundColor: "var(--color-shop-panel)" }}
                >
                  <button
                    onClick={() => setQty(Math.max(1, qty - 1))}
                    className="w-11 h-14 text-shop-muted hover:text-shop-ink transition-colors text-lg cursor-pointer"
                  >
                    −
                  </button>
                  <span
                    className="w-10 text-center text-shop-ink text-sm"
                    style={{ fontWeight: 700 }}
                  >
                    {qty}
                  </span>
                  <button
                    onClick={() => setQty(qty + 1)}
                    className="w-11 h-14 text-shop-muted hover:text-shop-ink transition-colors text-lg cursor-pointer"
                  >
                    +
                  </button>
                </div>

                {/* Add to Cart */}
                <button
                  onClick={handleAddToCart}
                  className="flex-1 flex items-center justify-center gap-3 text-shop-ink text-xs tracking-widest h-14 transition-all"
                  style={{
                    backgroundColor: isReadyToAdd || addedToCart ? "var(--color-shop-primary)" : "var(--color-shop-line)",
                    color: isReadyToAdd || addedToCart ? "var(--color-shop-on-primary)" : "var(--color-shop-ink)",
                    cursor: isReadyToAdd ? "pointer" : "not-allowed",
                    fontWeight: 700,
                  }}
                >
                  <ShoppingBag className="w-4 h-4" />
                  {addedToCart ? "ADDED TO CART ✓" : "ADD TO CART"}
                </button>

                {/* Wishlist */}
                <button
                  type="button"
                  aria-label={isWished ? "Remove from wishlist" : "Save to wishlist"}
                  aria-pressed={isWished}
                  onClick={() => toggle(product)}
                  className="w-14 h-14 flex items-center justify-center border border-shop-line hover:border-shop-primary transition-colors cursor-pointer"
                  style={{ backgroundColor: "var(--color-shop-panel)" }}
                >
                  <Heart
                    className="w-5 h-5"
                    fill={isWished ? "var(--color-shop-stitch)" : "none"}
                    stroke={isWished ? "var(--color-shop-stitch)" : "var(--color-shop-muted)"}
                  />
                </button>
              </div>

              {/* View Cart shortcut when added */}
              {addedToCart && (
                <motion.button
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={() => navigate("/cart")}
                  className="w-full py-3 text-xs tracking-widest text-shop-muted hover:text-shop-ink transition-colors border border-shop-line hover:border-shop-primary mb-5"
                  style={{ fontWeight: 700 }}
                >
                  VIEW CART →
                </motion.button>
              )}

              {/* Trust badges */}
              <div className="grid grid-cols-3 gap-3 py-5 border-t border-shop-line">
                {[
                  { icon: Truck, text: "Free Shipping\nOver $150" },
                  { icon: Ruler, text: "Size Options\nSee Above" },
                  { icon: Shield, text: "Product\nSupport" },
                ].map(({ icon: Icon, text }) => (
                  <div key={text} className="flex flex-col items-center text-center gap-2">
                    <Icon className="w-4 h-4 text-shop-muted" />
                    <p className="text-shop-muted text-xs leading-relaxed whitespace-pre-line">{text}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* ── BOTTOM SECTION: Gallery + Specs ── */}
        <div className="mt-16 grid lg:grid-cols-[1.1fr_0.9fr] gap-16">

          <div className="overflow-hidden bg-shop-panel">
            <img src={product.image} alt={product.name} className="h-full w-full object-contain" />
          </div>

          {/* Right: Technical Specifications */}
          <div className="flex flex-col">
            <div className="pt-4">
              <div className="mb-8">
                <p className="text-shop-muted text-xs tracking-[0.35em] uppercase mb-2" style={{ fontWeight: 600 }}>
                  Details
                </p>
                <h3
                  className="text-shop-ink uppercase"
                  style={{ fontSize: "clamp(1.3rem, 2.5vw, 1.8rem)", fontWeight: 900, letterSpacing: "-0.01em" }}
                >
                  TECHNICAL SPECIFICATIONS
                </h3>
              </div>

              {/* Specs table */}
              <div className="space-y-0 border-t border-shop-line">
                {[
                  { label: "FABRIC WEIGHT", value: specs.fabricWeight },
                  { label: "ORIGIN", value: specs.origin },
                  { label: "DYE PRACTICE", value: specs.dyePractice },
                  { label: "HARDWARE", value: specs.hardware },
                ].filter(({ value }) => value).map((spec) => (
                  <div
                    key={spec.label}
                    className="flex justify-between items-center py-5 border-b border-shop-line"
                  >
                    <span className="text-shop-muted text-xs tracking-widest" style={{ fontWeight: 600 }}>
                      {spec.label}
                    </span>
                    <span className="text-shop-ink text-xs tracking-widest" style={{ fontWeight: 700 }}>
                      {spec.value}
                    </span>
                  </div>
                ))}
              </div>

              {/* Care guide */}
              <div className="mt-10 mb-10">
                <h4 className="text-shop-ink text-xs tracking-widest uppercase mb-5" style={{ fontWeight: 700 }}>
                  CARE INSTRUCTIONS
                </h4>
                <ul className="space-y-3">
                  {[
                    "Wash inside out in cold water",
                    "Use mild, dye-free detergent",
                    "Hang dry — never machine dry",
                    "Iron inside out on low heat",
                    "Do not dry clean",
                  ].map((instruction) => (
                    <li key={instruction} className="flex items-center gap-3 text-shop-muted text-xs">
                      <span
                        className="w-1 h-1 rounded-full shrink-0"
                        style={{ backgroundColor: "var(--color-shop-primary)", color: "#ffffff" }}
                      />
                      {instruction}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Fit note */}
              <div
                className="p-6"
                style={{ backgroundColor: "var(--color-shop-panel)", borderLeft: "3px solid var(--color-shop-stitch)" }}
              >
                <p className="text-shop-muted text-xs tracking-widest uppercase mb-2" style={{ fontWeight: 700 }}>
                  FIT NOTE
                </p>
                <p className="text-shop-muted text-xs leading-relaxed">
                  Use the listed size options for this style. For fit advice, contact us before ordering.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ── RELATED PRODUCTS ── */}
        <div className="mt-24 pt-16 border-t border-shop-line">
          <div className="flex items-end justify-between mb-12">
            <div>
              <p className="text-shop-muted text-xs tracking-[0.4em] uppercase mb-3" style={{ fontWeight: 600 }}>
                You May Also Like
              </p>
              <h2
                className="text-shop-ink uppercase"
                style={{
                  fontSize: "clamp(1.8rem, 3vw, 2.5rem)",
                  fontWeight: 900,
                  letterSpacing: "-0.01em",
                }}
              >
                RELATED STYLES
              </h2>
            </div>
            <Link
              to="/shop"
              className="hidden md:flex items-center gap-2 text-shop-muted hover:text-shop-ink text-xs tracking-widest transition-colors"
              style={{ fontWeight: 700 }}
            >
              VIEW ALL <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((p) => (
              <ProductCard key={p._id || p.id} product={p} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
