import API from "./api";

export const placeOrder = (order) => API.post("/orders", order);
export const fetchMyOrders = (config) => API.get("/orders/myorders", config);
export const fetchOrders = (config) => API.get("/orders", config);
export const updateOrderStatus = (id, status) => API.patch(`/orders/${id}/status`, { status });
