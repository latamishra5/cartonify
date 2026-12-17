import { Download, Lock, ShieldCheck } from "lucide-react";
import { useState } from "react";

import { executeFunction, getFileDownloadUrl } from "../api/appwrite.js";
import { assetUrl } from "../api/client.js";

export default function PaymentCard({ creation, onPaymentSuccess }) {
  const [loading, setLoading] = useState(false);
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

  if (!creation) return null;

  return (
    <div className="card mt-5 bg-gradient-to-r from-[#fff5d8] to-[#fffaf0] p-5">
      <div className="grid gap-5 lg:grid-cols-[1.5fr_.7fr_1fr] lg:items-center">
        <div className="flex items-center gap-4">
          <div className="grid h-14 w-14 place-items-center rounded-full bg-[#ffe7a8]">
            <Lock className="h-6 w-6 text-[#271446]" />
          </div>
          <div>
            <h3 className="font-black">Download High Quality Image</h3>
            <p className="mt-1 text-sm text-toon-muted">Please complete the payment to download your cartoonized image.</p>
          </div>
        </div>
        <div>
          <p className="text-xs font-bold">Amount</p>
          <p className="text-3xl font-black">Rs. 20.00</p>
        </div>
        <div>
          {creation.downloadUnlocked ? (
            <a
              href={creation.downloadUrl || getFileDownloadUrl(creation.outputFileId) || assetUrl(creation.cartoonUrl)}
              download
              className="gradient-button flex justify-center"
            >
              <Download className="mr-2 h-4 w-4" />
              Download Final Image
            </a>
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
