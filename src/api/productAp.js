import API from "./api";

export const fetchProducts = () => API.get("/products");
export const addProduct = (productData) => API.post("/products", productData);
export const deleteProduct = (id) => API.delete(`/products/${id}`);
