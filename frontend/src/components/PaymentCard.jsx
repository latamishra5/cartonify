import { Download, Lock, ShieldCheck } from "lucide-react";
import { useState } from "react";

import { executeFunction, getFileDownloadUrl } from "../api/appwrite.js";
import { assetUrl } from "../api/client.js";
import { exportCartoonImage } from "../utils/exportImage.js";

export default function PaymentCard({ creation, onPaymentSuccess }) {
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [format, setFormat] = useState("png");
  const [aspect, setAspect] = useState("original");
  const [error, setError] = useState("");

  const handlePayment = async () => {
    if (!creation?.creationId) return;
    setLoading(true);
    setError("");
    try {
      const order = await executeFunction("create-order", {
        amount: 2000,
        creationId: creation.creationId
      });
      const verify = await executeFunction("verify-payment", {
        orderId: order.orderId,
        creationId: creation.creationId,
        amount: 2000,
        razorpayPaymentId: "pay_demo_success",
        razorpaySignature: "demo_signature"
      });
      onPaymentSuccess?.(verify);
    } catch (err) {
      setError(err.message || "Payment failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    const sourceUrl =
      creation.downloadUrl || getFileDownloadUrl(creation.outputFileId) || assetUrl(creation.cartoonUrl);
    if (!sourceUrl) return;
    setExporting(true);
    setError("");
    try {
      const safeStyle = (creation.style || "toonify").toLowerCase().replace(/\s+/g, "-");
      await exportCartoonImage(sourceUrl, {
        format,
        aspect,
        filename: `toonify-${safeStyle}-${aspect}`
      });
    } catch (err) {
      setError(err.message || "Unable to export image.");
    } finally {
      setExporting(false);
    }
  };

  if (!creation) return null;

  return (
    <div className="card mt-5 bg-gradient-to-r from-[#fff5d8] to-[#fffaf0] p-5">
      <div className="grid gap-5 lg:grid-cols-[1.4fr_.6fr_1.1fr] lg:items-center">
        <div className="flex items-center gap-4">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#ffe7a8]">
            <Lock className="h-5 w-5 text-[#271446]" />
          </div>
          <div>
            <h3 className="font-black text-[#170545]">Download High Quality Image</h3>
            <p className="mt-1 text-xs text-toon-muted sm:text-sm">
              {creation.downloadUnlocked
                ? "Unlocked! Choose format & crop below to download."
                : "Complete payment to unlock full-resolution unwatermarked export."}
            </p>
          </div>
        </div>
        <div>
          <p className="text-xs font-bold">Amount</p>
          <p className="text-2xl font-black sm:text-3xl">Rs. 20.00</p>
        </div>
        <div>
          {creation.downloadUnlocked ? (
            <div className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={format}
                  onChange={(e) => setFormat(e.target.value)}
                  aria-label="Export format"
                  className="rounded-xl border border-[#e6dcc0] bg-white px-3 py-2 text-xs font-bold text-[#170545]"
                >
                  <option value="png">PNG (Lossless)</option>
                  <option value="jpg">JPG (Compact)</option>
                  <option value="webp">WEBP (Web)</option>
                </select>
                <select
                  value={aspect}
                  onChange={(e) => setAspect(e.target.value)}
                  aria-label="Export crop"
                  className="rounded-xl border border-[#e6dcc0] bg-white px-3 py-2 text-xs font-bold text-[#170545]"
                >
                  <option value="original">Original Ratio</option>
                  <option value="square">1:1 Square (DP)</option>
                </select>
              </div>
              <button
                type="button"
                onClick={handleDownload}
                disabled={exporting}
                className="gradient-button flex w-full items-center justify-center text-sm disabled:opacity-70"
              >
                <Download className="mr-2 h-4 w-4" />
                {exporting ? "Exporting..." : `Download ${format.toUpperCase()}`}
              </button>
            </div>
          ) : (
            <button onClick={handlePayment} disabled={loading} className="gradient-button w-full disabled:opacity-70">
              {loading ? "Processing..." : "Proceed to Payment"}
            </button>
          )}
          {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-3 text-xs font-bold text-toon-muted">
        <span className="inline-flex items-center gap-1 text-emerald-700">
          <ShieldCheck className="h-3.5 w-3.5" />
          Demo secure flow
        </span>
        <span>UPI</span>
        <span>VISA</span>
        <span>Mastercard</span>
        <span>RuPay</span>
        <span>Paytm</span>
      </div>
    </div>
  );
}
