import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronDown, Search, Heart, ShoppingBag, User, Menu, X, LogOut } from "lucide-react";
import { useCatalog } from "../context/CatalogContext";
import { catalogOptions, catalogView } from "../data/catalog";
import CatalogSearch from "./CatalogSearch";
import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";
import { useUser } from "../context/Usercontext";

const catalogLinks = [
  { label: "WOMEN", view: "women" },
  { label: "MEN", view: "men" },
  { label: "COLLECTIONS", view: "collections" },
  { label: "SALE", view: "sale" },
];

function CollectionsMenu({ categories, active, mobile = false }) {
  return (
    <details
      className="group/collections relative"
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !event.currentTarget.open) return;
        event.currentTarget.open = false;
        event.currentTarget.querySelector("summary")?.focus();
      }}
    >
      <summary className={`flex cursor-pointer list-none items-center gap-1 rounded-md [&::-webkit-details-marker]:hidden ${
        mobile ? "justify-between px-3 py-2 text-sm hover:bg-shop-raised" : "text-xs font-bold tracking-widest"
      } ${active ? "underline decoration-shop-stitch decoration-2 underline-offset-8" : ""}`}>
        COLLECTIONS <ChevronDown className="size-3 group-open/collections:rotate-180" aria-hidden="true" />
      </summary>
      <ul className={`navbar-flyout rounded-md border border-shop-line bg-shop-raised p-1 text-sm ${
        mobile ? "mx-3" : "absolute left-0 top-full z-10 mt-3 min-w-40 shadow-lg"
      }`}>
        {[{ label: "All collections", value: "collections" }, ...categories].map(({ label, value }) => (
          <li key={value}>
            <Link
              to={"/shop/" + value}
              className="block rounded-md px-3 py-2 hover:bg-shop-page"
              onClick={(event) => { event.currentTarget.closest("details").open = false; }}
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}

export default function Navbar() {
  const { products } = useCatalog();
  const categories = catalogOptions(products, "category");
  const navLinks = [
    ...catalogLinks.filter(({ view }) => catalogView(products, view).length).map(({ label, view }) => ({ label, href: "/shop/" + view })),
    { label: "ABOUT", href: "/about" },
    { label: "CONTACT", href: "/contact" },
  ];
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const searchTrigger = useRef(null);
  const { totalItems } = useCart();
  const { items: wishlist } = useWishlist();
  const { user, isAuth, logout } = useUser(); // Access global auth state and logout function
  const location = useLocation();
  const collectionActive = ["/shop/collections", ...categories.map(({ value }) => "/shop/" + value)]
    .includes(location.pathname);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
  }, [location]);

  const closeSearch = () => {
    setSearchOpen(false);
    searchTrigger.current?.focus();
  };

  // Determine path based on role-based access control (RBAC)
  const getUserPath = () => {
    if (!isAuth) return "/login";
    return user?.role === "admin" ? "/admin" : "/customer";
  };

  const isActive = (href) => {
    const path = location.pathname;
    if (href === "/") return path === "/";
    if (href === "/cart") return path === "/cart";

    // Shop-specific active states
    if (href === "/shop" && (path === "/shop" || path === "/shop/"))
      return true;
    if (href.startsWith("/shop/") && path.startsWith(href)) return true;

    // Highlighting user icon if on portal pages
    const userPath = getUserPath();
    if (href === userPath && path === userPath) return true;

    return path.startsWith(href);
  };

  return (
    <>
      {/* Announcement bar */}
      <div
        className={`fixed top-0 left-0 right-0 z-[60] bg-shop-page text-shop-ink text-center text-xs tracking-widest uppercase transition-all duration-300 overflow-hidden ${
          scrolled ? "h-0 opacity-0" : "h-8 py-2 opacity-100"
        }`}
      >
        Free shipping on orders over $150 <span className="hidden sm:inline">&nbsp;|&nbsp; New arrivals every week</span>
      </div>

      {/* Main Navbar */}
      <header
        className={`denim-navbar fixed left-0 right-0 z-50 bg-shop-chrome text-shop-ink transition-all duration-300 ${
          scrolled ? "top-0" : "top-8"
        }`}
      >
        <div className="max-w-[1400px] mx-auto px-2.5 sm:px-6 flex items-center justify-between gap-2 h-16">
          {/* Logo */}
          <Link to="/" aria-label="Denim Hub home" className="flex items-center">
            <span
              className="text-shop-ink tracking-[0.2em] uppercase select-none"
              style={{ fontSize: "clamp(0.875rem, 4vw, 1.35rem)", fontWeight: 900 }}
            >
              DENIM<span className="text-shop-stitch">.</span>HUB
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-2 lg:gap-4 xl:gap-7">
            {navLinks.map((link) => link.href === "/shop/collections" ? (
              <CollectionsMenu key={location.key + link.href} categories={categories} active={collectionActive} />
            ) : (
              <div
                key={link.label}
                className="relative group"
              >
                <Link
                  to={link.href}
                  className={`flex items-center gap-1 transition-colors tracking-widest text-xs ${
                    isActive(link.href)
                      ? "text-shop-ink underline decoration-shop-stitch decoration-2 underline-offset-8"
                      : "text-shop-ink hover:underline hover:underline-offset-8"
                  }`}
                  style={{ fontWeight: 700 }}
                >
                  {link.label}
                </Link>
              </div>
            ))}
          </nav>

          {/* Icons & Actions */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <button
              ref={searchTrigger}
              type="button"
              aria-label="Search products"
              aria-haspopup="dialog"
              aria-expanded={searchOpen}
              aria-controls={searchOpen ? "catalog-search" : undefined}
              onClick={() => { setMobileOpen(false); setSearchOpen(true); }}
              className="nav-action w-8 sm:w-10"
            >
              <Search className="size-5" aria-hidden="true" />
            </button>

            {/* Smart User Icon Link */}
            <div className="relative group/user">
              <Link
                to={getUserPath()}
                aria-label={isAuth ? "Your account" : "Log in"}
                aria-current={isActive(getUserPath()) ? "page" : undefined}
                className="nav-action"
              >
                <User className="w-5 h-5" />
              </Link>

              {/* Optional: Show Logout on Hover if Auth */}
              {isAuth && (
                <div className="navbar-flyout absolute top-full right-0 hidden group-hover/user:block group-focus-within/user:block bg-shop-raised text-shop-ink border border-shop-line p-2 min-w-[120px] rounded-lg shadow-lg">
                  <button
                    onClick={logout}
                    className="flex items-center gap-2 rounded-md px-2 py-1 text-sm font-semibold w-full text-left hover:bg-shop-page"
                  >
                    <LogOut className="size-4 shrink-0" aria-hidden="true" />
                    Sign out
                  </button>
                </div>
              )}
            </div>

            <Link to="/wishlist" className="nav-action nav-wishlist relative" aria-label={`Wishlist, ${wishlist.length} items`} aria-current={isActive("/wishlist") ? "page" : undefined}>
              <Heart className="size-5" aria-hidden="true" />
              <span className="nav-badge" aria-hidden="true">{wishlist.length}</span>
            </Link>

            {/* Cart Icon */}
            <Link
              to="/cart"
              aria-label={`Cart, ${totalItems} items`}
              aria-current={isActive("/cart") ? "page" : undefined}
              className="nav-action relative"
            >
              <ShoppingBag className="w-5 h-5" />
              {totalItems > 0 && (
                <span
                  className="nav-badge" aria-hidden="true"
                >
                  {totalItems}
                </span>
              )}
            </Link>

            {/* Mobile Toggle */}
            <button
              className="nav-action nav-mobile-toggle"
              type="button"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              onClick={() => { setSearchOpen(false); setMobileOpen(!mobileOpen); }}
            >
              {mobileOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
        {searchOpen && <CatalogSearch onClose={closeSearch} />}
        {mobileOpen && (
          <nav aria-label="Mobile navigation" className="border-t border-shop-line bg-shop-chrome px-4 py-3 md:hidden">
            {navLinks.map((link) => link.href === "/shop/collections" ? (
              <CollectionsMenu key={location.key + link.href} categories={categories} active={collectionActive} mobile />
            ) : (
              <Link key={link.href} to={link.href} className="block rounded-md px-3 py-2 text-sm hover:bg-shop-raised">{link.label}</Link>
            ))}
          </nav>
        )}
      </header>
    </>
  );
}
