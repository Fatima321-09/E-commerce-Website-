import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import { catalogPhotography } from "../../data/catalogPhotography";

export function BrandStory() {
  return (
    <section className="py-24 px-6">
      <div className="max-w-[1400px] mx-auto grid md:grid-cols-2 gap-16 items-center">
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <p
            className="text-shop-muted text-xs tracking-[0.4em] uppercase mb-4"
            style={{ fontWeight: 600 }}
          >
            Our Denim
          </p>
          <h2
            className="text-shop-ink uppercase mb-8"
            style={{
              fontSize: "clamp(2rem, 4vw, 3.5rem)",
              fontWeight: 900,
              letterSpacing: "-0.01em",
              lineHeight: 0.95,
            }}
          >
            DENIM IS
            <br />
            NOT A TREND.
            <br />
            IT'S A LANGUAGE.
          </h2>
          <p className="text-shop-muted text-sm leading-relaxed mb-4">
            DENIM HUB makes it easier to compare denim fits, washes, and prices in one place.
          </p>
          <p className="text-shop-muted text-sm leading-relaxed mb-10">
            From a narrow taper to a roomy wide leg, find the cut that works for the way you dress.
          </p>
          <Link
            to="/about"
            className="inline-flex items-center gap-3 text-shop-ink text-xs tracking-widest border-b border-white pb-1 hover:text-shop-muted transition-colors"
            style={{ fontWeight: 700 }}
          >
            READ OUR STORY <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="relative"
        >
          <div className="aspect-[4/5] overflow-hidden" style={{ backgroundColor: "var(--color-shop-panel)" }}>
            <img
              src={catalogPhotography.brandStory}
              alt="Folded denim showing the weave and stitching"
              className="w-full h-full object-cover"
              style={{ filter: "brightness(0.8) contrast(1.1)" }}
            />
          </div>
          <div
            className="absolute -bottom-6 -left-6 w-32 h-32 flex items-center justify-center flex-col"
            style={{ backgroundColor: "var(--color-shop-primary)", color: "#ffffff" }}
          >
            <p className="text-shop-ink text-3xl" style={{ fontWeight: 900 }}>DH</p>
            <p className="text-shop-muted text-xs tracking-widest">DENIM</p>
            <p className="text-shop-muted text-xs tracking-widest">HUB</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
