import { createContext, useContext, useEffect, useState } from "react";
import { fetchProducts } from "../../api/productAp";

const CatalogContext = createContext(null);

export function CatalogProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    let active = true;
    fetchProducts()
      .then(({ data }) => {
        if (active) setProducts(data);
      })
      .catch(() => {
        if (active) setLoadFailed(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const publicProducts = products.filter((product) => {
    try {
      return new URL(product.image).protocol === "https:";
    } catch {
      return false;
    }
  });

  return (
    <CatalogContext.Provider value={{ products: publicProducts, setProducts, loading, loadFailed }}>
      {children}
    </CatalogContext.Provider>
  );
}

export const useCatalog = () => useContext(CatalogContext);
