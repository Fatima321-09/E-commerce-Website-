import { useEffect, useState } from "react";
import { Package } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { fetchMyOrders, fetchOrders, updateOrderStatus } from "../../api/orders";
import orderRules from "../../../denim-hub-server/utils/orderRules.js";

const { orderStatuses } = orderRules;
const orderDate = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });

export default function OrderList({ canManage = false, onOrdersChange }) {
  const [orders, setOrders] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pendingIds, setPendingIds] = useState([]);
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    onOrdersChange?.(orders);
  }, [onOrdersChange, orders]);

  useEffect(() => {
    const controller = new AbortController();
    const fetchList = canManage ? fetchOrders : fetchMyOrders;
    setLoading(true);
    setError("");
    fetchList({ signal: controller.signal })
      .then(({ data }) => { if (!controller.signal.aborted) setOrders(data); })
      .catch((failure) => {
        if (!controller.signal.aborted) {
          setError(failure.response?.data?.message || "Orders could not be loaded.");
        }
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [canManage, loadAttempt]);

  const changeStatus = async (id, status) => {
    setPendingIds((current) => [...current, id]);
    try {
      const { data } = await updateOrderStatus(id, status);
      setOrders((current) => current.map((order) => order._id === id ? data : order));
      toast.success(`Order marked ${data.status.toLowerCase()}.`);
    } catch (failure) {
      toast.error(failure.response?.data?.message || "Order status could not be updated.");
    } finally {
      setPendingIds((current) => current.filter((pendingId) => pendingId !== id));
    }
  };

  return (
    <section className="mb-10" aria-label={canManage ? "Orders" : "My Orders"}>
      <h2 className="mb-4 text-xl font-bold">{canManage ? "Orders" : "My Orders"}</h2>
      {loading ? (
        <p role="status" className="text-sm text-shop-muted">Loading orders…</p>
      ) : error ? (
        <div className="rounded-lg border border-shop-line bg-shop-panel p-5">
          <p role="alert" className="text-sm">{error}</p>
          <button type="button" onClick={() => setLoadAttempt((count) => count + 1)} className="mt-3 text-sm font-semibold underline">
            Try again
          </button>
        </div>
      ) : !orders?.length ? (
        <div className="rounded-lg border border-shop-line bg-shop-panel p-5 text-center text-sm text-shop-muted">
          <Package className="mx-auto mb-3 size-8" aria-hidden="true" />
          <p>No orders yet.</p>
          {!canManage && (
            <Link to="/shop" className="shop-button mt-4 inline-flex rounded-md px-5 py-3 font-semibold">
              Browse the shop
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article key={order._id} className="space-y-4 rounded-lg border border-shop-line bg-shop-panel p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h3 className="break-all text-sm font-semibold">Order #{order._id}</h3>
                  <time className="mt-1 block text-xs text-shop-muted" dateTime={order.createdAt}>
                    {orderDate.format(new Date(order.createdAt))}
                  </time>
                </div>
                {canManage ? (
                  <label className="denim-form block text-sm">
                    <span className="mb-1 block text-shop-muted">Status</span>
                    <select
                      aria-label={`Status for order ${order._id}`}
                      className="order-status"
                      data-status={order.status}
                      value={order.status}
                      disabled={pendingIds.includes(order._id)}
                      onChange={(event) => changeStatus(order._id, event.target.value)}
                    >
                      {orderStatuses.map((status) => <option key={status}>{status}</option>)}
                    </select>
                  </label>
                ) : (
                  <span className="order-status px-3 py-1 text-xs font-semibold" data-status={order.status}>{order.status}</span>
                )}
              </div>
              {canManage && (
                <div className="text-sm text-shop-muted">
                  <p className="font-semibold text-shop-ink">{order.customerName}</p>
                  <p>{order.phone}</p>
                  <p>{order.shippingAddress}, {order.city}</p>
                </div>
              )}
              <ul className="divide-y divide-shop-line border-y border-shop-line">
                {order.items.map((item, index) => (
                  <li key={index} className="flex justify-between gap-4 py-3 text-sm">
                    <div>
                      <p>{item.name}</p>
                      <p className="mt-1 text-xs text-shop-muted">Size {item.size} · Qty {item.quantity}</p>
                    </div>
                    <span className="shrink-0 tabular-nums">${(item.price * item.quantity).toFixed(2)}</span>
                  </li>
                ))}
              </ul>
              <div className="flex justify-between gap-3 text-sm">
                <span className="text-shop-muted">{order.paymentMethod}</span>
                <strong>Total ${order.total.toFixed(2)}</strong>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
