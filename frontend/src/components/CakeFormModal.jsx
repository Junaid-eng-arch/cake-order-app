import { useEffect, useState } from "react";
import { X, Upload, Plus, Trash2, Loader2 } from "lucide-react";
import api, { getErrorMessage } from "../api/client";

const CATEGORY_OPTIONS = ["Birthday", "Anniversary", "Wedding", "Cupcakes", "Pastry", "Custom"];
const UNIT_SUGGESTIONS = ["Half Kg", "1 Kg", "2 Kg", "Piece", "Box of 6"];

export default function CakeFormModal({ cake, onClose, onSaved }) {
  const isEditing = Boolean(cake);

  const [name, setName] = useState(cake?.name || "");
  const [category, setCategory] = useState(cake?.category || "Birthday");
  const [description, setDescription] = useState(cake?.description || "");
  const [inStock, setInStock] = useState(cake?.inStock ?? true);
  const [flavours, setFlavours] = useState(cake?.flavours || []);
  const [flavourInput, setFlavourInput] = useState("");
  const [pricing, setPricing] = useState(
    cake?.pricing?.length
      ? cake.pricing.map((p) => ({ unit: p.unit, price: String(p.price) }))
      : [
          { unit: "Half Kg", price: "" },
          { unit: "1 Kg", price: "" },
        ]
  );
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(cake?.image || "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be 5 MB or less.");
      return;
    }
    setError("");
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const addFlavour = () => {
    const trimmed = flavourInput.trim();
    if (!trimmed) return;
    if (!flavours.some((f) => f.toLowerCase() === trimmed.toLowerCase())) {
      setFlavours((prev) => [...prev, trimmed]);
    }
    setFlavourInput("");
  };

  const removeFlavour = (target) => {
    setFlavours((prev) => prev.filter((f) => f !== target));
  };

  const updatePricingRow = (index, field, value) => {
    setPricing((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row))
    );
  };

  const addPricingRow = () => {
    setPricing((prev) => [...prev, { unit: "", price: "" }]);
  };

  const removePricingRow = (index) => {
    setPricing((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : prev));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const finalFlavours = flavourInput.trim()
      ? Array.from(new Set([...flavours, flavourInput.trim()]))
      : flavours;

    const validPricing = pricing
      .map((row) => ({ unit: row.unit.trim(), price: Number(row.price) }))
      .filter((row) => row.unit && Number.isFinite(row.price) && row.price > 0);

    if (!name.trim() || !category.trim()) {
      setError("Cake name and category are required.");
      return;
    }
    if (!isEditing && !imageFile) {
      setError("Please upload a cake photo.");
      return;
    }
    if (finalFlavours.length === 0) {
      setError("Add at least one flavour.");
      return;
    }
    if (validPricing.length === 0) {
      setError("Add at least one valid unit and price pair.");
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("name", name.trim());
      formData.append("category", category.trim());
      formData.append("description", description.trim());
      formData.append("inStock", String(inStock));
      formData.append("flavours", JSON.stringify(finalFlavours));
      formData.append("pricing", JSON.stringify(validPricing));
      if (imageFile) {
        formData.append("image", imageFile);
      }

      const { data } = isEditing
        ? await api.put(`/cakes/${cake._id}`, formData)
        : await api.post("/cakes", formData);

      onSaved(data, isEditing);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to save cake."));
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
        className="w-full sm:max-w-xl max-h-[92vh] bg-white rounded-t-3xl sm:rounded-3xl shadow-sheet flex flex-col overflow-hidden animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 sm:px-6 py-4 border-b border-biscuit flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-cocoa">
            {isEditing ? "Edit Cake" : "Add New Cake"}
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

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-5">
            {/* Image Upload */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-cocoa-muted mb-2">
                Cake Photo {!isEditing && <span className="text-berry">*</span>}
              </label>
              <label className="relative flex flex-col items-center justify-center w-full h-44 rounded-2xl border-2 border-dashed border-biscuit bg-cream hover:border-berry/50 cursor-pointer overflow-hidden transition">
                {imagePreview ? (
                  <>
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-cocoa/35 opacity-0 hover:opacity-100 transition flex items-center justify-center text-white text-xs font-semibold gap-1.5">
                      <Upload className="w-4 h-4" />
                      Replace Photo
                    </div>
                  </>
                ) : (
                  <div className="text-center px-4">
                    <div className="w-10 h-10 mx-auto rounded-full bg-white text-berry flex items-center justify-center shadow-sm mb-2">
                      <Upload className="w-5 h-5" />
                    </div>
                    <p className="text-sm font-semibold text-cocoa">Click to upload image</p>
                    <p className="text-xs text-cocoa-muted mt-0.5">
                      JPG, PNG or WebP (max 5 MB) • Uploaded to Cloudinary
                    </p>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            </div>

            {/* Name & Category */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-cocoa-muted mb-1.5">
                  Cake Name <span className="text-berry">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Belgian Chocolate Truffle"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-biscuit text-sm focus:outline-none focus:ring-2 focus:ring-berry/25 focus:border-berry"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-cocoa-muted mb-1.5">
                  Category <span className="text-berry">*</span>
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-biscuit text-sm focus:outline-none focus:ring-2 focus:ring-berry/25 focus:border-berry"
                >
                  {CATEGORY_OPTIONS.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-cocoa-muted mb-1.5">
                Description
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short appetizing description for customers..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-biscuit text-sm focus:outline-none focus:ring-2 focus:ring-berry/25 focus:border-berry resize-none"
              />
            </div>

            {/* Flavours Chips */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-cocoa-muted mb-1.5">
                Available Flavours <span className="text-berry">*</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={flavourInput}
                  onChange={(e) => setFlavourInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addFlavour();
                    }
                  }}
                  placeholder="e.g. Black Forest, Red Velvet..."
                  className="flex-1 px-3.5 py-2 rounded-xl bg-cream border border-biscuit text-sm focus:outline-none focus:ring-2 focus:ring-berry/25 focus:border-berry"
                />
                <button
                  type="button"
                  onClick={addFlavour}
                  className="px-4 py-2 rounded-xl bg-cocoa text-cream text-xs font-semibold hover:bg-cocoa-light transition"
                >
                  Add
                </button>
              </div>

              {flavours.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2.5">
                  {flavours.map((flavour) => (
                    <span
                      key={flavour}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-berry-soft text-berry-dark text-xs font-semibold border border-berry/20"
                    >
                      {flavour}
                      <button
                        type="button"
                        onClick={() => removeFlavour(flavour)}
                        className="hover:text-cocoa"
                        aria-label={`Remove ${flavour}`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Unit-Price Pairs */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-cocoa-muted">
                  Unit &amp; Price Options (₹) <span className="text-berry">*</span>
                </label>
                <button
                  type="button"
                  onClick={addPricingRow}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-berry hover:text-berry-dark"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Unit
                </button>
              </div>

              <div className="space-y-2">
                {pricing.map((row, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      list="unit-suggestions"
                      value={row.unit}
                      onChange={(e) => updatePricingRow(idx, "unit", e.target.value)}
                      placeholder="Half Kg, 1 Kg, Piece"
                      className="flex-1 px-3 py-2 rounded-xl bg-cream border border-biscuit text-sm focus:outline-none focus:ring-2 focus:ring-berry/25 focus:border-berry"
                    />
                    <div className="relative w-32">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-cocoa-muted text-sm font-semibold">
                        ₹
                      </span>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={row.price}
                        onChange={(e) => updatePricingRow(idx, "price", e.target.value)}
                        placeholder="450"
                        className="w-full pl-7 pr-3 py-2 rounded-xl bg-cream border border-biscuit text-sm focus:outline-none focus:ring-2 focus:ring-berry/25 focus:border-berry"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removePricingRow(idx)}
                      disabled={pricing.length === 1}
                      className="p-2 rounded-xl text-cocoa-muted hover:text-red-600 hover:bg-red-50 disabled:opacity-30 transition"
                      aria-label="Remove pricing option"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <datalist id="unit-suggestions">
                  {UNIT_SUGGESTIONS.map((u) => (
                    <option key={u} value={u} />
                  ))}
                </datalist>
              </div>
            </div>

            {/* In Stock Toggle */}
            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-cream border border-biscuit">
              <div>
                <p className="text-sm font-semibold text-cocoa">Available for Order</p>
                <p className="text-xs text-cocoa-muted">
                  Out-of-stock cakes show as &ldquo;Unavailable&rdquo; on the menu.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={inStock}
                onClick={() => setInStock((v) => !v)}
                className={`relative w-12 h-7 rounded-full transition-colors ${
                  inStock ? "bg-sage" : "bg-stone-300"
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white shadow transform transition-transform ${
                    inStock ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-medium">
                {error}
              </div>
            )}
          </div>

          <div className="px-5 sm:px-6 py-4 border-t border-biscuit bg-white flex items-center justify-end gap-2.5">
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
              {isEditing ? "Save Changes" : "Add Cake"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
