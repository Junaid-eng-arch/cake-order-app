import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Search,
  RefreshCw,
  MessageCircle,
  CalendarClock,
  Phone,
  Sparkles,
  MapPin,
} from "lucide-react";
import api, { SHOP_NAME, getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import Toast from "../components/Toast";
import { OrderStatusBadge, PaymentStatusBadge } from "../components/StatusBadge";
import {
  buildCustomerReplyWhatsAppUrl,
  formatDateTime,
  formatINR,
  isTodayDate,
} from "../utils/format";

const ORDER_STATUSES = ["Pending", "Confirmed", "Delivered", "Cancelled"];
const PAYMENT_STATUSES = ["Pending", "Advance Paid", "Received"];

export default function AdminOrdersPage() {
  const { isShopAdmin, isSuperAdmin, shopBranch } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [orders, setOrders] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [toast, setToast] = useState(null);

  const [search, setSearch] = useState("");
  const [branchFilter, setBranchFilter] = useState(
    isShopAdmin ? "All" : searchParams.get("branch") || "All"
  );
  const [orderStatusFilter, setOrderStatusFilter] = useState("All");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState("All");
  const [onlyToday, setOnlyToday] = useState(searchParams.get("date") === "today");

  useEffect(() => {
    if (!isSuperAdmin) return;
    api
      .get("/branches")
      .then(({ data }) => setBranches(Array.isArray(data) ? data : []))
      .catch(() => setBranches([]));
  }, [isSuperAdmin]);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (isSuperAdmin && branchFilter !== "All") params.set("branch", branchFilter);
      if (orderStatusFilter !== "All") params.set("orderStatus", orderStatusFilter);
      if (paymentStatusFilter !== "All") params.set("paymentStatus", paymentStatusFilter);
      if (onlyToday) params.set("date", "today");
      if (search.trim()) params.set("search", search.trim());

      const { data } = await api.get(`/orders?${params.toString()}`);
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      setToast({ type: "error", message: getErrorMessage(err, "Failed to load orders.") });
    } finally {
      setLoading(false);
    }
  }, [isSuperAdmin, branchFilter, orderStatusFilter, paymentStatusFilter, onlyToday, search]);

  useEffect(() => {
    const timer = setTimeout(fetchOrders, 180);
    return () => clearTimeout(timer);
  }, [fetchOrders]);

  const syncParams = (nextBranch, nextOnlyToday) => {
    const next = {};
    if (nextBranch && nextBranch !== "All") next.branch = nextBranch;
    if (nextOnlyToday) next.date = "today";
    setSearchParams(next);
  };

  const handleBranchChange = (value) => {
    setBranchFilter(value);
    syncParams(value, onlyToday);
  };

  const toggleToday = () => {
    const next = !onlyToday;
    setOnlyToday(next);
    syncParams(branchFilter, next);
  };

  const handleStatusChange = async (orderId, field, value) => {
    setUpdatingId(orderId);
    try {
      const { data } = await api.patch(`/orders/${orderId}/status`, { [field]: value });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data : o)));
      setToast({
        type: "success",
        message: `${data.orderId} updated to ${value}`,
      });
    } catch (err) {
      setToast({ type: "error", message: getErrorMessage(err, "Status update failed.") });
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-cocoa">Orders</h1>
            {isShopAdmin && shopBranch?.name && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-berry-soft border border-berry/25 text-berry-dark text-xs font-semibold">
                <MapPin className="w-3 h-3" />
                {shopBranch.name}
              </span>
            )}
          </div>
          <p className="text-sm text-cocoa-muted mt-0.5">
            {orders.length} order{orders.length === 1 ? "" : "s"} shown • newest first
          </p>
        </div>

        <button
          type="button"
          onClick={fetchOrders}
          className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-biscuit text-xs font-semibold text-cocoa hover:border-cocoa/30 shadow-sm transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-biscuit p-3.5 sm:p-4 shadow-card space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-cocoa-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Order ID (CK-1001), customer, phone, or cake..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-cream border border-biscuit text-sm focus:outline-none focus:ring-2 focus:ring-berry/25 focus:border-berry"
            />
          </div>

          {isSuperAdmin && (
            <select
              value={branchFilter}
              onChange={(e) => handleBranchChange(e.target.value)}
              className="px-3.5 py-2 rounded-xl bg-cream border border-biscuit text-sm font-medium focus:outline-none focus:ring-2 focus:ring-berry/25"
              aria-label="Filter by branch"
            >
              <option value="All">All Branches</option>
              {branches.map((b) => (
                <option key={b._id} value={b.slug}>
                  {b.name} ({b.slug})
                </option>
              ))}
            </select>
          )}

          <select
            value={orderStatusFilter}
            onChange={(e) => setOrderStatusFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-cream border border-biscuit text-sm font-medium focus:outline-none focus:ring-2 focus:ring-berry/25"
          >
            <option value="All">All Order Status</option>
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={paymentStatusFilter}
            onChange={(e) => setPaymentStatusFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-cream border border-biscuit text-sm font-medium focus:outline-none focus:ring-2 focus:ring-berry/25"
          >
            <option value="All">All Payment Status</option>
            {PAYMENT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={toggleToday}
            className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border transition shrink-0 ${
              onlyToday
                ? "bg-berry text-white border-berry shadow-sm"
                : "bg-cream text-cocoa border-biscuit hover:border-berry/40"
            }`}
          >
            <CalendarClock className="w-4 h-4" />
            Today&apos;s Deliveries
          </button>
        </div>
      </div>

      {/* Orders List (Cards on mobile & clean detailed cards/rows on desktop) */}
      {loading && orders.length === 0 ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-32 bg-white rounded-2xl border border-biscuit animate-pulse"
            />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-biscuit p-12 text-center shadow-card">
          <p className="font-display text-xl font-bold text-cocoa">No matching orders</p>
          <p className="text-sm text-cocoa-muted mt-1">
            Adjust your filters or wait for new customer orders via your QR menu.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const isUpdating = updatingId === order._id;
            const dueToday = isTodayDate(order.deliveryDate);

            return (
              <article
                key={order._id}
                className="bg-white rounded-2xl border border-biscuit shadow-card p-4 sm:p-5 transition hover:border-berry/30"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  {/* Left: Order Info */}
                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-full bg-cream border border-biscuit text-cocoa">
                        {order.orderId}
                      </span>
                      <OrderStatusBadge status={order.orderStatus} />
                      <PaymentStatusBadge status={order.paymentStatus} />
                      {(order.branch?.name || order.branchName || order.branchSlug) && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blush text-cocoa border border-biscuit">
                          <MapPin className="w-3 h-3 text-berry" />
                          {order.branch?.name || order.branchName || order.branchSlug}
                        </span>
                      )}
                      {dueToday && order.orderStatus !== "Cancelled" && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-berry-soft text-berry-dark">
                          <CalendarClock className="w-3 h-3" />
                          Due Today
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="font-display text-lg font-bold text-cocoa leading-snug">
                        {order.cakeName}
                        <span className="font-sans text-sm font-semibold text-cocoa-light ml-2">
                          {order.unit} × {order.quantity}
                        </span>
                      </h3>
                      <p className="text-xs text-cocoa-light mt-0.5">
                        Flavour: <strong className="text-cocoa">{order.flavour}</strong>
                        {" • "}
                        Delivery:{" "}
                        <strong className="text-cocoa">
                          {formatDateTime(order.deliveryDate)}
                        </strong>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-cocoa-muted">
                      <span className="font-semibold text-cocoa">{order.customerName}</span>
                      <a
                        href={`tel:${order.phone}`}
                        className="inline-flex items-center gap-1 hover:text-berry"
                      >
                        <Phone className="w-3 h-3" />
                        {order.phone}
                      </a>
                    </div>

                    {(order.cakeMessage || order.notes) && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {order.cakeMessage && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-berry-soft/60 text-cocoa text-xs">
                            <Sparkles className="w-3 h-3 text-berry shrink-0" />
                            &ldquo;{order.cakeMessage}&rdquo;
                          </span>
                        )}
                        {order.notes && (
                          <span className="inline-block px-2.5 py-1 rounded-lg bg-cream text-cocoa-light text-xs">
                            Note: {order.notes}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Right: Price, Controls, WhatsApp */}
                  <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-between gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-biscuit shrink-0">
                    <div className="flex items-center justify-between lg:justify-end gap-3">
                      <span className="text-xl font-bold text-cocoa">
                        {formatINR(order.totalPrice)}
                      </span>
                      <a
                        href={buildCustomerReplyWhatsAppUrl(order, SHOP_NAME)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#25D366]/10 hover:bg-[#25D366]/20 text-[#199e4b] text-xs font-bold transition"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        WhatsApp
                      </a>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-cocoa-muted mb-1">
                          Order Status
                        </label>
                        <select
                          disabled={isUpdating}
                          value={order.orderStatus}
                          onChange={(e) =>
                            handleStatusChange(order._id, "orderStatus", e.target.value)
                          }
                          className="w-full px-2.5 py-1.5 rounded-xl bg-cream border border-biscuit text-xs font-semibold text-cocoa focus:outline-none focus:ring-2 focus:ring-berry/25 disabled:opacity-60"
                        >
                          {ORDER_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-cocoa-muted mb-1">
                          Payment
                        </label>
                        <select
                          disabled={isUpdating}
                          value={order.paymentStatus}
                          onChange={(e) =>
                            handleStatusChange(order._id, "paymentStatus", e.target.value)
                          }
                          className="w-full px-2.5 py-1.5 rounded-xl bg-cream border border-biscuit text-xs font-semibold text-cocoa focus:outline-none focus:ring-2 focus:ring-berry/25 disabled:opacity-60"
                        >
                          {PAYMENT_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
