import { useState, useMemo } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import {
  SlidersHorizontal,
  ChevronDown,
  X,
  Grid3X3,
  LayoutList,
  PackageSearch,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { ProductCard } from "../components/ProductCard";
import { useCatalog } from "../context/CatalogContext";
import { catalogOptions, catalogView, fitSlug, newestFirst, slugify } from "../data/catalog";

import { matchesProductName } from "../data/productSearch";

const sortOptions = [
  "Featured",
  "Price: Low to High",
  "Price: High to Low",
  "Newest",
  "Best Selling",
];
const priceRanges = ["Under $100", "$100–$150", "$150–$200", "$200+"];
const priceBoundaries = [0, 100, 150, 200, Infinity];

export default function Shop() {
  const { category } = useParams();
  const { products, loading, loadFailed } = useCatalog();
  const categories = catalogOptions(products, "category");
  const fits = catalogOptions(products, "fit", fitSlug);
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q")?.trim() || "";
  const navigate = useNavigate();
  const [sort, setSort] = useState("Featured");
  const [sortOpen, setSortOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedFit, setSelectedFit] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedPrices, setSelectedPrices] = useState([]);
  const [viewMode, setViewMode] = useState("grid");
  const handleGenderChange = (g) => {
    if (g === "Men") {
      navigate("/shop/men");
    } else if (g === "Women") {
      navigate("/shop/women");
    } else {
      if (category === "sale") {
        navigate("/shop/sale");
      } else {
        navigate("/shop/collections");
      }
    }
  };

  const categoryTitle = category === "new-arrivals" ? "New Arrivals"
    : category?.startsWith("fit-") ? fits.find(({ value }) => value === category.slice(4))?.label ?? "Fit"
    : categories.find(({ value }) => value === category)?.label ?? (category ? category.charAt(0).toUpperCase() + category.slice(1) : "All Products");

  const filtered = useMemo(() => {
    let result = catalogView(products, category).filter((product) => matchesProductName(product, query));
    if (selectedFit !== "all") result = result.filter((p) => fitSlug(p.fit) === selectedFit);
    if (selectedCategory !== "all") result = result.filter((p) => slugify(p.category) === selectedCategory);
    if (selectedPrices.length) {
      result = result.filter((product) =>
        selectedPrices.some((range) => {
          const index = priceRanges.indexOf(range);
          return product.price >= priceBoundaries[index] && product.price < priceBoundaries[index + 1];
        })
      );
    }
    if (sort === "Price: Low to High") result.sort((a, b) => a.price - b.price);
    if (sort === "Price: High to Low") result.sort((a, b) => b.price - a.price);
    if (sort === "Newest") {
      result.sort((a, b) =>
        Number(Boolean(b.isNewArrival)) - Number(Boolean(a.isNewArrival)) || newestFirst(a, b)
      );
    }
    if (sort === "Best Selling") result.sort((a, b) => b.reviews - a.reviews);
    return result;
  }, [category, query, selectedFit, selectedCategory, selectedPrices, sort, products]);

  const activeFilterCount = [
    category === "men" || category === "women" ? 1 : 0,
    selectedFit !== "all" ? 1 : 0,
    selectedCategory !== "all" ? 1 : 0,
    selectedPrices.length,
  ].reduce((a, b) => a + b, 0);

  // ✅ loading check AFTER all hooks
  if (loading)
    return (
      <div className="bg-shop-page text-shop-ink h-screen flex items-center justify-center">
        INITIALIZING CATALOG...
      </div>
    );

  return (
    <div style={{ backgroundColor: "var(--color-shop-page)", minHeight: "100vh" }}>
      {/* Page Header */}
      <div
        className="relative pt-28 pb-16 px-6 border-b border-shop-line"
        style={{ backgroundColor: "var(--color-shop-panel)" }}
      >
        <div className="max-w-[1400px] mx-auto">
          <p
            className="text-shop-muted text-xs tracking-[0.4em] uppercase mb-3"
            style={{ fontWeight: 600 }}
          >
            Shop
          </p>
          <h1
            className="text-shop-ink uppercase"
            style={{
              fontSize: "clamp(2.5rem, 6vw, 5rem)",
              fontWeight: 900,
              letterSpacing: "-0.02em",
            }}
          >
            {query ? `Search results for "${query}"` : categoryTitle}
          </h1>
          <p className="text-shop-muted text-sm mt-4">
            {filtered.length} products
          </p>
        </div>
      </div>

      {/* Filters + Products */}
      <div className="max-w-[1400px] mx-auto px-6 py-10">
        {/* Toolbar */}
        <div className="flex items-center justify-between mb-10 pb-6 border-b border-shop-line">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setFilterOpen(!filterOpen)}
              className="flex items-center gap-2 text-shop-ink text-xs tracking-widest border border-shop-line px-5 py-3 hover:border-shop-primary transition-colors"
              style={{ fontWeight: 700 }}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              FILTER
              {activeFilterCount > 0 && (
                <span
                  className="shop-badge flex size-4 items-center justify-center rounded-full text-[10px] font-bold"
                >
                  {activeFilterCount}
                </span>
              )}
            </button>
            <div className="hidden md:flex items-center gap-0 border border-shop-line">
              {["All", ...["Men", "Women"].filter((label) => catalogView(products, label.toLowerCase()).length)].map((g) => (
                <button
                  key={g}
                  onClick={() => handleGenderChange(g)}
                  aria-pressed={g === "All" ? !["men", "women"].includes(category) : category === g.toLowerCase()}
                  className="shop-choice px-5 py-3 text-xs font-bold tracking-widest cursor-pointer"
                >
                  {g.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-1">
              <button
                onClick={() => setViewMode("grid")}
                className={`p-2 transition-colors ${viewMode === "grid" ? "text-shop-ink" : "text-shop-muted"}`}
              >
                <Grid3X3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`p-2 transition-colors ${viewMode === "list" ? "text-shop-ink" : "text-shop-muted"}`}
              >
                <LayoutList className="w-4 h-4" />
              </button>
            </div>
            <div className="relative">
              <button
                onClick={() => setSortOpen(!sortOpen)}
                className="flex items-center gap-2 text-shop-ink text-xs tracking-widest border border-shop-line px-5 py-3 hover:border-shop-primary transition-colors min-w-[180px] justify-between"
                style={{ fontWeight: 700 }}
              >
                <span className="text-shop-muted">SORT:</span>{" "}
                {sort.toUpperCase()}
                <ChevronDown
                  className={`w-3 h-3 transition-transform ${sortOpen ? "rotate-180" : ""}`}
                />
              </button>
              {sortOpen && (
                <div
                  className="absolute top-full right-0 mt-1 z-20 min-w-full border border-shop-line"
                  style={{ backgroundColor: "var(--color-shop-raised)" }}
                >
                  {sortOptions.map((opt) => (
                    <button
                      key={opt}
                      onClick={() => {
                        setSort(opt);
                        setSortOpen(false);
                      }}
                      className="w-full text-left px-5 py-3 text-xs tracking-widest hover:bg-shop-page transition-colors"
                      style={{
                        color:
                          sort === opt ? "var(--color-shop-ink)" : "var(--color-shop-muted)",
                        fontWeight: sort === opt ? 700 : 500,
                      }}
                    >
                      {opt.toUpperCase()}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex gap-10">
          {/* Sidebar Filter Panel */}
          <AnimatePresence>
            {filterOpen && (
              <motion.aside
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 260, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="shrink-0 overflow-hidden"
              >
                <div style={{ width: 260 }}>
                  <div className="flex items-center justify-between mb-8">
                    <h3
                      className="text-shop-ink text-xs tracking-widest"
                      style={{ fontWeight: 700 }}
                    >
                      FILTERS
                    </h3>
                    <button
                      onClick={() => setFilterOpen(false)}
                      className="text-shop-muted hover:text-shop-ink"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="mb-8 pb-8 border-b border-shop-line">
                    <h4
                      className="text-shop-muted text-xs tracking-widest uppercase mb-4"
                      style={{ fontWeight: 600 }}
                    >
                      Fit
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {[{ value: "all", label: "All Fits" }, ...fits].map(({ value: fit, label }) => (
                        <button
                          key={fit}
                          onClick={() => setSelectedFit(fit)}
                          aria-pressed={selectedFit === fit}
                          className="shop-choice rounded-md border px-4 py-2 text-xs font-bold tracking-widest"
                        >
                          {label.toUpperCase()}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mb-8 pb-8 border-b border-shop-line">
                    <h4
                      className="text-shop-muted text-xs tracking-widest uppercase mb-4"
                      style={{ fontWeight: 600 }}
                    >
                      Category
                    </h4>
                    {[{ value: "all", label: "All" }, ...categories].map(({ value: cat, label }) => (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className="flex items-center justify-between w-full py-2 text-xs tracking-widest transition-colors"
                        style={{
                          color:
                            selectedCategory === cat
                              ? "var(--color-shop-ink)"
                              : "var(--color-shop-muted)",
                          fontWeight: selectedCategory === cat ? 700 : 500,
                        }}
                      >
                        {label.toUpperCase()}
                        {selectedCategory === cat && (
                          <span
                            className="size-2 rounded-full bg-shop-stitch"
                          />
                        )}
                      </button>
                    ))}
                  </div>

                  <div className="mb-8">
                    <h4
                      className="text-shop-muted text-xs tracking-widest uppercase mb-4"
                      style={{ fontWeight: 600 }}
                    >
                      Price Range
                    </h4>
                    {priceRanges.map((range) => (
                      <label
                        key={range}
                        className="flex items-center gap-3 py-2 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={selectedPrices.includes(range)}
                          onChange={() => {
                            setSelectedPrices((prev) =>
                              prev.includes(range)
                                ? prev.filter((r) => r !== range)
                                : [...prev, range],
                            );
                          }}
                          className="w-4 h-4 border-2 border-shop-line bg-transparent"
                          style={{ accentColor: "var(--color-shop-primary)" }}
                        />
                        <span
                          className="text-xs tracking-widest"
                          style={{
                            color: selectedPrices.includes(range)
                              ? "var(--color-shop-ink)"
                              : "var(--color-shop-muted)",
                            fontWeight: 600,
                          }}
                        >
                          {range}
                        </span>
                      </label>
                    ))}
                  </div>

                  {activeFilterCount > 0 && (
                    <button
                      onClick={() => {
                        handleGenderChange("All");
                        setSelectedFit("all");
                        setSelectedCategory("all");
                        setSelectedPrices([]);
                      }}
                      className="w-full py-3 text-xs tracking-widest border border-shop-line text-shop-muted hover:text-shop-ink hover:border-shop-primary transition-all cursor-pointer"
                      style={{ fontWeight: 700 }}
                    >
                      CLEAR ALL FILTERS
                    </button>
                  )}
                </div>
              </motion.aside>
            )}
          </AnimatePresence>

          {/* Products Grid */}
          <div className="flex-1">
            {filtered.length === 0 ? (
              <div className="text-center py-24">
                <PackageSearch className="mx-auto mb-3 size-8 text-shop-muted" aria-hidden="true" />
                <p className="text-shop-muted text-sm tracking-widest">
                  {loadFailed
                    ? "The catalog couldn't load. Refresh to try again."
                    : query ? "No products match this search." : "No products match your filters."}
                </p>
              </div>
            ) : (
              <div
                className={`grid gap-6 ${viewMode === "grid" ? (filterOpen ? "grid-cols-2 lg:grid-cols-3" : "grid-cols-2 lg:grid-cols-4") : "grid-cols-1"}`}
              >
                {filtered.map((product, i) => (
                  <motion.div
                    key={product._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: i * 0.05 }}
                  >
                    {viewMode === "grid" ? (
                      <ProductCard product={product} />
                    ) : (
                      <div
                        className="flex gap-6 p-6 border border-shop-line hover:border-shop-line transition-colors"
                        style={{ backgroundColor: "var(--color-shop-panel)" }}
                      >
                        <div
                          className="w-32 h-40 overflow-hidden shrink-0"
                          style={{ backgroundColor: "var(--color-shop-page)" }}
                        >
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-500"
                          />
                        </div>
                        <div className="flex-1 flex flex-col justify-between py-1">
                          <div>
                            <p
                              className="text-shop-muted text-xs tracking-widest uppercase mb-1"
                              style={{ fontWeight: 600 }}
                            >
                              {product.fit} FIT
                            </p>
                            <h3
                              className="text-shop-ink text-base mb-2"
                              style={{ fontWeight: 700 }}
                            >
                              {product.name}
                            </h3>
                            <p className="text-shop-muted text-xs leading-relaxed max-w-md">
                              {product.description
                                ? `${product.description.slice(0, 120)}...`
                                : "Premium denim archive piece."}
                            </p>
                          </div>
                          <div className="flex items-center justify-between">
                            <span
                              className="text-shop-ink"
                              style={{ fontWeight: 700 }}
                            >
                              ${product.price}
                            </span>
                            <a
                              href={`/product/${product._id}`}
                              className="text-shop-ink text-xs tracking-widest px-6 py-2 hover:bg-shop-page transition-colors border border-shop-line"
                              style={{ fontWeight: 700 }}
                            >
                              VIEW PRODUCT
                            </a>
                          </div>
                        </div>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
