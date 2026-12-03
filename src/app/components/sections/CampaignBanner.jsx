import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import { catalogPhotography } from "../../data/catalogPhotography";
import { useCatalog } from "../../context/CatalogContext";

export function CampaignBanner() {
  const { products } = useCatalog();
  if (!products.length) return null;
  return (
    <section className="relative overflow-hidden mb-1 border-y border-shop-line bg-shop-panel" style={{ minHeight: "70vh" }}>
      <img
        src={catalogPhotography.campaign}
        alt="Stacked jeans in different indigo washes"
        className="absolute inset-0 h-full w-full object-cover sm:left-auto sm:w-2/3"
      />
      <div
        className="absolute inset-0"
        style={{
          background: "linear-gradient(to right, var(--color-shop-page) 18%, color-mix(in srgb, var(--color-shop-page) 80%, transparent) 68%, color-mix(in srgb, var(--color-shop-page) 16%, transparent) 100%)",
        }}
      />
      <div className="relative z-10 max-w-[1400px] mx-auto px-6 py-28 flex flex-col justify-center">
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="w-full max-w-2xl rounded-xl border border-shop-line bg-shop-panel p-6 sm:p-10"
        >
          <p
            className="mb-4 border-l-2 border-shop-stitch pl-3 text-xs tracking-[0.3em] uppercase"
            style={{ color: "var(--color-shop-ink)", fontWeight: 700 }}
          >
            Denim looks
          </p>
          <h2
            className="text-shop-ink uppercase mb-6 max-w-2xl"
            style={{
              fontSize: "clamp(2.5rem, 6vw, 5rem)",
              fontWeight: 900,
              letterSpacing: "-0.02em",
              lineHeight: 0.92,
            }}
          >
            HUB ESSENTIALS
            <br />
            COLLECTION
          </h2>
          <p className="text-shop-muted text-sm max-w-md mb-10 leading-relaxed">
            A closer look at the fits and washes in our denim catalog.
          </p>
          <Link
            to="/shop/collections"
            className="inline-flex items-center gap-3 text-shop-ink px-10 py-4 text-xs tracking-widest shop-button rounded-md transition-colors"
            style={{ fontWeight: 700 }}
          >
            EXPLORE COLLECTION <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
