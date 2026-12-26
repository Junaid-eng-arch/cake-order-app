import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  ClipboardList,
  CakeSlice,
  QrCode,
  Store,
  Users,
  LogOut,
  ExternalLink,
  Menu,
  X,
  MapPin,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { SHOP_NAME } from "../api/client";

const SUPER_ADMIN_NAV = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/admin/orders", label: "Orders", icon: ClipboardList },
  { to: "/admin/menu", label: "Menu / Cakes", icon: CakeSlice },
  { to: "/admin/branches", label: "Branches", icon: Store },
  { to: "/admin/staff", label: "Shop Logins", icon: Users },
  { to: "/admin/qr", label: "Shop QR Code", icon: QrCode },
];

const SHOP_ADMIN_NAV = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/admin/orders", label: "Orders", icon: ClipboardList },
  { to: "/admin/qr", label: "QR Code", icon: QrCode },
];

export default function AdminLayout() {
  const { user, isSuperAdmin, isShopAdmin, shopBranch, logout } = useAuth();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navItems = isSuperAdmin ? SUPER_ADMIN_NAV : SHOP_ADMIN_NAV;
  const liveMenuHref =
    isShopAdmin && shopBranch?.slug ? `/?branch=${shopBranch.slug}` : "/";

  const handleLogout = () => {
    logout();
    navigate("/admin/login");
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
      isActive
        ? "bg-berry text-white shadow-sm"
        : "text-cocoa-light hover:bg-blush hover:text-cocoa"
    }`;

  return (
    <div className="min-h-screen bg-[#FAF5EF] flex">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex lg:flex-col lg:w-64 bg-white border-r border-biscuit sticky top-0 h-screen shrink-0">
        <div className="p-5 border-b border-biscuit space-y-2.5">
          <Link to="/admin" className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-berry text-white flex items-center justify-center shadow-sm">
              <CakeSlice className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="font-display font-bold text-base text-cocoa leading-tight truncate">
                {SHOP_NAME}
              </p>
              <p className="text-[11px] font-medium text-cocoa-muted">
                {isShopAdmin ? "Shop Dashboard" : "Owner Dashboard"}
              </p>
            </div>
          </Link>

          {isShopAdmin && shopBranch?.name && (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-berry-soft border border-berry/25 text-berry-dark text-xs font-semibold max-w-full">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{shopBranch.name}</span>
            </div>
          )}
        </div>

        <nav className="flex-1 p-4 space-y-1.5">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={navLinkClass}>
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-biscuit space-y-2">
          <Link
            to={liveMenuHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-cream border border-biscuit text-xs font-semibold text-cocoa hover:border-berry/40 transition"
          >
            {isShopAdmin ? "View Shop Menu" : "View Live Menu"}
            <ExternalLink className="w-3.5 h-3.5 text-cocoa-muted" />
          </Link>

          <div className="px-3.5 py-2">
            <p className="text-xs font-semibold text-cocoa truncate">{user?.name || "Owner"}</p>
            <p className="text-[11px] text-cocoa-muted truncate">{user?.email}</p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-sm font-semibold text-red-700 hover:bg-red-50 transition"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div
          className="no-print fixed inset-0 z-50 lg:hidden bg-cocoa/45 backdrop-blur-[2px]"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="w-72 max-w-[82vw] h-full bg-white shadow-xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-biscuit space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-berry text-white flex items-center justify-center">
                    <CakeSlice className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-display font-bold text-sm text-cocoa">{SHOP_NAME}</p>
                    <p className="text-[11px] text-cocoa-muted">
                      {isShopAdmin ? "Shop Admin" : "Super Admin"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="p-1.5 rounded-lg text-cocoa-muted hover:bg-blush"
                  aria-label="Close navigation"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {isShopAdmin && shopBranch?.name && (
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-berry-soft border border-berry/25 text-berry-dark text-xs font-semibold">
                  <MapPin className="w-3 h-3 shrink-0" />
                  {shopBranch.name}
                </div>
              )}
            </div>

            <nav className="flex-1 p-3 space-y-1">
              {navItems.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={() => setDrawerOpen(false)}
                  className={navLinkClass}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {label}
                </NavLink>
              ))}
            </nav>

            <div className="p-3 border-t border-biscuit space-y-2">
              <Link
                to={liveMenuHref}
                className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-cream border border-biscuit text-xs font-semibold text-cocoa"
              >
                {isShopAdmin ? "View Shop Menu" : "View Live Menu"}
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-sm font-semibold text-red-700 hover:bg-red-50"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Top Bar */}
        <header className="no-print lg:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-biscuit px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="p-1.5 rounded-lg text-cocoa hover:bg-blush shrink-0"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-display font-bold text-base text-cocoa truncate">
                {SHOP_NAME}
              </span>
              {isShopAdmin && shopBranch?.name && (
                <span className="px-2 py-0.5 rounded-full bg-berry-soft text-berry-dark text-[10px] font-bold shrink-0">
                  {shopBranch.name}
                </span>
              )}
            </div>
          </div>
          <Link
            to={liveMenuHref}
            className="text-xs font-semibold text-berry hover:text-berry-dark inline-flex items-center gap-1 shrink-0"
          >
            Menu
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
