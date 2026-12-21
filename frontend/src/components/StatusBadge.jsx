const ORDER_STYLES = {
  Pending: "bg-amber-50 text-amber-800 border-amber-200",
  Confirmed: "bg-sky-50 text-sky-800 border-sky-200",
  Delivered: "bg-emerald-50 text-emerald-800 border-emerald-200",
  Cancelled: "bg-stone-100 text-stone-600 border-stone-200",
};

const PAYMENT_STYLES = {
  Pending: "bg-rose-50 text-rose-800 border-rose-200",
  "Advance Paid": "bg-amber-50 text-amber-800 border-amber-200",
  Received: "bg-emerald-50 text-emerald-800 border-emerald-200",
};

export function OrderStatusBadge({ status }) {
  const style = ORDER_STYLES[status] || ORDER_STYLES.Pending;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${style}`}>
      {status}
    </span>
  );
}

export function PaymentStatusBadge({ status }) {
  const style = PAYMENT_STYLES[status] || PAYMENT_STYLES.Pending;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${style}`}>
      {status}
    </span>
  );
}

export function StockBadge({ inStock }) {
  return inStock ? (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-sage-soft text-sage border border-emerald-200/70">
      <span className="w-1.5 h-1.5 rounded-full bg-sage" />
      Available
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-stone-100 text-stone-600 border border-stone-200">
      <span className="w-1.5 h-1.5 rounded-full bg-stone-400" />
      Unavailable
    </span>
  );
}
