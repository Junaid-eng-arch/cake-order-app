import { useEffect } from "react";
import { CheckCircle2, AlertCircle, X } from "lucide-react";

export default function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(onClose, 3800);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;

  const isError = toast.type === "error";

  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[100] w-[calc(100%-2rem)] max-w-sm animate-slide-up">
      <div
        className={`flex items-center gap-3 px-4 py-3 rounded-2xl shadow-soft border text-sm font-medium ${
          isError
            ? "bg-red-50 border-red-200 text-red-900"
            : "bg-cocoa border-cocoa text-cream"
        }`}
      >
        {isError ? (
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
        ) : (
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-300" />
        )}
        <span className="flex-1">{toast.message}</span>
        <button
          type="button"
          onClick={onClose}
          className="p-0.5 opacity-70 hover:opacity-100 transition"
          aria-label="Dismiss notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
