export function matchesProductName(product, query) {
  return product.name.toLowerCase().includes(query.trim().toLowerCase());
}
