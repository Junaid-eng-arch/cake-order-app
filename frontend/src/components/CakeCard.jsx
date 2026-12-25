import { useState } from "react";
import { Plus, CakeSlice } from "lucide-react";
import {
  formatINR,
  getOptimizedImageUrl,
  getResponsiveImageSrcSet,
  getStartingPrice,
} from "../utils/format";

export default function CakeCard({ cake, onSelect, priority = false, highPriority = false }) {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  const startingPrice = getStartingPrice(cake.pricing);
  const flavourPreview = cake.flavours?.slice(0, 2).join(" • ");
  const extraFlavours = Math.max(0, (cake.flavours?.length || 0) - 2);
  const srcSet = getResponsiveImageSrcSet(cake.image, [320, 480, 640]);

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
        {!loaded && !errored && (
          <div className="absolute inset-0 bg-gradient-to-br from-blush via-cream to-biscuit/70 animate-pulse" />
        )}

        {errored ? (
          <div className="w-full h-full flex items-center justify-center text-berry/40">
            <CakeSlice className="w-10 h-10" />
          </div>
        ) : (
          <img
            src={getOptimizedImageUrl(cake.image, 480)}
            srcSet={srcSet}
            sizes="(max-width: 767px) 50vw, 320px"
            alt={cake.name}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            {...(highPriority ? { fetchpriority: "high" } : {})}
            onLoad={() => setLoaded(true)}
            onError={() => setErrored(true)}
            className={`w-full h-full object-cover transition-all duration-500 ${
              loaded ? "opacity-100" : "opacity-0"
            } ${cake.inStock ? "group-hover:scale-105" : "grayscale-[45%]"}`}
          />
        )}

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
