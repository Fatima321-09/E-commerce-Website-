import React, { useState } from "react";
import { toast } from "sonner";
import OrderList from "../components/OrderList";
import { useUser } from "../context/Usercontext";

export default function CustomerPortal() {
  const { user, logout } = useUser();

  const [activeTab, setActiveTab] = useState("orders");
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState({
    address: "",
    phone: "",
  });

  const handleSave = () => {
    try {
      localStorage.setItem("denim-hub-profile", JSON.stringify(profile));
      setIsEditing(false);
      toast.success("Shipping details saved on this device.");
    } catch {
      toast.error("Shipping details could not be saved on this device.");
    }
  };

  return (
    <div className="min-h-screen bg-shop-page text-shop-ink px-4 pb-10 pt-28 sm:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Header with logout */}
        <header className="mb-12 flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tighter italic">
              WELCOME BACK, {user?.name?.toUpperCase() || "CUSTOMER"}
            </h1>
            <p className="text-shop-muted italic text-sm mt-1">
              Member since 2026
            </p>
            <p className="text-shop-muted text-xs tracking-widest mt-1">
              {user?.email}
            </p>
          </div>
          <button
            onClick={logout}
            className="text-xs font-black tracking-[0.3em] border border-shop-line px-6 py-3 hover:border-shop-primary hover:text-shop-ink transition-all mt-2"
          >
            LOGOUT 
          </button>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Navigation */}
          <aside className="lg:col-span-1 space-y-2">
            <button
              onClick={() => setActiveTab("orders")}
              className={`w-full text-left p-3 text-xs font-black tracking-widest transition-all ${
                activeTab === "orders"
                  ? "bg-shop-primary text-shop-on-primary"
                  : "border border-shop-line hover:border-shop-line"
              }`}
            >
              MY ORDERS
            </button>
            <button
              onClick={() => setActiveTab("shipping")}
              className={`w-full text-left p-3 text-xs font-black tracking-widest transition-all ${
                activeTab === "shipping"
                  ? "bg-shop-primary text-shop-on-primary"
                  : "border border-shop-line hover:border-shop-line"
              }`}
            >
              SHIPPING REGISTRY
            </button>
            <button
              onClick={() => setActiveTab("account")}
              className={`w-full text-left p-3 text-xs font-black tracking-widest transition-all ${
                activeTab === "account"
                  ? "bg-shop-primary text-shop-on-primary"
                  : "border border-shop-line hover:border-shop-line"
              }`}
            >
              ACCOUNT DETAILS
            </button>
          </aside>

          {/* Main Content Area */}
          <main className="lg:col-span-3">
            {activeTab === "orders" && <OrderList />}

            {activeTab === "shipping" && (
              <section>
                <h2 className="text-xs font-bold mb-6 uppercase tracking-[0.3em] text-shop-muted">
                  Shipping Registry
                </h2>
                <div className="denim-form rounded-lg border border-shop-line p-5 sm:p-8 bg-shop-panel space-y-5">
                  <div>
                    <label htmlFor={isEditing ? "profile-address" : undefined}>
                      Default address
                    </label>
                    {isEditing ? (
                      <textarea
                        id="profile-address"
                        autoComplete="street-address"
                        value={profile.address}
                        onChange={(e) =>
                          setProfile({ ...profile, address: e.target.value })
                        }
                        rows="3"
                        placeholder="Enter your address..."
                      />
                    ) : (
                      <p className="text-sm leading-relaxed text-shop-muted">
                        {profile.address || "No address saved yet."}
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor={isEditing ? "profile-phone" : undefined}>
                      Phone number
                    </label>
                    {isEditing ? (
                      <input
                        id="profile-phone"
                        type="tel"
                        autoComplete="tel"
                        value={profile.phone}
                        onChange={(e) =>
                          setProfile({ ...profile, phone: e.target.value })
                        }
                        placeholder="+92 300 0000000"
                      />
                    ) : (
                      <p className="text-sm text-shop-muted">
                        {profile.phone || "No phone saved yet."}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-4">
                    <button
                      onClick={() =>
                        isEditing ? handleSave() : setIsEditing(true)
                      }
                      className="shop-button rounded-md px-6 py-2 text-xs font-black tracking-widest transition-colors"
                    >
                      {isEditing ? "SAVE REGISTRY" : "EDIT ADDRESS"}
                    </button>
                    {isEditing && (
                      <button
                        onClick={() => setIsEditing(false)}
                        className="text-xs font-black tracking-widest px-6 py-2 border border-shop-line"
                      >
                        CANCEL
                      </button>
                    )}
                  </div>
                </div>
              </section>
            )}

            {activeTab === "account" && (
              <section>
                <h2 className="text-xs font-bold mb-6 uppercase tracking-[0.3em] text-shop-muted">
                  Account Details
                </h2>
                <div className="rounded-lg border border-shop-line p-5 sm:p-8 bg-shop-panel space-y-6">
                  <div>
                    <label className="block text-xs text-shop-muted mb-2 tracking-widest">
                      FULL NAME
                    </label>
                    <p className="text-sm font-bold">{user?.name}</p>
                  </div>
                  <div>
                    <label className="block text-xs text-shop-muted mb-2 tracking-widest">
                      EMAIL ADDRESS
                    </label>
                    <p className="text-sm font-bold">{user?.email}</p>
                  </div>
                  <div>
                    <label className="block text-xs text-shop-muted mb-2 tracking-widest">
                      ACCOUNT TYPE
                    </label>
                    <p className="text-sm font-bold">
                      {user?.role?.toUpperCase()}
                    </p>
                  </div>
                  <div className="pt-4 border-t border-shop-line">
                    <button
                      onClick={logout}
                      className="text-xs font-black tracking-[0.3em] border border-shop-line px-6 py-3 hover:border-shop-primary hover:text-shop-ink transition-all"
                    >
                      LOGOUT
                    </button>
                  </div>
                </div>
              </section>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
