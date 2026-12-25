import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Search,
  CakeSlice,
  MessageCircle,
  Lock,
  Sparkles,
  RefreshCw,
  X,
  MapPin,
} from "lucide-react";
import api, { SHOP_NAME, SHOP_TAGLINE, SHOP_WHATSAPP, getErrorMessage } from "../api/client";
import CakeCard from "../components/CakeCard";
import CakeOrderModal from "../components/CakeOrderModal";
import OrderConfirmationModal from "../components/OrderConfirmationModal";

const DEFAULT_CATEGORIES = ["All", "Birthday", "Anniversary", "Wedding", "Cupcakes", "Pastry"];
const CAKES_CACHE_KEY = "cake_menu_cache_v1";
const BRANCH_CACHE_PREFIX = "cake_branch_cache_v1_";

const readCache = (key) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const writeCache = (key, data) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // ignore storage quota errors
  }
};

export default function MenuPage() {
  const [searchParams] = useSearchParams();
  const branchSlug = (searchParams.get("branch") || "").trim().toLowerCase();

  const [branch, setBranch] = useState(() =>
    branchSlug ? readCache(`${BRANCH_CACHE_PREFIX}${branchSlug}`) : null
  );
  const [branchError, setBranchError] = useState("");
  const [cakes, setCakes] = useState(() => {
    const cached = readCache(CAKES_CACHE_KEY);
    return Array.isArray(cached) ? cached : [];
  });
  const [loading, setLoading] = useState(() => {
    const cached = readCache(CAKES_CACHE_KEY);
    return !Array.isArray(cached) || cached.length === 0;
  });
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedCake, setSelectedCake] = useState(null);
  const [confirmation, setConfirmation] = useState(null);

  useEffect(() => {
    if (!branchSlug) {
      setBranch(null);
      setBranchError("");
      return;
    }

    const cachedBranch = readCache(`${BRANCH_CACHE_PREFIX}${branchSlug}`);
    if (cachedBranch) {
      setBranch(cachedBranch);
    }

    let cancelled = false;
    const fetchBranch = async () => {
      try {
        const { data } = await api.get(`/branches/${encodeURIComponent(branchSlug)}`);
        if (!cancelled) {
          setBranch(data);
          setBranchError("");
          writeCache(`${BRANCH_CACHE_PREFIX}${branchSlug}`, data);
        }
      } catch (err) {
        if (!cancelled) {
          if (!cachedBranch) setBranch(null);
          setBranchError(
            getErrorMessage(err, `Branch "${branchSlug}" could not be found.`)
          );
        }
      }
    };

    fetchBranch();
    return () => {
      cancelled = true;
    };
  }, [branchSlug]);

  const activeWhatsApp = (branch?.whatsappNumber || SHOP_WHATSAPP || "").replace(/\D/g, "");

  const fetchCakes = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true);
    }
    setError("");
    try {
      const { data } = await api.get("/cakes");
      const list = Array.isArray(data) ? data : [];
      setCakes(list);
      writeCache(CAKES_CACHE_KEY, list);
    } catch (err) {
      // Keep stale cached catalog visible if Render free tier is waking up or offline
      if (!silent) {
        setError(getErrorMessage(err, "Unable to load our menu right now."));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const cached = readCache(CAKES_CACHE_KEY);
    const hasCache = Array.isArray(cached) && cached.length > 0;
    fetchCakes({ silent: hasCache });
  }, [fetchCakes]);

  const categories = useMemo(() => {
    const found = new Set(DEFAULT_CATEGORIES);
    cakes.forEach((c) => {
      if (c.category) found.add(c.category);
    });
    return ["All", ...Array.from(found).filter((c) => c !== "All")];
  }, [cakes]);

  const filteredCakes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return cakes.filter((cake) => {
      const matchesCategory =
        activeCategory === "All" ||
        cake.category?.toLowerCase() === activeCategory.toLowerCase();
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        cake.name?.toLowerCase().includes(q) ||
        cake.category?.toLowerCase().includes(q) ||
        cake.description?.toLowerCase().includes(q) ||
        cake.flavours?.some((f) => f.toLowerCase().includes(q))
      );
    });
  }, [cakes, activeCategory, search]);

  const inStockCount = cakes.filter((c) => c.inStock).length;

  const handleOrderSuccess = (data) => {
    setSelectedCake(null);
    setConfirmation(data);
    // Attempt automatic WhatsApp launch; confirmation modal also provides a direct button
    if (data?.whatsappUrl) {
      window.open(data.whatsappUrl, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-cream">
      {/* Header / Brand Hero */}
      <header className="relative overflow-hidden bg-gradient-to-b from-blush via-cream to-cream border-b border-biscuit/70">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-5 sm:pt-9 sm:pb-7">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-berry text-white flex items-center justify-center shadow-soft shrink-0">
                <CakeSlice className="w-6 h-6" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-cocoa leading-tight">
                    {SHOP_NAME}
                  </h1>
                  {branch && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-berry-soft border border-berry/25 text-berry-dark text-xs font-semibold">
                      <MapPin className="w-3 h-3" />
                      {branch.name}
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-cocoa-light mt-0.5">
                  {branch?.address || SHOP_TAGLINE}
                </p>
              </div>
            </div>

            {activeWhatsApp && (
              <a
                href={`https://wa.me/${activeWhatsApp}?text=${encodeURIComponent(
                  branch
                    ? `Hi ${SHOP_NAME} (${branch.name})! I have a question about custom cakes.`
                    : `Hi ${SHOP_NAME}! I have a question about custom cakes.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-biscuit text-cocoa text-xs font-semibold hover:border-berry/40 shadow-sm transition"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
                Chat with us
              </a>
            )}
          </div>

          {branchError && (
            <div className="mt-3 px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-medium">
              {branchError} Orders will use the main shop contact until a valid branch QR is scanned.
            </div>
          )}

          <div className="mt-4 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/85 border border-biscuit text-[11px] sm:text-xs font-medium text-cocoa-light">
            <Sparkles className="w-3.5 h-3.5 text-berry" />
            <span>
              Tap any cake to customize weight, flavour &amp; message •{" "}
              <strong className="text-cocoa">{inStockCount}</strong> ready to order
            </span>
          </div>
        </div>
      </header>

      {/* Sticky Search & Category Filter Bar */}
      <div className="sticky top-0 z-30 bg-cream/95 backdrop-blur-md border-b border-biscuit/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 space-y-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-cocoa-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search cakes, flavours (e.g. Truffle, Red Velvet)..."
              className="w-full pl-10 pr-9 py-2.5 rounded-full bg-white border border-biscuit text-sm text-cocoa placeholder:text-cocoa-muted/70 shadow-sm focus:outline-none focus:ring-2 focus:ring-berry/25 focus:border-berry"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-cocoa-muted hover:text-cocoa"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {categories.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all ${
                    active
                      ? "bg-cocoa text-cream shadow-sm"
                      : "bg-white text-cocoa-light border border-biscuit hover:border-cocoa/30"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Catalog */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl overflow-hidden border border-biscuit animate-pulse"
              >
                <div className="aspect-[4/3] bg-blush" />
                <div className="p-3 sm:p-4 space-y-2.5">
                  <div className="h-4 bg-blush rounded w-3/4" />
                  <div className="h-3 bg-blush rounded w-1/2" />
                  <div className="pt-2 flex justify-between items-center">
                    <div className="h-5 bg-blush rounded w-16" />
                    <div className="h-7 bg-blush rounded-full w-16" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="max-w-md mx-auto text-center bg-white border border-biscuit rounded-3xl p-8 shadow-card">
            <p className="font-display text-lg font-semibold text-cocoa">Menu unavailable</p>
            <p className="text-sm text-cocoa-muted mt-1.5">{error}</p>
            <button
              type="button"
              onClick={fetchCakes}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-berry text-white text-sm font-semibold hover:bg-berry-dark transition"
            >
              <RefreshCw className="w-4 h-4" />
              Try Again
            </button>
          </div>
        ) : filteredCakes.length === 0 ? (
          <div className="max-w-md mx-auto text-center py-14">
            <div className="w-14 h-14 mx-auto rounded-full bg-blush text-berry flex items-center justify-center mb-3">
              <CakeSlice className="w-7 h-7" />
            </div>
            <h2 className="font-display text-xl font-semibold text-cocoa">No cakes found</h2>
            <p className="text-sm text-cocoa-muted mt-1">
              {search || activeCategory !== "All"
                ? "Try clearing your search or choosing another category."
                : "Our bakers are updating the menu. Please check back shortly!"}
            </p>
            {(search || activeCategory !== "All") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setActiveCategory("All");
                }}
                className="mt-4 px-5 py-2 rounded-full bg-cocoa text-cream text-xs font-semibold"
              >
                Show all cakes
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5">
            {filteredCakes.map((cake, index) => (
              <CakeCard
                key={cake._id}
                cake={cake}
                onSelect={setSelectedCake}
                priority={index < 4}
                highPriority={index < 2}
              />
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-biscuit bg-white/60 mt-auto">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-cocoa-muted">
          <p>
            © {new Date().getFullYear()} {SHOP_NAME}. Freshly baked with love.
          </p>
          <div className="flex items-center gap-4">
            {activeWhatsApp && (
              <a
                href={`https://wa.me/${activeWhatsApp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-cocoa font-medium transition"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
                WhatsApp
              </a>
            )}
            <Link
              to="/admin"
              className="inline-flex items-center gap-1 hover:text-cocoa font-medium transition"
            >
              <Lock className="w-3 h-3" />
              Owner Login
            </Link>
          </div>
        </div>
      </footer>

      {/* Customization Order Modal */}
      {selectedCake && (
        <CakeOrderModal
          cake={selectedCake}
          branch={branch}
          onClose={() => setSelectedCake(null)}
          onOrderSuccess={handleOrderSuccess}
        />
      )}

      {/* Confirmation & WhatsApp Modal */}
      {confirmation && (
        <OrderConfirmationModal
          orderData={confirmation}
          onClose={() => setConfirmation(null)}
        />
      )}
    </div>
  );
}
