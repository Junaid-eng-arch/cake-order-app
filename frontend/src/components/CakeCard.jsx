import { Plus } from "lucide-react";
import { formatINR, getOptimizedImageUrl, getStartingPrice } from "../utils/format";

export default function CakeCard({ cake, onSelect }) {
  const startingPrice = getStartingPrice(cake.pricing);
  const flavourPreview = cake.flavours?.slice(0, 2).join(" • ");
  const extraFlavours = Math.max(0, (cake.flavours?.length || 0) - 2);

  return (
    <button
      type="button"
      onClick={() => cake.inStock && onSelect(cake)}
      disabled={!cake.inStock}
      className={`group text-left bg-white rounded-2xl overflow-hidden border border-biscuit shadow-card transition-all duration-200 flex flex-col ${
        cake.inStock
          ? "hover:shadow-soft hover:-translate-y-0.5 active:scale-[0.99] cursor-pointer"
          : "opacity-75 cursor-not-allowed"
      }`}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-blush">
        <img
          src={getOptimizedImageUrl(cake.image, 600)}
          alt={cake.name}
          loading="lazy"
          decoding="async"
          className={`w-full h-full object-cover transition-transform duration-500 ${
            cake.inStock ? "group-hover:scale-105" : "grayscale-[45%]"
          }`}
        />
        <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-white/90 backdrop-blur-sm text-[11px] font-semibold text-cocoa shadow-sm">
          {cake.category}
        </span>

        {!cake.inStock && (
          <div className="absolute inset-0 bg-cocoa/35 flex items-center justify-center">
            <span className="px-3 py-1 rounded-full bg-white text-cocoa text-xs font-bold tracking-wide uppercase shadow">
              Unavailable
            </span>
          </div>
        )}
      </div>

      <div className="p-3 sm:p-4 flex flex-col flex-1">
        <h3 className="font-display font-semibold text-[15px] sm:text-base text-cocoa leading-snug line-clamp-1">
          {cake.name}
        </h3>

        <p className="text-xs text-cocoa-muted mt-1 line-clamp-1">
          {flavourPreview}
          {extraFlavours > 0 ? ` +${extraFlavours}` : ""}
        </p>

        <div className="mt-auto pt-3 flex items-center justify-between gap-2">
          <div>
            <span className="block text-[10px] uppercase tracking-wider font-semibold text-cocoa-muted">
              From
            </span>
            <span className="text-base sm:text-lg font-bold text-cocoa leading-none">
              {formatINR(startingPrice)}
            </span>
          </div>

          {cake.inStock ? (
            <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-berry text-white text-xs font-semibold group-hover:bg-berry-dark transition-colors shadow-sm">
              <Plus className="w-3.5 h-3.5" />
              Order
            </span>
          ) : (
            <span className="text-xs font-medium text-stone-500">Sold out</span>
          )}
        </div>
      </div>
    </button>
  );
}
