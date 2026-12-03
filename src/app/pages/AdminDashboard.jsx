import React, { useState, useEffect } from "react";
import FormField from "../components/FormField";
import OrderList from "../components/OrderList";
import { toast } from "sonner";
import {
  fetchProducts,
  addProduct as uploadToDb,
  deleteProduct as deleteFromDb,
} from "../../api/productAp"; // API helpers
import { useCatalog } from "../context/CatalogContext";
import { useUser } from "../context/Usercontext";

export default function AdminDashboard() {
  const [products, setProducts] = useState([]);
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(true);
  const { logout } = useUser();
  const { setProducts: updateCatalog } = useCatalog();
  const [newProduct, setNewProduct] = useState({
    name: "",
    price: "",
    stock: "0",
    image: "",
    fit: "",
    category: "Jeans",
    gender: "",
    sizes: "30, 32, 34, 36",
    description: "Premium denim archive piece.", // Added for database consistency
  });

  // 1. LOAD PRODUCTS FROM DATABASE ON MOUNT
  useEffect(() => {
    const getItems = async () => {
      try {
        const { data } = await fetchProducts();
        setProducts(data);
      } catch (err) {
        toast.error("The catalog could not be loaded.", { id: "catalog-load" });
      } finally {
        setLoading(false);
      }
    };
    getItems();
  }, []);

  // 2. SEND NEW PRODUCT TO MONGODB
const handleSubmit = async (e) => {
  e.preventDefault();
  setFormError("");

  const productToUpload = {
    name: newProduct.name,
    image: newProduct.image,
    description: newProduct.description,
    gender: newProduct.gender,
    category: newProduct.category || "Jeans",
    fit: newProduct.fit,
    price: parseFloat(newProduct.price),
    stock: parseInt(newProduct.stock),
    // Clean up the size array
    sizes: newProduct.sizes
      ? newProduct.sizes.split(",").map((s) => s.trim()).filter(Boolean)
      : [],
  };

  try {
    // Logic for sending to MongoDB
    const { data } = await uploadToDb(productToUpload);
    setProducts((current) => [data, ...current]);
    updateCatalog((current) => [data, ...current]);

    // Reset Form Protocol
    setNewProduct({
      name: "",
      price: "",
      stock: "0",
      image: "",
      fit: "Slim Fit",
      category: "Jeans",
      gender: "",
      sizes: "30, 32, 34, 36",
      description: "Premium denim archive piece.",
    });

    toast.success("Product added to the catalog.");
  } catch (err) {
    console.error("Mongoose Validation Error:", err.response?.data);
    const message = err.response?.data?.message || "The product could not be added.";
    setFormError(message);
    toast.error(message);
  }
};

  // 3. DELETE FROM DATABASE (TERMINATE PROTOCOL)
  const terminateProduct = async (id) => {
    if (window.confirm("CONFIRM TERMINATION OF ITEM?")) {
      try {
        await deleteFromDb(id);
        setProducts((current) => current.filter((item) => item._id !== id));
        updateCatalog((current) => current.filter((item) => item._id !== id));
        toast.success("Product removed from the catalog.");
      } catch (err) {
        toast.error("The product could not be removed.");
      }
    }
  };

  const updateProduct = ({ target: { name, value } }) => {
    setNewProduct((current) => ({ ...current, [name]: value }));
  };

  if (loading)
    return (
      <div className="bg-shop-page text-shop-ink h-screen p-24">
        SYNCING ADMIN CENTER...
      </div>
    );

  return (
    <div className="min-h-screen bg-shop-page text-shop-ink px-4 pb-10 pt-28 sm:px-8 font-['Inter']">
      <div className="flex items-center justify-between mb-8 pr-4">
        <h1 className="text-4xl font-black italic border-b-2 border-shop-primary inline-block">
          ADMIN DASHBOARD
        </h1>
        <button
          onClick={logout}
          className="text-xs font-black tracking-[0.3em] border border-shop-line px-6 py-3 hover:border-shop-primary hover:text-shop-ink transition-all"
        >
          LOGOUT
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
        <div className="bg-shop-panel rounded-lg p-6 border border-shop-line">
          <p className="text-shop-muted text-xs tracking-[0.2em] mb-1">
            REGISTRY TOTAL
          </p>
          <p className="text-2xl font-bold">{products.length} ITEMS</p>
        </div>
      </div>

      <OrderList canManage />

      <section className="bg-shop-panel rounded-lg rounded-lg border border-shop-line p-5 sm:p-8 mb-12">
        <h2 className="text-xs font-black tracking-[0.4em] mb-8 text-shop-muted">
          NEW PRODUCT PROTOCOL
        </h2>
        <form
          onSubmit={handleSubmit}
          onChange={() => setFormError("")}
          className="denim-form grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          {formError && <p role="alert" className="denim-field-error md:col-span-2">{formError}</p>}
          <div className="space-y-5">
            <FormField required name="name" label="Product name" value={newProduct.name} onChange={updateProduct} />
            <FormField required name="image" label="Image URL" value={newProduct.image} onChange={updateProduct} />
            <div className="grid grid-cols-2 gap-4">
              <FormField required type="number" step="any" name="price" label="Price" value={newProduct.price} onChange={updateProduct} />
              <FormField required type="number" name="stock" label="Stock" value={newProduct.stock} onChange={updateProduct} />
            </div>
          </div>
          <div className="space-y-5">
            <FormField name="sizes" label="Sizes" placeholder="30, 32, 34" value={newProduct.sizes} onChange={updateProduct} />
            <div className="grid grid-cols-2 gap-4">
              <FormField as="select" required name="fit" label="Fit" value={newProduct.fit} onChange={updateProduct}>
                <option value="" disabled>Select fit</option>
                <option value="Slim Fit">Slim Fit</option>
                <option value="Oversized">Oversized</option>
                <option value="Straight Leg">Straight Leg</option>
              </FormField>
              <FormField as="select" required name="gender" label="Gender" value={newProduct.gender} onChange={updateProduct}>
                <option value="" disabled>Select gender</option>
                <option value="Men">Men</option>
                <option value="Women">Women</option>
              </FormField>
            </div>
            <FormField name="category" label="Category" placeholder="Jeans, Jackets" value={newProduct.category} onChange={updateProduct} />
          </div>

          {/* THE CENTERED POCKET BUTTON: Below both but between them */}
          <div className="md:col-span-2 flex justify-center -mt-2">
            <button className="w-full md:w-1/3 bg-shop-primary py-4 text-xs font-black tracking-[0.3em] hover:bg-shop-panel hover:text-shop-ink transition-all">
              UPLOAD TO CATALOG
            </button>
          </div>
        </form>
      </section>

      <div className="space-y-2">
        {products.map((p) => (
          <div
            key={p._id}
            className="flex items-center justify-between bg-shop-panel rounded-lg p-4 border border-shop-line group"
          >
            <div className="flex items-center gap-4">
              <img
                src={p.image}
                alt=""
                className="w-12 h-12 object-cover border border-shop-line"
              />
              <div>
                <p className="text-sm font-bold">{p.name}</p>
                <p className="text-xs text-shop-muted uppercase">
                  {p.fit} | {p.sizes?.join(", ")}
                </p>
              </div>
            </div>
            <button
              onClick={() => terminateProduct(p._id)}
              className="text-xs font-bold rounded-md border border-shop-line px-3 py-2 text-shop-ink hover:bg-shop-raised"
            >
              TERMINATE
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
