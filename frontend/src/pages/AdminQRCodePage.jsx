import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { QRCodeCanvas } from "qrcode.react";
import { Download, Printer, Copy, Check, CakeSlice, MapPin } from "lucide-react";
import api, { SHOP_NAME, SHOP_TAGLINE } from "../api/client";

export default function AdminQRCodePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [branches, setBranches] = useState([]);
  const [selectedSlug, setSelectedSlug] = useState(searchParams.get("branch") || "");
  const [baseUrl, setBaseUrl] = useState(() => window.location.origin);
  const [copied, setCopied] = useState(false);
  const qrWrapperRef = useRef(null);

  useEffect(() => {
    api
      .get("/branches")
      .then(({ data }) => setBranches(Array.isArray(data) ? data : []))
      .catch(() => setBranches([]));
  }, []);

  const selectedBranch = useMemo(
    () => branches.find((b) => b.slug === selectedSlug) || null,
    [branches, selectedSlug]
  );

  const menuUrl = useMemo(() => {
    const cleanBase = (baseUrl || window.location.origin).replace(/\/+$/, "");
    return selectedSlug ? `${cleanBase}/?branch=${selectedSlug}` : cleanBase;
  }, [baseUrl, selectedSlug]);

  const handleBranchSelect = (slug) => {
    setSelectedSlug(slug);
    if (slug) {
      setSearchParams({ branch: slug });
    } else {
      setSearchParams({});
    }
  };

  const handleDownload = () => {
    const canvas = qrWrapperRef.current?.querySelector("canvas");
    if (!canvas) return;
    const pngUrl = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = pngUrl;
    const suffix = selectedSlug ? `-${selectedSlug}` : "";
    link.download = `${SHOP_NAME.toLowerCase().replace(/[^a-z0-9]+/g, "-")}${suffix}-qr-menu.png`;
    link.click();
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(menuUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="space-y-6">
      <div className="no-print">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-cocoa">
          Shop QR Code Poster
        </h1>
        <p className="text-sm text-cocoa-muted mt-0.5">
          Print this poster for your bakery counter or download the QR for Instagram &amp; WhatsApp.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Controls */}
        <div className="no-print bg-white rounded-3xl border border-biscuit shadow-card p-6 space-y-5">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-cocoa-muted mb-1.5">
              Select Branch
            </label>
            <select
              value={selectedSlug}
              onChange={(e) => handleBranchSelect(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-biscuit text-sm font-medium focus:outline-none focus:ring-2 focus:ring-berry/25 focus:border-berry"
            >
              <option value="">Main Menu (No specific branch)</option>
              {branches.map((b) => (
                <option key={b._id} value={b.slug}>
                  {b.name} ({b.slug}) — +{b.whatsappNumber}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-cocoa-muted mb-1.5">
              App Base URL
            </label>
            <input
              type="url"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="https://your-bakery.vercel.app"
              className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-biscuit text-sm focus:outline-none focus:ring-2 focus:ring-berry/25 focus:border-berry"
            />
            <p className="text-xs text-cocoa-muted mt-1.5">
              Tip: Replace this with your live Vercel domain before printing posters.
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-cocoa-muted mb-1.5">
              Generated QR URL
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                value={menuUrl}
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-cream/70 border border-biscuit text-xs font-mono text-cocoa"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="px-3.5 py-2.5 rounded-xl bg-cream border border-biscuit text-cocoa hover:border-berry/40 transition"
                aria-label="Copy menu URL"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-sage" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={handleDownload}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-berry hover:bg-berry-dark text-white text-sm font-bold shadow-sm transition"
            >
              <Download className="w-4 h-4" />
              Download QR PNG
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-cocoa hover:bg-cocoa-light text-cream text-sm font-bold shadow-sm transition"
            >
              <Printer className="w-4 h-4" />
              Print Poster
            </button>
          </div>
        </div>

        {/* Printable Poster Card */}
        <div className="print-only-poster bg-white rounded-3xl border border-biscuit shadow-soft p-8 sm:p-10 text-center max-w-sm w-full mx-auto">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-berry text-white flex items-center justify-center shadow-sm mb-3">
            <CakeSlice className="w-6 h-6" />
          </div>
          <h2 className="font-display text-2xl font-bold text-cocoa">{SHOP_NAME}</h2>
          {selectedBranch && (
            <div className="inline-flex items-center gap-1 mt-2 px-3 py-1 rounded-full bg-berry-soft border border-berry/25 text-berry-dark text-xs font-bold">
              <MapPin className="w-3.5 h-3.5" />
              {selectedBranch.name}
            </div>
          )}
          <p className="text-xs text-cocoa-light mt-1.5">
            {selectedBranch?.address || SHOP_TAGLINE}
          </p>

          <div
            ref={qrWrapperRef}
            className="inline-flex p-4 mt-6 rounded-2xl bg-cream border-2 border-biscuit"
          >
            <QRCodeCanvas
              value={menuUrl || "https://example.com"}
              size={210}
              bgColor="#FDF8F3"
              fgColor="#2C1D18"
              level="H"
              includeMargin={false}
            />
          </div>

          <p className="font-display text-lg font-bold text-cocoa mt-6">
            Scan to Browse &amp; Order
          </p>
          <p className="text-xs text-cocoa-muted mt-1">
            No app needed • Instant WhatsApp order confirmation
          </p>
        </div>
      </div>
    </div>
  );
}
