import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  Pencil,
  Store,
  MessageCircle,
  MapPin,
  QrCode,
  Copy,
  Check,
  Trash2,
} from "lucide-react";
import api, { getErrorMessage } from "../api/client";
import BranchFormModal from "../components/BranchFormModal";
import ConfirmDialog from "../components/ConfirmDialog";
import Toast from "../components/Toast";

export default function AdminBranchesPage() {
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState(null);
  const [deletingBranch, setDeletingBranch] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState(null);
  const [copiedSlug, setCopiedSlug] = useState("");
  const [toast, setToast] = useState(null);

  const fetchBranches = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/branches");
      setBranches(Array.isArray(data) ? data : []);
    } catch (err) {
      setToast({
        type: "error",
        message: getErrorMessage(err, "Failed to load branches."),
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBranches();
  }, [fetchBranches]);

  const handleSaved = (savedBranch, isEditing) => {
    if (isEditing) {
      setBranches((prev) =>
        prev.map((b) => (b._id === savedBranch._id ? savedBranch : b))
      );
      setToast({ type: "success", message: `"${savedBranch.name}" updated.` });
    } else {
      setBranches((prev) =>
        [...prev, savedBranch].sort((a, b) => a.slug.localeCompare(b.slug))
      );
      setToast({ type: "success", message: `"${savedBranch.name}" added.` });
    }
    setFormOpen(false);
    setEditingBranch(null);
  };

  const handleToggleActive = async (branch) => {
    setTogglingId(branch._id);
    try {
      const { data } = await api.put(`/branches/${branch._id}`, {
        isActive: !branch.isActive,
      });
      setBranches((prev) => prev.map((b) => (b._id === data._id ? data : b)));
      setToast({
        type: "success",
        message: `${data.name} marked ${data.isActive ? "Active" : "Inactive"}.`,
      });
    } catch (err) {
      setToast({
        type: "error",
        message: getErrorMessage(err, "Could not update branch status."),
      });
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingBranch) return;
    setDeleting(true);
    try {
      await api.delete(`/branches/${deletingBranch._id}`);
      setBranches((prev) => prev.filter((b) => b._id !== deletingBranch._id));
      setToast({ type: "success", message: `"${deletingBranch.name}" deleted.` });
      setDeletingBranch(null);
    } catch (err) {
      setToast({
        type: "error",
        message: getErrorMessage(err, "Failed to delete branch."),
      });
    } finally {
      setDeleting(false);
    }
  };

  const copyBranchUrl = async (slug) => {
    const url = `${window.location.origin}/?branch=${slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedSlug(slug);
      setToast({ type: "success", message: `Copied URL for ${slug}` });
      setTimeout(() => setCopiedSlug(""), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-cocoa">
            Branches
          </h1>
          <p className="text-sm text-cocoa-muted mt-0.5">
            {branches.length} branch{branches.length === 1 ? "" : "es"} • Each branch has its own QR URL and WhatsApp number.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingBranch(null);
            setFormOpen(true);
          }}
          className="self-start sm:self-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-berry hover:bg-berry-dark text-white text-sm font-bold shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          Add Branch
        </button>
      </div>

      {/* Branches Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-44 bg-white rounded-2xl border border-biscuit animate-pulse"
            />
          ))}
        </div>
      ) : branches.length === 0 ? (
        <div className="bg-white rounded-3xl border border-biscuit p-12 text-center shadow-card">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-blush text-berry flex items-center justify-center mb-3">
            <Store className="w-6 h-6" />
          </div>
          <p className="font-display text-xl font-bold text-cocoa">No branches yet</p>
          <p className="text-sm text-cocoa-muted mt-1">
            Add your 5 shop branches or run <code className="font-mono">npm run seed</code> in the backend.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {branches.map((branch) => {
            const branchPath = `/?branch=${branch.slug}`;
            const isCopied = copiedSlug === branch.slug;

            return (
              <article
                key={branch._id}
                className={`bg-white rounded-2xl border border-biscuit shadow-card p-5 flex flex-col gap-4 ${
                  !branch.isActive ? "opacity-75" : ""
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-berry-soft text-berry flex items-center justify-center shrink-0">
                      <Store className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-lg font-bold text-cocoa truncate">
                          {branch.name}
                        </h3>
                        <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-full bg-cream border border-biscuit text-cocoa-light">
                          {branch.slug}
                        </span>
                      </div>
                      {branch.address && (
                        <p className="text-xs text-cocoa-muted mt-1 flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{branch.address}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <span
                    className={`shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                      branch.isActive
                        ? "bg-sage-soft text-sage border-emerald-200/70"
                        : "bg-stone-100 text-stone-600 border-stone-200"
                    }`}
                  >
                    {branch.isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                <div className="bg-cream rounded-xl p-3 border border-biscuit/80 space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-cocoa-muted font-medium flex items-center gap-1.5">
                      <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
                      WhatsApp
                    </span>
                    <span className="font-mono font-bold text-cocoa">
                      +{branch.whatsappNumber}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-cocoa-muted font-medium">QR URL</span>
                    <button
                      type="button"
                      onClick={() => copyBranchUrl(branch.slug)}
                      className="inline-flex items-center gap-1.5 font-mono text-berry-dark hover:underline truncate"
                    >
                      {branchPath}
                      {isCopied ? (
                        <Check className="w-3.5 h-3.5 text-sage shrink-0" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 shrink-0" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="mt-auto pt-3 border-t border-biscuit/70 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={togglingId === branch._id}
                    onClick={() => handleToggleActive(branch)}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-cocoa-light hover:text-cocoa disabled:opacity-50"
                  >
                    <span
                      className={`relative inline-flex w-9 h-5 rounded-full transition-colors ${
                        branch.isActive ? "bg-sage" : "bg-stone-300"
                      }`}
                    >
                      <span
                        className={`block w-3.5 h-3.5 rounded-full bg-white shadow my-auto transform transition-transform ${
                          branch.isActive ? "translate-x-5" : "translate-x-0.5"
                        }`}
                      />
                    </span>
                    {branch.isActive ? "Active" : "Paused"}
                  </button>

                  <div className="flex items-center gap-1">
                    <Link
                      to={`/admin/qr?branch=${branch.slug}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-cream border border-biscuit text-xs font-semibold text-cocoa hover:border-berry/40 transition"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      QR
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingBranch(branch);
                        setFormOpen(true);
                      }}
                      className="p-2 rounded-xl text-cocoa-light hover:text-cocoa hover:bg-cream transition"
                      aria-label={`Edit ${branch.name}`}
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingBranch(branch)}
                      className="p-2 rounded-xl text-cocoa-light hover:text-red-600 hover:bg-red-50 transition"
                      aria-label={`Delete ${branch.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {formOpen && (
        <BranchFormModal
          branch={editingBranch}
          onClose={() => {
            setFormOpen(false);
            setEditingBranch(null);
          }}
          onSaved={handleSaved}
        />
      )}

      <ConfirmDialog
        open={Boolean(deletingBranch)}
        title="Delete Branch?"
        message={`Are you sure you want to remove "${deletingBranch?.name}" (${deletingBranch?.slug})? Existing orders keep their branch history.`}
        confirmLabel="Delete Branch"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingBranch(null)}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
