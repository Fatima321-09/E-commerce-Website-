import { Link } from "react-router-dom";
import { useCatalog } from "../../context/CatalogContext";
import { catalogView, newestFirst } from "../../data/catalog";
import { landingDenim } from "../../data/catalogPhotography";

export function InstagramGrid() {
  const { products } = useCatalog();
  const photographedJeans = landingDenim(products);
  const women = catalogView(photographedJeans, "women").sort(newestFirst);
  const men = catalogView(photographedJeans, "men").sort(newestFirst);
  const items = [...women.slice(0, 2), ...men, ...women.slice(2)].slice(0, 4);
  if (!items.length) return null;

  return (
    <section className="py-16 px-6" style={{ backgroundColor: "var(--color-shop-page)" }}>
      <div className="max-w-[1400px] mx-auto">
        <div className="text-center mb-12">
          <p
            className="text-shop-muted text-xs tracking-[0.4em] uppercase mb-3"
            style={{ fontWeight: 600 }}
          >
            DENIM HUB
          </p>
          <h2
            className="text-shop-ink uppercase"
            style={{
              fontSize: "clamp(1.5rem, 3vw, 2.5rem)",
              fontWeight: 900,
              letterSpacing: "-0.01em",
            }}
          >
            WEAR IT YOUR WAY
          </h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-1">
          {items.map((product) => (
            <Link key={product._id} to={"/product/" + product._id} className="group relative aspect-square overflow-hidden">
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover transition-all duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all duration-300 flex items-center justify-center">
                <span
                  className="rounded-sm bg-shop-panel px-3 py-2 text-shop-ink opacity-0 group-hover:opacity-100 transition-opacity tracking-widest text-xs"
                  style={{ fontWeight: 700 }}
                >
                  VIEW PRODUCT
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
