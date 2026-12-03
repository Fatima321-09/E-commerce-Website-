export const slugify = (value = "") => value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const fitSlug = (value) => slugify(value).replace(/-fit$/, "").replace(/^straight-leg$/, "straight");

export const newestFirst = (a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0);

export function catalogView(products, view) {
  if (view === "women" || view === "men") return products.filter((p) => slugify(p.gender) === view);
  if (view === "sale") return products.filter((p) => p.isSale);
  if (view === "new-arrivals") return products.filter((p) => p.isNewArrival).sort(newestFirst);
  if (view?.startsWith("fit-")) return products.filter((p) => fitSlug(p.fit) === view.slice(4));
  if (view && view !== "collections") return products.filter((p) => slugify(p.category) === view);
  return products;
}

export function catalogOptions(products, key, normalize = slugify) {
  const options = new Map();
  for (const product of products) {
    const label = product[key]?.trim();
    if (!label) continue;
    const value = normalize(label);
    if (value && !options.has(value)) {
      options.set(value, label.replace(/^\w/, (first) => first.toUpperCase()));
    }
  }
  return [...options].map(([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label));
}
