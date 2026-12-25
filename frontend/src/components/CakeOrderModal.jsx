import { useEffect, useMemo, useState } from "react";
import { X, Minus, Plus, MessageCircle, CalendarClock, Loader2, Sparkles, MapPin } from "lucide-react";
import api, { getErrorMessage } from "../api/client";
import {
  formatINR,
  getDefaultDeliveryDateTime,
  getMinDeliveryDateTime,
  getOptimizedImageUrl,
  getResponsiveImageSrcSet,
} from "../utils/format";

export default function CakeOrderModal({ cake, branch = null, onClose, onOrderSuccess }) {
  const [selectedUnit, setSelectedUnit] = useState(cake?.pricing?.[0]?.unit || "");
  const [selectedFlavour, setSelectedFlavour] = useState(cake?.flavours?.[0] || "");
  const [quantity, setQuantity] = useState(1);
  const [cakeMessage, setCakeMessage] = useState("");
  const [deliveryDate, setDeliveryDate] = useState(getDefaultDeliveryDateTime());
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const currentPricing = useMemo(
    () => cake?.pricing?.find((p) => p.unit === selectedUnit) || cake?.pricing?.[0],
    [cake, selectedUnit]
  );

  const unitPrice = currentPricing?.price || 0;
  const totalPrice = unitPrice * quantity;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!customerName.trim()) {
      setError("Please enter your name.");
      return;
    }

    const cleanPhone = phone.replace(/\D/g, "");
    if (cleanPhone.length < 10) {
      setError("Please enter a valid 10-digit WhatsApp/phone number.");
      return;
    }

    if (!deliveryDate) {
      setError("Please select a delivery or pickup date & time.");
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post("/orders", {
        cakeId: cake._id,
        branchSlug: branch?.slug || "",
        unit: currentPricing.unit,
        flavour: selectedFlavour,
        quantity,
        customerName: customerName.trim(),
        phone: phone.trim(),
        cakeMessage: cakeMessage.trim(),
        deliveryDate,
        notes: notes.trim(),
      });

      onOrderSuccess(data);
    } catch (err) {
      setError(getErrorMessage(err, "Could not place your order. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };

  if (!cake) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-cocoa/50 backdrop-blur-[2px] animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full sm:max-w-lg max-h-[92vh] bg-cream rounded-t-3xl sm:rounded-3xl shadow-sheet flex flex-col overflow-hidden animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Hero Image */}
        <div className="relative h-48 sm:h-56 shrink-0 bg-blush overflow-hidden">
          <img
            src={getOptimizedImageUrl(cake.image, 720)}
            srcSet={getResponsiveImageSrcSet(cake.image, [480, 720, 960])}
            sizes="(max-width: 640px) 100vw, 512px"
            alt={cake.name}
            loading="eager"
            decoding="async"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-cocoa/65 via-cocoa/10 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 text-cocoa flex items-center justify-center shadow-md hover:bg-white transition"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-3 left-4 right-4 text-white">
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-sm text-[11px] font-semibold mb-1.5">
              {cake.category}
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-bold leading-tight drop-shadow-sm">
              {cake.name}
            </h2>
          </div>
        </div>

        {/* Scrollable Customization Form */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-5">
            {branch && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-berry-soft border border-berry/20 text-xs font-semibold text-berry-dark">
                <MapPin className="w-3.5 h-3.5" />
                Ordering from: {branch.name}
              </div>
            )}

            {cake.description && (
              <p className="text-sm text-cocoa-light leading-relaxed">{cake.description}</p>
            )}

            {/* Unit / Weight Selection */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-cocoa-muted mb-2">
                Select Unit / Weight
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {cake.pricing.map((option) => {
                  const active = option.unit === currentPricing?.unit;
                  return (
                    <button
                      key={option.unit}
                      type="button"
                      onClick={() => setSelectedUnit(option.unit)}
                      className={`px-3 py-2.5 rounded-xl border text-left transition-all ${
                        active
                          ? "bg-berry-soft border-berry text-cocoa ring-1 ring-berry"
                          : "bg-white border-biscuit text-cocoa-light hover:border-berry/40"
                      }`}
                    >
                      <span className="block text-xs font-semibold">{option.unit}</span>
                      <span className={`block text-sm font-bold mt-0.5 ${active ? "text-berry-dark" : "text-cocoa"}`}>
                        {formatINR(option.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Flavour Selection */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-cocoa-muted mb-2">
                Choose Flavour
              </label>
              <div className="flex flex-wrap gap-2">
                {cake.flavours.map((flavour) => {
                  const active = flavour === selectedFlavour;
                  return (
                    <button
                      key={flavour}
                      type="button"
                      onClick={() => setSelectedFlavour(flavour)}
                      className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium border transition-all ${
                        active
                          ? "bg-cocoa text-cream border-cocoa shadow-sm"
                          : "bg-white text-cocoa border-biscuit hover:border-cocoa/40"
                      }`}
                    >
                      {flavour}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity Stepper */}
            <div className="flex items-center justify-between bg-white border border-biscuit rounded-2xl px-4 py-3">
              <div>
                <p className="text-sm font-semibold text-cocoa">Quantity</p>
                <p className="text-xs text-cocoa-muted">
                  {formatINR(unitPrice)} per {currentPricing?.unit}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-9 h-9 rounded-full border border-biscuit bg-cream flex items-center justify-center text-cocoa hover:bg-blush transition"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-6 text-center text-base font-bold text-cocoa">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(50, q + 1))}
                  className="w-9 h-9 rounded-full bg-cocoa text-cream flex items-center justify-center hover:bg-cocoa-light transition"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Cake Message */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cocoa-muted mb-1.5">
                <Sparkles className="w-3.5 h-3.5 text-berry" />
                Message on Cake <span className="font-normal normal-case">(optional)</span>
              </label>
              <input
                type="text"
                maxLength={100}
                value={cakeMessage}
                onChange={(e) => setCakeMessage(e.target.value)}
                placeholder='e.g. "Happy Birthday Rahul"'
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-biscuit text-sm placeholder:text-cocoa-muted/60 focus:outline-none focus:ring-2 focus:ring-berry/30 focus:border-berry"
              />
            </div>

            {/* Delivery / Pickup Date & Time */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cocoa-muted mb-1.5">
                <CalendarClock className="w-3.5 h-3.5 text-berry" />
                Delivery / Pickup Date &amp; Time <span className="text-berry">*</span>
              </label>
              <input
                type="datetime-local"
                required
                min={getMinDeliveryDateTime()}
                value={deliveryDate}
                onChange={(e) => setDeliveryDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-biscuit text-sm focus:outline-none focus:ring-2 focus:ring-berry/30 focus:border-berry"
              />
            </div>

            {/* Customer Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-cocoa-muted mb-1.5">
                  Your Name <span className="text-berry">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Full name"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-biscuit text-sm placeholder:text-cocoa-muted/60 focus:outline-none focus:ring-2 focus:ring-berry/30 focus:border-berry"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-cocoa-muted mb-1.5">
                  Phone Number <span className="text-berry">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit mobile"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-biscuit text-sm placeholder:text-cocoa-muted/60 focus:outline-none focus:ring-2 focus:ring-berry/30 focus:border-berry"
                />
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-cocoa-muted mb-1.5">
                Special Instructions <span className="font-normal normal-case">(optional)</span>
              </label>
              <textarea
                rows={2}
                maxLength={300}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Eggless preference, color theme, delivery landmark..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-biscuit text-sm placeholder:text-cocoa-muted/60 focus:outline-none focus:ring-2 focus:ring-berry/30 focus:border-berry resize-none"
              />
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-medium">
                {error}
              </div>
            )}
          </div>

          {/* Sticky Bottom Checkout Bar */}
          <div className="shrink-0 bg-white border-t border-biscuit px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-cocoa-muted">
                Total ({quantity} × {currentPricing?.unit})
              </span>
              <span className="text-xl font-bold text-cocoa">{formatINR(totalPrice)}</span>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex-1 max-w-[230px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-berry hover:bg-berry-dark disabled:opacity-60 text-white text-sm font-bold shadow-soft transition-all active:scale-[0.98]"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Placing Order...
                </>
              ) : (
                <>
                  <MessageCircle className="w-4 h-4" />
                  Order Now
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
