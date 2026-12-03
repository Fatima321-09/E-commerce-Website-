import { useRef, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronDown } from "lucide-react";
import { motion } from "motion/react";
import { catalogPhotography } from "../../data/catalogPhotography";
import { catalogOptions } from "../../data/catalog";
import { useCatalog } from "../../context/CatalogContext";

export function HeroSection() {
  const [scrollY, setScrollY] = useState(0);
  const heroRef = useRef(null);
  const { products, loading } = useCatalog();
  const stats = [
    { value: products.length, label: "Catalog Styles" },
    { value: catalogOptions(products, "fit").length, label: "Denim Fits" },
    { value: products.filter((item) => item.isNewArrival).length, label: "New Arrivals" },
  ];

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section
      ref={heroRef}
      className="relative flex items-center justify-center overflow-hidden"
      style={{ minHeight: "100vh" }}
    >
      {/* Background photography */}
      <div className="absolute inset-0 overflow-hidden">
        <img
          src={catalogPhotography.hero}
          alt=""
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ transform: `translateY(${scrollY * 0.3}px) scale(1.1)` }}
        />
      </div>

      {/* Gradient overlays */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to right, rgba(10,10,10,0.88) 0%, rgba(10,10,10,0.45) 55%, rgba(10,10,10,0.2) 100%)",
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to top, rgba(10,10,10,1) 0%, transparent 40%)",
        }}
      />

      {/* Hero Content */}
      <div className="relative z-10 max-w-[1400px] mx-auto px-6 w-full pt-28 pb-36">
        <div className="max-w-3xl">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-white/70 text-xs tracking-[0.4em] uppercase mb-6"
            style={{ fontWeight: 600 }}
          >
            DENIM HUB Collection
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="text-white mb-6 uppercase leading-none"
            style={{
              fontSize: "clamp(3.5rem, 9vw, 8rem)",
              fontWeight: 900,
              letterSpacing: "-0.02em",
              lineHeight: 0.9,
            }}
          >
            BEST
            <br />
            <span style={{ color: "#a8ceff" }}>DEALS.</span>
            <br />
            REAL
            <br />
            FITS.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="text-white/60 text-sm max-w-sm mb-10 leading-relaxed"
          >
            Find your next everyday pair. Browse denim by fit, wash, and size.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="flex flex-wrap gap-4"
          >
            <Link
              to="/shop"
              className="inline-flex items-center gap-3 text-white px-10 py-4 text-xs tracking-widest transition-all hover:gap-5"
              style={{ backgroundColor: "#315e97", fontWeight: 700 }}
            >
              SHOP NOW
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/about"
              className="inline-flex items-center gap-3 text-white px-10 py-4 text-xs tracking-widest border border-white/30 hover:border-white transition-all"
              style={{ fontWeight: 700 }}
            >
              OUR STORY
            </Link>
          </motion.div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-10">
        <span className="text-white/70 text-xs tracking-widest uppercase">
          Scroll
        </span>
        <ChevronDown className="w-4 h-4 text-white/70 animate-bounce" />
      </div>

      {/* Stats strip */}
      <div
        className="absolute bottom-0 left-0 right-0 z-10 border-t border-white/10"
        style={{
          backgroundColor: "rgba(10,10,10,0.7)",
          backdropFilter: "blur(10px)",
        }}
      >
        <div className="max-w-[1400px] mx-auto px-6 py-5 grid grid-cols-3 divide-x divide-white/10">
          {stats.map((stat) => (
            <div key={stat.label} className="text-center px-4">
              <p
                className="text-white"
                style={{
                  fontSize: "1.2rem",
                  fontWeight: 900,
                  letterSpacing: "0.05em",
                }}
              >
                {loading ? "..." : stat.value}
              </p>
              <p className="text-white/70 text-xs tracking-widest uppercase mt-1">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
