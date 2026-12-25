import { useEffect, useState } from "react";
import { X, Loader2 } from "lucide-react";
import api, { getErrorMessage } from "../api/client";

export default function BranchFormModal({ branch, onClose, onSaved }) {
  const isEditing = Boolean(branch);

  const [name, setName] = useState(branch?.name || "");
  const [slug, setSlug] = useState(branch?.slug || "");
  const [whatsappNumber, setWhatsappNumber] = useState(branch?.whatsappNumber || "");
  const [address, setAddress] = useState(branch?.address || "");
  const [isActive, setIsActive] = useState(branch?.isActive ?? true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const cleanSlug = slug
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const cleanPhone = whatsappNumber.replace(/\D/g, "");

    if (!name.trim()) {
      setError("Branch name is required.");
      return;
    }
    if (!cleanSlug) {
      setError("Branch slug is required (e.g. shop1).");
      return;
    }
    if (!/^\d{10,15}$/.test(cleanPhone)) {
      setError("Enter a valid WhatsApp number (10-15 digits with country code, e.g. 919656586984).");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        slug: cleanSlug,
        whatsappNumber: cleanPhone,
        address: address.trim(),
        isActive,
      };

      const { data } = isEditing
        ? await api.put(`/branches/${branch._id}`, payload)
        : await api.post("/branches", payload);

      onSaved(data, isEditing);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to save branch."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-cocoa/50 backdrop-blur-[2px] animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-sheet overflow-hidden animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-biscuit flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-cocoa">
            {isEditing ? "Edit Branch" : "Add Branch"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-cream text-cocoa-muted hover:text-cocoa transition"
            aria-label="Close form"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-cocoa-muted mb-1.5">
              Branch Name <span className="text-berry">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Kozhikode"
              className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-biscuit text-sm focus:outline-none focus:ring-2 focus:ring-berry/25 focus:border-berry"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-cocoa-muted mb-1.5">
              QR Slug <span className="text-berry">*</span>
            </label>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="e.g. shop1"
              className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-biscuit text-sm font-mono focus:outline-none focus:ring-2 focus:ring-berry/25 focus:border-berry"
            />
            <p className="text-[11px] text-cocoa-muted mt-1">
              Menu URL: <span className="font-mono">/?branch={slug.trim().toLowerCase() || "shop1"}</span>
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-cocoa-muted mb-1.5">
              WhatsApp Number <span className="text-berry">*</span>
            </label>
            <input
              type="tel"
              required
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              placeholder="e.g. 919656586984"
              className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-biscuit text-sm font-mono focus:outline-none focus:ring-2 focus:ring-berry/25 focus:border-berry"
            />
            <p className="text-[11px] text-cocoa-muted mt-1">
              Include country code, digits only (e.g. 91 for India).
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-cocoa-muted mb-1.5">
              Address <span className="font-normal normal-case">(optional)</span>
            </label>
            <textarea
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Street, Landmark, City"
              className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-biscuit text-sm focus:outline-none focus:ring-2 focus:ring-berry/25 focus:border-berry resize-none"
            />
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-cream border border-biscuit">
            <div>
              <p className="text-sm font-semibold text-cocoa">Active Branch</p>
              <p className="text-xs text-cocoa-muted">
                Accepting orders via its QR code.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={isActive}
              onClick={() => setIsActive((v) => !v)}
              className={`relative w-12 h-7 rounded-full transition-colors ${
                isActive ? "bg-sage" : "bg-stone-300"
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white shadow transform transition-transform ${
                  isActive ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-medium">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-full text-sm font-semibold text-cocoa-light hover:bg-cream transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-berry hover:bg-berry-dark disabled:opacity-60 text-white text-sm font-bold shadow-sm transition"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {isEditing ? "Save Branch" : "Add Branch"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
