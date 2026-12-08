import React, { useState, useEffect } from "react";
import { Box, Check, CircleCheck, Inbox, List, Pencil, Plus, Trash2, Truck, X } from "lucide-react";
import FormField from "../components/FormField";
import OrderList from "../components/OrderList";
import { toast } from "sonner";
import {
  fetchProducts,
  addProduct as uploadToDb,
  updateProduct as saveToDb,
  deleteProduct as deleteFromDb,
} from "../../api/productAp"; // API helpers
import { useCatalog } from "../context/CatalogContext";

const rowButton = "inline-flex items-center gap-2 text-xs font-bold rounded-md border border-transparent px-3 py-2 transition-colors disabled:opacity-50";
const splitSizes = (value) => value.split(",").map((size) => size.trim()).filter(Boolean);

export default function AdminDashboard() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState(null);
  const [productAction, setProductAction] = useState(null);
  const [actionPending, setActionPending] = useState(false);
  const [actionError, setActionError] = useState("");
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(true);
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
    sizes: splitSizes(newProduct.sizes),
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

  const openProductAction = (type, product) => {
    const usesWaistSizes = Boolean(product.waistSizes?.length && product.lengths?.length);
    setActionError("");
    setProductAction({
      type,
      product,
      usesWaistSizes,
      fields: {
        name: product.name,
        price: product.price,
        sizes: (usesWaistSizes ? product.waistSizes : product.sizes ?? []).join(", "),
        lengths: (product.lengths ?? []).join(", "),
        fit: product.fit,
        image: product.image,
      },
    });
  };

  const submitProductAction = async (event) => {
    event.preventDefault();
    if (actionPending) return;
    const { product: { _id: id }, type, fields, usesWaistSizes } = productAction;
    setActionError("");
    setActionPending(true);
    try {
      if (type === "delete") {
        await deleteFromDb(id);
        const remove = (current) => current.filter((item) => item._id !== id);
        setProducts(remove);
        updateCatalog(remove);
        toast.success("Product removed from the catalog.");
      } else {
        const { lengths, ...details } = fields;
        const sizes = splitSizes(details.sizes);
        const { data } = await saveToDb(id, {
          ...details,
          price: Number(details.price),
          sizes,
          ...(usesWaistSizes && { waistSizes: sizes, lengths: splitSizes(lengths) }),
        });
        const replace = (current) => current.map((item) => item._id === id ? data : item);
        setProducts(replace);
        updateCatalog(replace);
        toast.success("Product updated.");
      }
      setProductAction(null);
    } catch (error) {
      setActionError(error.response?.data?.message || "The product change could not be saved.");
    } finally {
      setActionPending(false);
    }
  };

  const changeEditField = ({ target: { name, value } }) => {
    setActionError("");
    setProductAction((current) => ({ ...current, fields: { ...current.fields, [name]: value } }));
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

  const stats = [
    [Box, "Registry total", `${products.length} ITEMS`],
    [List, "Total orders", orders?.length],
    [Inbox, "Orders received", orders?.filter(({ status }) => status === "Pending" || status === "Confirmed").length],
    [Truck, "Orders dispatched", orders?.filter(({ status }) => status === "Shipped").length],
    [CircleCheck, "Orders delivered", orders?.filter(({ status }) => status === "Delivered").length],
  ];

  return (
    <div className="min-h-screen bg-shop-page text-shop-ink px-4 pb-10 pt-28 sm:px-8 font-['Inter']">
      <div className="flex items-center justify-between mb-8 pr-4">
        <h1 className="text-4xl font-black italic border-b-2 border-shop-primary inline-block">
          ADMIN DASHBOARD
        </h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 mb-12">
        {stats.map(([Icon, label, value]) => (
          <div key={label} className="bg-shop-panel rounded-lg p-6 border border-shop-line">
            <p className="flex items-center gap-2 text-shop-muted text-xs uppercase tracking-[0.2em] mb-1">
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              {label}
            </p>
            <p className="text-2xl font-bold">{value ?? "—"}</p>
          </div>
        ))}
      </div>

      <OrderList canManage onOrdersChange={setOrders} />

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
            <button className="shop-button inline-flex w-full items-center justify-center gap-2 py-4 text-xs font-black tracking-[0.3em] transition-colors md:w-1/3">
              <Plus className="size-4 shrink-0" aria-hidden="true" />
              ADD PRODUCT
            </button>
          </div>
        </form>
      </section>

      <div className="space-y-2">
        {products.length === 0 && (
          <div className="rounded-lg border border-shop-line bg-shop-panel p-5 text-center text-sm text-shop-muted">
            <Box className="mx-auto mb-3 size-8" aria-hidden="true" />
            <p>No products to display.</p>
          </div>
        )}
        {products.map((p) => (
          <div key={p._id} className="bg-shop-panel rounded-lg p-4 border border-shop-line">
            <div className="flex flex-wrap items-center justify-between gap-4">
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
              <div className="flex gap-2">
                <button type="button" disabled={actionPending} className={`${rowButton} shop-button-outline`} onClick={() => openProductAction("edit", p)}>
                  <Pencil className="size-4 shrink-0" aria-hidden="true" />
                  Edit</button>
                <button type="button" disabled={actionPending} className={`${rowButton} shop-button-danger`} onClick={() => openProductAction("delete", p)}>
                  <Trash2 className="size-4 shrink-0" aria-hidden="true" />
                  Delete</button>
              </div>
            </div>
            {productAction?.product._id === p._id && (
              <form onSubmit={submitProductAction} className="denim-form mt-4 rounded-md border border-shop-line bg-shop-raised p-4">
                {productAction.type === "edit" ? (
                  <>
                    <h3 className="mb-4 text-sm font-bold">Edit {p.name}</h3>
                    <fieldset disabled={actionPending} className="grid gap-4 sm:grid-cols-2">
                      <FormField required name="name" label="Product name" value={productAction.fields.name} onChange={changeEditField} />
                      <FormField required type="number" min="0" step="any" name="price" label="Price" value={productAction.fields.price} onChange={changeEditField} />
                      <FormField required={productAction.usesWaistSizes} name="sizes" label={productAction.usesWaistSizes ? "Waist sizes" : "Sizes"} value={productAction.fields.sizes} onChange={changeEditField} />
                      {productAction.usesWaistSizes && <FormField required name="lengths" label="Lengths" value={productAction.fields.lengths} onChange={changeEditField} />}
                      <FormField required name="fit" label="Fit" value={productAction.fields.fit} onChange={changeEditField} />
                      <FormField required name="image" label="Image URL" value={productAction.fields.image} onChange={changeEditField} />
                    </fieldset>
                  </>
                ) : (
                  <h3 className="text-sm font-bold">Delete {p.name}?</h3>
                )}
                {actionError && <p role="alert" className="denim-field-error mt-3">{actionError}</p>}
                <div className="mt-4 flex gap-2">
                  <button type="submit" disabled={actionPending} className={`${rowButton} ${productAction.type === "delete" ? "shop-button-danger" : "shop-button"}`}>
                    {productAction.type === "delete" ? <Trash2 className="size-4 shrink-0" aria-hidden="true" /> : <Check className="size-4 shrink-0" aria-hidden="true" />}
                    {productAction.type === "delete" ? "Confirm delete" : "Save changes"}
                  </button>
                  <button type="button" disabled={actionPending} className={`${rowButton} shop-button-outline`} onClick={() => setProductAction(null)}>
                    <X className="size-4 shrink-0" aria-hidden="true" />
                    Cancel</button>
                </div>
              </form>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
