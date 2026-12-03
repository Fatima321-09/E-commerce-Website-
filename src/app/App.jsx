import { lazy, Suspense } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { CartProvider } from "./context/CartContext";
import { WishlistProvider } from "./context/WishlistContext";
import { CatalogProvider } from "./context/CatalogContext";
import { Toaster } from "sonner";
import { UserProvider, useUser } from "./context/Usercontext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import About from "./pages/About";
import NotFound from "./pages/NotFound";
import Checkout from "./pages/Checkout";
import Login from "./pages/Login";
import Wishlist from "./pages/Wishlist";
import SizeGuide from "./pages/SizeGuide";

const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const CustomerPortal = lazy(() => import("./pages/CustomerPortal"));
const Contact = lazy(() => import("./pages/Contact"));

const ProtectedRoute = ({ children }) => {
  const { isAuth, loading } = useUser();
  const location = useLocation();
  if (loading) return null;
  if (!isAuth)
    return <Navigate to="/login" state={{ from: location }} replace />;
  return children;
};

const RoleRoute = ({ children, requiredRole }) => {
  const { user, isAuth, loading } = useUser();
  const location = useLocation();
  if (loading) return null;
  if (!isAuth)
    return <Navigate to="/login" state={{ from: location }} replace />;
  if (user.role !== requiredRole) return <Navigate to="/" replace />;
  return children;
};

export default function App() {
  return (
    <BrowserRouter>
      <UserProvider>
        <CartProvider>
          <WishlistProvider>
            <CatalogProvider>
              <div className="denim-app min-h-screen bg-shop-page text-shop-ink flex flex-col font-['Inter']">
                <Navbar />
                <main className="flex-grow">
                  <Suspense fallback={<p role="status" className="px-6 pb-12 pt-32 text-shop-muted">Loading page...</p>}>
                    <Routes>
                      <Route path="/" element={<Home />} />
                      <Route path="/shop" element={<Shop />} />
                      <Route path="/shop/:category" element={<Shop />} />
                      <Route path="/product/:id" element={<ProductDetail />} />
                      <Route path="/cart" element={<Cart />} />
                      <Route path="/wishlist" element={<Wishlist />} />
                      <Route path="/about" element={<About />} />
                    <Route path="/size-guide" element={<SizeGuide />} />
                      <Route path="/contact" element={<Contact />} />
                      <Route path="/login" element={<Login />} />
                      <Route path="*" element={<NotFound />} />
                      <Route
                        path="/checkout"
                        element={
                          <ProtectedRoute>
                            <Checkout />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/admin"
                        element={
                          <RoleRoute requiredRole="admin">
                            <AdminDashboard />
                          </RoleRoute>
                        }
                      />
                      <Route
                        path="/customer"
                        element={
                          <RoleRoute requiredRole="customer">
                            <CustomerPortal />
                          </RoleRoute>
                        }
                      />
                    </Routes>
                  </Suspense>
                </main>
                <Footer />
                <Toaster
                  theme="dark"
                  position="bottom-right"
                  closeButton
                  style={{ "--normal-bg": "var(--color-shop-raised)", "--normal-border": "var(--color-shop-line)", "--normal-text": "var(--color-shop-ink)" }}
                />
              </div>
            </CatalogProvider>
          </WishlistProvider>
        </CartProvider>
      </UserProvider>
    </BrowserRouter>
  );
}
