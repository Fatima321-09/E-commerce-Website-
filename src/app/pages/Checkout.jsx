import { useEffect, useRef, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { toast } from "sonner";
import { placeOrder } from "../../api/orders";
import orderRules from "../../../denim-hub-server/utils/orderRules.js";
import FormField from "../components/FormField";
import { calculateCartTotals, useCart } from "../context/CartContext";
import { useUser } from "../context/Usercontext";

const { paymentMethod } = orderRules;

export default function Checkout() {
  const { cartItems, clearCart, totalItems, totalPrice: subtotal } = useCart();
  const { user } = useUser();
  const location = useLocation();
  const [order, setOrder] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const lastRequest = useRef(null);
  const confirmationHeading = useRef(null);

  useEffect(() => {
    if (order) {
      window.scrollTo({ top: 0, behavior: "instant" });
      confirmationHeading.current?.focus({ preventScroll: true });
    }
  }, [order]);

  if (order) {
    return (
      <section className="mx-auto min-h-[65vh] max-w-xl px-6 pb-16 pt-32 text-center" aria-labelledby="order-confirmed">
        <div className="rounded-xl border border-shop-line bg-shop-panel p-6 sm:p-10">
          <CheckCircle2 className="mx-auto mb-4 size-10 text-shop-stitch" aria-hidden="true" />
          <h1 id="order-confirmed" ref={confirmationHeading} tabIndex={-1} className="text-3xl font-bold">Order placed</h1>
          <p className="mt-4 break-all text-sm text-shop-muted">Order #{order._id}</p>
          <p className="mt-2 font-semibold">Total ${order.total.toFixed(2)} · {order.paymentMethod}</p>
          <Link to="/customer" className="shop-button mt-6 inline-flex rounded-md px-5 py-3 text-sm font-semibold">
            View My Orders
          </Link>
        </div>
      </section>
    );
  }

  if (!cartItems.length) return <Navigate to="/cart" replace />;

  const promoCode = location.state?.promoCode;
  const { shipping, discount, tax, total } = calculateCartTotals(subtotal, promoCode);

  const handlePlaceOrder = async (event) => {
    event.preventDefault();
    if (submitting) return;
    const form = new FormData(event.currentTarget);
    const orderDetails = {
      customerName: form.get("customerName").trim(),
      phone: form.get("phone").trim(),
      shippingAddress: form.get("shippingAddress").trim(),
      city: form.get("city").trim(),
      items: cartItems.map(({ product, size, quantity }) => ({
        productId: product._id || product.id, size, quantity,
      })),
      promoCode,
      expectedTotal: Number(total.toFixed(2)),
    };
    const signature = JSON.stringify(orderDetails);
    if (lastRequest.current?.signature !== signature) {
      const requestId = Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
        byte.toString(16).padStart(2, "0")
      ).join("");
      lastRequest.current = { signature, requestId };
    }

    setSubmitting(true);
    try {
      const { data } = await placeOrder({ ...orderDetails, requestId: lastRequest.current.requestId });
      setOrder(data);
      clearCart();
      toast.success("Your order was placed.");
    } catch (error) {
      toast.error(error.response?.data?.message || "We couldn’t confirm the order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-shop-page px-6 pb-20 pt-28 text-shop-ink">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-2">
        <form onSubmit={handlePlaceOrder} className="denim-form space-y-6">
          <h1 className="text-2xl font-black uppercase tracking-widest">Checkout</h1>
          <fieldset className="grid gap-5" disabled={submitting}>
            <FormField required name="customerName" label="Full name" autoComplete="name" defaultValue={user?.name} maxLength={120} />
            <FormField required name="shippingAddress" label="Shipping address" autoComplete="street-address" maxLength={500} />
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField required name="city" label="City" autoComplete="address-level2" maxLength={120} />
              <FormField required name="phone" label="Phone number" type="tel" autoComplete="tel" maxLength={40} />
            </div>
          </fieldset>

          <div className="rounded-md border border-shop-line bg-shop-panel p-4">
            <p className="text-sm text-shop-muted">Payment method</p>
            <p className="mt-1 font-semibold">{paymentMethod}</p>
          </div>

          <button type="submit" disabled={submitting} className="shop-button w-full rounded-md py-4 text-sm font-bold disabled:cursor-wait disabled:opacity-60">
            {submitting ? "Placing order…" : "Place order"}
          </button>
        </form>

        <section className="h-fit rounded-xl border border-shop-line bg-shop-panel p-6 sm:p-8" aria-labelledby="checkout-summary">
          <h2 id="checkout-summary" className="mb-6 text-xl font-bold">Order summary ({totalItems})</h2>
          <ul className="mb-6 divide-y divide-shop-line">
            {cartItems.map((item) => (
              <li key={`${item.product._id || item.product.id}:${item.size}`} className="flex justify-between gap-4 py-3 text-sm">
                <div>
                  <p>{item.product.name}</p>
                  <p className="mt-1 text-xs text-shop-muted">Size {item.size} · Qty {item.quantity}</p>
                </div>
                <span className="shrink-0 tabular-nums">${(item.product.price * item.quantity).toFixed(2)}</span>
              </li>
            ))}
          </ul>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between text-shop-muted"><dt>Subtotal</dt><dd>${subtotal.toFixed(2)}</dd></div>
            <div className="flex justify-between text-shop-muted"><dt>Shipping</dt><dd>{shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`}</dd></div>
            {discount > 0 && <div className="flex justify-between text-shop-muted"><dt>Discount</dt><dd>−${discount.toFixed(2)}</dd></div>}
            <div className="flex justify-between text-shop-muted"><dt>Tax</dt><dd>${tax.toFixed(2)}</dd></div>
            <div className="flex justify-between border-t border-shop-line pt-4 text-lg font-bold"><dt>Total</dt><dd>${total.toFixed(2)}</dd></div>
          </dl>
        </section>
      </div>
    </div>
  );
}
