import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ShoppingBag,
  Clock,
  CheckCircle2,
  XCircle,
  IndianRupee,
  RefreshCw,
  ArrowRight,
  CalendarClock,
  MessageCircle,
  CakeSlice,
  QrCode,
  Store,
  MapPin,
} from "lucide-react";
import api, { SHOP_NAME, getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { OrderStatusBadge, PaymentStatusBadge } from "../components/StatusBadge";
import { buildCustomerReplyWhatsAppUrl, formatINR, formatShortDate } from "../utils/format";

const RANGES = [
  { key: "today", label: "Today" },
  { key: "week", label: "This Week" },
  { key: "all", label: "All Time" },
];

export default function AdminDashboardPage() {
  const { isSuperAdmin, isShopAdmin, shopBranch } = useAuth();
  const [stats, setStats] = useState(null);
  const [branches, setBranches] = useState([]);
  const [branchFilter, setBranchFilter] = useState("All");
  const [range, setRange] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isSuperAdmin) return;
    api
      .get("/branches")
      .then(({ data }) => setBranches(Array.isArray(data) ? data : []))
      .catch(() => setBranches([]));
  }, [isSuperAdmin]);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ range });
      if (isSuperAdmin && branchFilter !== "All") params.set("branch", branchFilter);
      const { data } = await api.get(`/dashboard/stats?${params.toString()}`);
      setStats(data);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load dashboard statistics."));
    } finally {
      setLoading(false);
    }
  }, [isSuperAdmin, range, branchFilter]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const displayedTotalOrders = stats?.breakdown?.[range] ?? stats?.totalOrders ?? 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-cocoa">
              {isShopAdmin && shopBranch?.name
                ? `${shopBranch.name} Overview`
                : "Dashboard Overview"}
            </h1>
            {isShopAdmin && shopBranch?.name && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-berry-soft border border-berry/25 text-berry-dark text-xs font-semibold">
                <MapPin className="w-3 h-3" />
                {shopBranch.slug}
              </span>
            )}
          </div>
          <p className="text-sm text-cocoa-muted mt-0.5">
            {isShopAdmin
              ? "Orders, today's deliveries, and received revenue for your shop."
              : "Track orders, today's deliveries, and received revenue at a glance."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isSuperAdmin && (
            <select
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              className="px-3.5 py-2 rounded-full bg-white border border-biscuit text-xs font-semibold text-cocoa shadow-sm focus:outline-none focus:ring-2 focus:ring-berry/25"
              aria-label="Filter dashboard by branch"
            >
              <option value="All">All Branches</option>
              {branches.map((b) => (
                <option key={b._id} value={b.slug}>
                  {b.name} ({b.slug})
                </option>
              ))}
            </select>
          )}

          <div className="inline-flex p-1 rounded-full bg-white border border-biscuit shadow-sm">
            {RANGES.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setRange(item.key)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                  range === item.key
                    ? "bg-cocoa text-cream"
                    : "text-cocoa-light hover:text-cocoa"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={fetchStats}
            className="p-2.5 rounded-full bg-white border border-biscuit text-cocoa-light hover:text-cocoa hover:border-cocoa/30 transition shadow-sm"
            aria-label="Refresh stats"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-sm">
          {error}
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        <div className="col-span-2 sm:col-span-1 bg-white rounded-2xl p-4 sm:p-5 border border-biscuit shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-cocoa-muted">
              Total Orders
            </span>
            <div className="w-8 h-8 rounded-xl bg-blush text-cocoa flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-bold text-cocoa mt-3">{displayedTotalOrders}</p>
          <p className="text-xs text-cocoa-muted mt-1 capitalize">
            {range === "all" ? "All time" : range === "week" ? "This week" : "Placed today"}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-biscuit shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-cocoa-muted">
              Pending
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-bold text-cocoa mt-3">{stats?.pendingOrders ?? 0}</p>
          <p className="text-xs text-cocoa-muted mt-1">
            {stats?.confirmedOrders ?? 0} confirmed
          </p>
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-biscuit shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-cocoa-muted">
              Delivered
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-bold text-cocoa mt-3">{stats?.deliveredOrders ?? 0}</p>
          <p className="text-xs text-cocoa-muted mt-1">Completed orders</p>
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-biscuit shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-cocoa-muted">
              Cancelled
            </span>
            <div className="w-8 h-8 rounded-xl bg-stone-100 text-stone-600 flex items-center justify-center">
              <XCircle className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-bold text-cocoa mt-3">{stats?.cancelledOrders ?? 0}</p>
          <p className="text-xs text-cocoa-muted mt-1">All time</p>
        </div>

        <div className="col-span-2 lg:col-span-1 bg-cocoa text-cream rounded-2xl p-4 sm:p-5 shadow-soft">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-cream/70">
              Revenue
            </span>
            <div className="w-8 h-8 rounded-xl bg-white/10 text-emerald-300 flex items-center justify-center">
              <IndianRupee className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-bold mt-3">
            {formatINR(stats?.totalRevenue ?? 0)}
          </p>
          <p className="text-xs text-cream/75 mt-1">
            {stats?.paymentReceivedCount ?? 0} payments received
          </p>
        </div>
      </div>

      {/* Quick Actions Banner */}
      <div
        className={`grid grid-cols-1 sm:grid-cols-2 ${
          isSuperAdmin ? "lg:grid-cols-4" : "lg:grid-cols-2"
        } gap-3`}
      >
        {isSuperAdmin && (
          <Link
            to="/admin/menu"
            className="flex items-center justify-between p-4 rounded-2xl bg-white border border-biscuit hover:border-berry/40 shadow-card transition group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-berry-soft text-berry flex items-center justify-center">
                <CakeSlice className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-cocoa">Manage Menu</p>
                <p className="text-xs text-cocoa-muted">
                  {stats?.inStockCakes ?? 0} of {stats?.totalCakes ?? 0} in stock
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-cocoa-muted group-hover:translate-x-0.5 transition" />
          </Link>
        )}

        {isSuperAdmin && (
          <Link
            to="/admin/branches"
            className="flex items-center justify-between p-4 rounded-2xl bg-white border border-biscuit hover:border-berry/40 shadow-card transition group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blush text-cocoa flex items-center justify-center">
                <Store className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-cocoa">Branches</p>
                <p className="text-xs text-cocoa-muted">
                  {stats?.activeBranches ?? branches.filter((b) => b.isActive).length} of{" "}
                  {stats?.totalBranches ?? branches.length} active
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-cocoa-muted group-hover:translate-x-0.5 transition" />
          </Link>
        )}

        <Link
          to={
            branchFilter !== "All"
              ? `/admin/orders?date=today&branch=${branchFilter}`
              : "/admin/orders?date=today"
          }
          className="flex items-center justify-between p-4 rounded-2xl bg-white border border-biscuit hover:border-berry/40 shadow-card transition group"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
              <CalendarClock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-cocoa">Today&apos;s Deliveries</p>
              <p className="text-xs text-cocoa-muted">
                {stats?.todayDeliveriesCount ?? 0} scheduled today
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-cocoa-muted group-hover:translate-x-0.5 transition" />
        </Link>

        <Link
          to="/admin/qr"
          className="flex items-center justify-between p-4 rounded-2xl bg-white border border-biscuit hover:border-berry/40 shadow-card transition group"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sage-soft text-sage flex items-center justify-center">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-cocoa">Shop QR Poster</p>
              <p className="text-xs text-cocoa-muted">Download &amp; print menu QR</p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-cocoa-muted group-hover:translate-x-0.5 transition" />
        </Link>
      </div>

      {/* Bottom Split: Today's Deliveries & Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Today's Deliveries */}
        <section className="bg-white rounded-2xl border border-biscuit shadow-card overflow-hidden">
          <div className="px-5 py-4 border-b border-biscuit flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-cocoa flex items-center gap-2">
              <CalendarClock className="w-4 h-4 text-berry" />
              Today&apos;s Deliveries
            </h2>
            <Link
              to="/admin/orders?date=today"
              className="text-xs font-semibold text-berry hover:text-berry-dark"
            >
              View all
            </Link>
          </div>

          <div className="divide-y divide-biscuit/70">
            {!stats?.todayDeliveries?.length ? (
              <p className="p-6 text-sm text-cocoa-muted text-center">
                No deliveries scheduled for today.
              </p>
            ) : (
              stats.todayDeliveries.map((order) => (
                <div key={order._id} className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-berry">
                        {order.orderId}
                      </span>
                      <span className="text-sm font-semibold text-cocoa truncate">
                        {order.customerName}
                      </span>
                    </div>
                    <p className="text-xs text-cocoa-muted mt-0.5 truncate">
                      {order.cakeName} • {order.flavour} • {order.unit} × {order.quantity}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <OrderStatusBadge status={order.orderStatus} />
                    <a
                      href={buildCustomerReplyWhatsAppUrl(order, SHOP_NAME)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-full bg-emerald-50 text-[#25D366] hover:bg-emerald-100 transition"
                      aria-label={`WhatsApp ${order.customerName}`}
                    >
                      <MessageCircle className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Recent Orders */}
        <section className="bg-white rounded-2xl border border-biscuit shadow-card overflow-hidden">
          <div className="px-5 py-4 border-b border-biscuit flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-cocoa">Recent Orders</h2>
            <Link
              to="/admin/orders"
              className="text-xs font-semibold text-berry hover:text-berry-dark"
            >
              Manage orders
            </Link>
          </div>

          <div className="divide-y divide-biscuit/70">
            {!stats?.recentOrders?.length ? (
              <p className="p-6 text-sm text-cocoa-muted text-center">
                No orders yet. Share your shop QR code to start receiving orders!
              </p>
            ) : (
              stats.recentOrders.map((order) => (
                <div key={order._id} className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-cocoa">
                        {order.orderId}
                      </span>
                      <span className="text-sm font-semibold text-cocoa truncate">
                        {order.cakeName}
                      </span>
                    </div>
                    <p className="text-xs text-cocoa-muted mt-0.5 truncate">
                      {order.customerName}
                      {order.branchName ? ` • ${order.branchName}` : ""}
                      {" • "}
                      {formatShortDate(order.createdAt)}
                    </p>
                  </div>
                  <div className="text-right shrink-0 space-y-1">
                    <p className="text-sm font-bold text-cocoa">
                      {formatINR(order.totalPrice)}
                    </p>
                    <PaymentStatusBadge status={order.paymentStatus} />
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
