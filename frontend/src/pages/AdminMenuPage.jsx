import { useCallback, useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Search, CakeSlice } from "lucide-react";
import api, { getErrorMessage } from "../api/client";
import Toast from "../components/Toast";
import CakeFormModal from "../components/CakeFormModal";
import ConfirmDialog from "../components/ConfirmDialog";
import { StockBadge } from "../components/StatusBadge";
import { formatINR, getOptimizedImageUrl, getResponsiveImageSrcSet } from "../utils/format";

export default function AdminMenuPage() {
  const [cakes, setCakes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingCake, setEditingCake] = useState(null);
  const [deletingCake, setDeletingCake] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState(null);
  const [toast, setToast] = useState(null);

  const fetchCakes = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/cakes");
      setCakes(Array.isArray(data) ? data : []);
    } catch (err) {
      setToast({ type: "error", message: getErrorMessage(err, "Failed to load cakes.") });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCakes();
  }, [fetchCakes]);

  const filteredCakes = cakes.filter((cake) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      cake.name?.toLowerCase().includes(q) ||
      cake.category?.toLowerCase().includes(q) ||
      cake.flavours?.some((f) => f.toLowerCase().includes(q))
    );
  });

  const handleSaved = (savedCake, isEditing) => {
    if (isEditing) {
      setCakes((prev) => prev.map((c) => (c._id === savedCake._id ? savedCake : c)));
      setToast({ type: "success", message: `"${savedCake.name}" updated.` });
    } else {
      setCakes((prev) => [savedCake, ...prev]);
      setToast({ type: "success", message: `"${savedCake.name}" added to menu.` });
    }
    setFormOpen(false);
    setEditingCake(null);
  };

  const handleToggleStock = async (cake) => {
    setTogglingId(cake._id);
    try {
      const { data } = await api.put(`/cakes/${cake._id}`, {
        inStock: !cake.inStock,
      });
      setCakes((prev) => prev.map((c) => (c._id === data._id ? data : c)));
      setToast({
        type: "success",
        message: `${data.name} marked ${data.inStock ? "Available" : "Unavailable"}`,
      });
    } catch (err) {
      setToast({ type: "error", message: getErrorMessage(err, "Could not update stock.") });
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingCake) return;
    setDeleting(true);
    try {
      await api.delete(`/cakes/${deletingCake._id}`);
      setCakes((prev) => prev.filter((c) => c._id !== deletingCake._id));
      setToast({ type: "success", message: `"${deletingCake.name}" deleted.` });
      setDeletingCake(null);
    } catch (err) {
      setToast({ type: "error", message: getErrorMessage(err, "Failed to delete cake.") });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-cocoa">
            Menu &amp; Inventory
          </h1>
          <p className="text-sm text-cocoa-muted mt-0.5">
            {cakes.length} cake{cakes.length === 1 ? "" : "s"} •{" "}
            {cakes.filter((c) => c.inStock).length} available
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingCake(null);
            setFormOpen(true);
          }}
          className="self-start sm:self-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-berry hover:bg-berry-dark text-white text-sm font-bold shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          Add Cake
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-cocoa-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search cakes by name, category, or flavour..."
          className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white border border-biscuit text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-berry/25 focus:border-berry"
        />
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-72 bg-white rounded-2xl border border-biscuit animate-pulse"
            />
          ))}
        </div>
      ) : filteredCakes.length === 0 ? (
        <div className="bg-white rounded-3xl border border-biscuit p-12 text-center shadow-card">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-blush text-berry flex items-center justify-center mb-3">
            <CakeSlice className="w-6 h-6" />
          </div>
          <p className="font-display text-xl font-bold text-cocoa">No cakes yet</p>
          <p className="text-sm text-cocoa-muted mt-1">
            Click &ldquo;Add Cake&rdquo; to upload your first creation to the menu.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCakes.map((cake) => (
            <div
              key={cake._id}
              className="bg-white rounded-2xl border border-biscuit shadow-card overflow-hidden flex flex-col"
            >
              <div className="relative aspect-[16/10] bg-blush overflow-hidden">
                <img
                  src={getOptimizedImageUrl(cake.image, 480)}
                  srcSet={getResponsiveImageSrcSet(cake.image, [320, 480, 640])}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  alt={cake.name}
                  loading="lazy"
                  decoding="async"
                  className={`w-full h-full object-cover ${!cake.inStock ? "opacity-65 grayscale-[40%]" : ""}`}
                />
                <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-white/95 text-[11px] font-semibold text-cocoa shadow-sm">
                  {cake.category}
                </span>
                <div className="absolute top-2.5 right-2.5">
                  <StockBadge inStock={cake.inStock} />
                </div>
              </div>

              <div className="p-4 flex flex-col flex-1">
                <h3 className="font-display font-bold text-base text-cocoa line-clamp-1">
                  {cake.name}
                </h3>

                <p className="text-xs text-cocoa-muted mt-1 line-clamp-1">
                  {cake.flavours?.join(", ")}
                </p>

                <div className="flex flex-wrap gap-1.5 mt-3">
                  {cake.pricing?.map((p) => (
                    <span
                      key={p.unit}
                      className="px-2 py-0.5 rounded-lg bg-cream border border-biscuit text-[11px] font-semibold text-cocoa"
                    >
                      {p.unit}: {formatINR(p.price)}
                    </span>
                  ))}
                </div>

                <div className="mt-auto pt-4 flex items-center justify-between border-t border-biscuit/70">
                  {/* Quick Stock Switch */}
                  <button
                    type="button"
                    disabled={togglingId === cake._id}
                    onClick={() => handleToggleStock(cake)}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-cocoa-light hover:text-cocoa disabled:opacity-50"
                  >
                    <span
                      className={`relative inline-flex w-9 h-5 rounded-full transition-colors ${
                        cake.inStock ? "bg-sage" : "bg-stone-300"
                      }`}
                    >
                      <span
                        className={`block w-3.5 h-3.5 rounded-full bg-white shadow my-auto transform transition-transform ${
                          cake.inStock ? "translate-x-5" : "translate-x-0.5"
                        }`}
                      />
                    </span>
                    {cake.inStock ? "In Stock" : "Out"}
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCake(cake);
                        setFormOpen(true);
                      }}
                      className="p-2 rounded-xl text-cocoa-light hover:text-cocoa hover:bg-cream transition"
                      aria-label={`Edit ${cake.name}`}
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingCake(cake)}
                      className="p-2 rounded-xl text-cocoa-light hover:text-red-600 hover:bg-red-50 transition"
                      aria-label={`Delete ${cake.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {formOpen && (
        <CakeFormModal
          cake={editingCake}
          onClose={() => {
            setFormOpen(false);
            setEditingCake(null);
          }}
          onSaved={handleSaved}
        />
      )}

      <ConfirmDialog
        open={Boolean(deletingCake)}
        title="Delete Cake?"
        message={`Are you sure you want to remove "${deletingCake?.name}" from your menu? This cannot be undone.`}
        confirmLabel="Delete Cake"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingCake(null)}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
