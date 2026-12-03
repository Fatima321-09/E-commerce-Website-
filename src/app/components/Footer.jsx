import { Link } from "react-router-dom";

import { useCatalog } from "../context/CatalogContext";
import { catalogOptions, catalogView } from "../data/catalog";

const shopViews = [
  { label: "Women", view: "women" },
  { label: "Men", view: "men" },
  { label: "New Arrivals", view: "new-arrivals" },
  { label: "Sale", view: "sale" },
];

export default function Footer() {
  const { products } = useCatalog();
  const footerGroups = [
    { label: "Shop", links: shopViews.filter(({ view }) => catalogView(products, view).length).map(({ label, view }) => ({ label, to: "/shop/" + view })) },
    { label: "Categories", links: catalogOptions(products, "category").map(({ label, value }) => ({ label, to: "/shop/" + value })) },
    { label: "DENIM HUB", links: [{ label: "About", to: "/about" }, { label: "Contact", to: "/contact" }, { label: "Size Guide", to: "/size-guide" }] },
  ].filter(({ links }) => links.length);
  return (
    <footer className="border-t border-shop-line bg-shop-chrome">
      <div className="mx-auto grid max-w-[1400px] gap-8 px-6 py-12 md:grid-cols-[1fr_2fr] md:gap-12">
        <div>
          <Link to="/" aria-label="Denim Hub home" className="inline-block text-xl font-black uppercase tracking-[0.2em] text-shop-ink">
            DENIM<span aria-hidden="true" className="text-shop-stitch">.</span>HUB
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-shop-muted">
            Premium export-quality denim at factory rates. Find the fit you will reach for again and again.
          </p>
        </div>
        <nav aria-label="Footer navigation" className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3">
          {footerGroups.map(({ label, links }) => (
            <div key={label}>
              <h2 className="mb-4 text-xs font-bold uppercase tracking-widest text-shop-ink">{label}</h2>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className="text-sm text-shop-muted transition-colors hover:text-shop-ink hover:underline">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="border-t border-shop-line">
        <p className="mx-auto max-w-[1400px] px-6 py-6 text-xs tracking-wide text-shop-muted">
          &copy; 2026 DENIM HUB. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
