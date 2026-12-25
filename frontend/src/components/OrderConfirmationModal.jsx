import { CheckCircle2, MessageCircle, X, Calendar, CakeSlice, MapPin } from "lucide-react";
import { formatDateTime, formatINR } from "../utils/format";

export default function OrderConfirmationModal({ orderData, onClose }) {
  if (!orderData?.order) return null;
  const { order, whatsappUrl } = orderData;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-cocoa/55 backdrop-blur-[2px] animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md bg-white rounded-3xl shadow-soft border border-biscuit overflow-hidden animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-cream text-cocoa flex items-center justify-center hover:bg-blush transition"
          aria-label="Close confirmation"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="bg-sage-soft px-6 pt-8 pb-6 text-center border-b border-emerald-100">
          <div className="w-14 h-14 mx-auto rounded-full bg-sage text-white flex items-center justify-center shadow-sm mb-3">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h2 className="font-display text-2xl font-bold text-cocoa">Order Saved!</h2>
          <p className="text-sm text-cocoa-light mt-1">
            Thank you, {order.customerName}. Please send your order summary on WhatsApp to confirm.
          </p>
          <div className="inline-flex items-center gap-2 mt-4 px-4 py-1.5 rounded-full bg-white border border-emerald-200 shadow-sm">
            <span className="text-xs font-semibold uppercase tracking-wider text-cocoa-muted">
              Order ID
            </span>
            <span className="font-mono font-bold text-sage text-sm">{order.orderId}</span>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <div className="bg-cream rounded-2xl p-4 space-y-2.5 text-sm border border-biscuit">
            <div className="flex items-start justify-between gap-2">
              <span className="flex items-center gap-1.5 font-semibold text-cocoa">
                <CakeSlice className="w-4 h-4 text-berry" />
                {order.cakeName}
              </span>
              <span className="font-bold text-cocoa shrink-0">
                {formatINR(order.totalPrice)}
              </span>
            </div>
            <div className="text-xs text-cocoa-light space-y-1 pl-5.5">
              <p>
                {order.flavour} • {order.unit} × {order.quantity}
              </p>
              {order.branchName && (
                <p className="flex items-center gap-1.5 font-medium text-berry-dark">
                  <MapPin className="w-3.5 h-3.5" />
                  Branch: {order.branchName}
                </p>
              )}
              {order.cakeMessage && (
                <p className="italic text-cocoa">Message: &ldquo;{order.cakeMessage}&rdquo;</p>
              )}
              <p className="flex items-center gap-1.5 pt-1 text-cocoa-muted">
                <Calendar className="w-3.5 h-3.5" />
                {formatDateTime(order.deliveryDate)}
              </p>
            </div>
          </div>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-sm shadow-sm transition-colors"
          >
            <MessageCircle className="w-5 h-5" />
            Open Order in WhatsApp
          </a>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-full text-sm font-semibold text-cocoa-light hover:bg-cream transition"
          >
            Back to Menu
          </button>
        </div>
      </div>
    </div>
  );
}
