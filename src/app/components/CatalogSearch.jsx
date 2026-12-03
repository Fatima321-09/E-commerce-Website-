import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useCatalog } from "../context/CatalogContext";
import { matchesProductName } from "../data/productSearch";

export default function CatalogSearch({ onClose }) {
  const dialog = useRef(null);
  const input = useRef(null);
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const { products: catalog, loading, loadFailed: failed } = useCatalog();

  useEffect(() => {
    const modal = dialog.current;
    modal.showModal();
    input.current?.focus();
    return () => modal.close();
  }, []);

  const term = query.trim();
  const matches = term && !loading
    ? catalog.filter((product) => matchesProductName(product, term))
    : [];
  const resultsPath = `/shop?q=${encodeURIComponent(term)}`;

  const close = () => {
    dialog.current.close();
    onClose();
  };

  return (
    <dialog
      ref={dialog}
      id="catalog-search"
      aria-labelledby="catalog-search-title"
      className="catalog-search"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
    >
      <div className="flex items-center justify-between gap-4">
        <h2 id="catalog-search-title" className="text-xl font-bold">Search the shop</h2>
        <button type="button" aria-label="Close search" className="search-close" onClick={close}>
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>
      <form
        role="search"
        className="mt-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (!term) return;
          close();
          navigate(resultsPath);
        }}
      >
        <label htmlFor="catalog-search-input" className="sr-only">Search products by name</label>
        <div className="catalog-search-field">
          <Search className="size-5 shrink-0" aria-hidden="true" />
          <input
            ref={input}
            id="catalog-search-input"
            type="search"
            value={query}
            placeholder="Search by product name"
            autoComplete="off"
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <button type="submit" className="sr-only" tabIndex={-1}>Open filtered shop results</button>
      </form>

      <div role="status" className="mt-4 text-sm text-shop-muted">
        {failed ? "Products couldn't load here. Press Enter to search the shop."
          : !term ? "Type a product name to start searching."
          : loading ? "Searching the catalog..."
          : matches.length ? `${matches.length} ${matches.length === 1 ? "result" : "results"}`
          : `No products found for "${term}". Try a different name.`}
      </div>

      {matches.length > 0 && (
        <ul className="mt-2 max-h-[40dvh] divide-y divide-shop-line overflow-y-auto">
          {matches.slice(0, 6).map((product) => {
            const id = product._id ?? product.id;
            return (
              <li key={id}>
                <Link to={`/product/${id}`} className="catalog-search-result flex items-center gap-3 rounded-md px-2 py-3 focus-visible:-outline-offset-2">
                  <img src={product.image} alt="" className="size-11 rounded object-cover" />
                  <span className="min-w-0 flex-1 break-words text-sm font-semibold">{product.name}</span>
                  <span className="shrink-0 text-sm text-shop-muted">${product.price}</span>
                </Link>
              </li>
            );
          })}
          <li>
            <Link to={resultsPath} className="catalog-search-result block rounded-md px-2 py-3 text-sm font-semibold text-shop-ink focus-visible:-outline-offset-2">
              View all results
            </Link>
          </li>
        </ul>
      )}
    </dialog>
  );
}
