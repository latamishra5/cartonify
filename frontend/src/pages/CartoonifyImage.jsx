import { useState } from "react";
import { Gauge, ImageUp, SlidersHorizontal, Sparkles, Wand2, Zap } from "lucide-react";

import {
  APPWRITE_CONFIG,
  executeFunction,
  getFileDownloadUrl,
  getFilePreviewUrl,
  ID,
  Permission,
  Role,
  storage
} from "../api/appwrite.js";
import { useAuth } from "../context/AuthContext.jsx";
import ImagePreview from "../components/ImagePreview.jsx";
import PaymentCard from "../components/PaymentCard.jsx";
import StyleSelector from "../components/StyleSelector.jsx";
import UploadBox from "../components/UploadBox.jsx";

import { ORIGINAL_SAMPLE_URL, STYLE_MAP, TOONIFY_STYLES } from "../data/styles.js";

export default function CartoonifyImage() {
  const { user } = useAuth();
  const [file, setFile] = useState(null);
  const [uploaded, setUploaded] = useState(null);
  const [style, setStyle] = useState("Classic Cartoon");
  const [settings, setSettings] = useState({
    edge: 70,
    vibrance: 80,
    smoothing: 60
  });
  const [creation, setCreation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const selectedStyle = STYLE_MAP[style] || TOONIFY_STYLES[0];

  const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
  const MAX_FILE_BYTES = 10 * 1024 * 1024;

  const handleFileChange = (nextFile) => {
    setError("");
    if (!nextFile) {
      setFile(null);
      return;
    }
    if (!ALLOWED_MIME_TYPES.has(nextFile.type)) {
      setError("Only JPG, PNG, and WEBP images are allowed.");
      return;
    }
    if (nextFile.size > MAX_FILE_BYTES) {
      setError("Image size must be 10 MB or less.");
      return;
    }
    setFile(nextFile);
  };

  const cartoonify = async () => {
    if (!file) return;
    setLoading(true);
    setError("");
    try {
      let upload = uploaded;
      if (!upload || upload.originalFileName !== file.name) {
        const storedFile = await storage.createFile(
          APPWRITE_CONFIG.bucketId,
          ID.unique(),
          file,
          [Permission.read(Role.user(user.id))]
        );
        upload = { fileId: storedFile.$id, originalFileName: file.name };
        setUploaded(upload);
      }

      const result = await executeFunction("cartoonify", {
        originalFileId: upload.fileId,
        style,
        settings
      });

      setCreation({
        creationId: result.creationId,
        style: result.style,
        originalFileId: result.originalFileId,
        outputFileId: result.outputFileId,
        originalUrl: getFilePreviewUrl(result.originalFileId),
        cartoonUrl: getFilePreviewUrl(result.outputFileId),
        downloadUrl: getFileDownloadUrl(result.outputFileId),
        downloadUnlocked: Boolean(result.downloadUnlocked)
      });
    } catch (err) {
      setError(err.message || "Unable to cartoonify image.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setFile(null);
    setUploaded(null);
    setCreation(null);
    setError("");
  };

  const markPaid = (paymentResult) => {
    setCreation((current) => {
      if (!current) return current;
      const unlockedFileId = paymentResult?.outputFileId || current.outputFileId;
      return {
        ...current,
        outputFileId: unlockedFileId,
        cartoonUrl: getFilePreviewUrl(unlockedFileId),
        downloadUrl: getFileDownloadUrl(unlockedFileId),
        downloadUnlocked: true
      };
    });
  };

  return (
    <div>
      <div className="mb-5 flex flex-col justify-between gap-4 xl:flex-row xl:items-end">
        <div>
          <div className="mb-3 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#6f42e8] shadow-soft">
              <Sparkles className="h-3.5 w-3.5" />
              2025 Studio
            </span>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#fff4d6] px-3 py-1 text-xs font-bold text-[#7a4d00]">
              <Zap className="h-3.5 w-3.5" />
              Fast preview
            </span>
          </div>
          <h1 className="text-3xl font-black">Cartoonify Image</h1>
          <p className="mt-2 text-toon-muted">Upload a photo, choose a style, tune the look, and export a clean cartoon image.</p>
        </div>
        <div className="hidden rounded-xl bg-[linear-gradient(135deg,#fff,#efe8ff)] px-5 py-3 text-sm font-bold text-[#6f42e8] shadow-soft md:block">
          Razorpay demo flow enabled
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
        <section className="card p-5">
          <h2 className="flex items-center gap-2 font-black">
            <ImageUp className="h-4 w-4 text-[#6f42e8]" />
            1. Upload Image
          </h2>
          <div className="mt-4">
            <UploadBox file={file} onFileChange={handleFileChange} />
          </div>

          <h2 className="mt-6 flex items-center gap-2 font-black">
            <Wand2 className="h-4 w-4 text-[#6f42e8]" />
            2. Choose Style
          </h2>
          <div className="mt-4">
            <StyleSelector selected={style} onChange={setStyle} />
          </div>
          <div className="mt-3 flex items-center gap-3 rounded-xl border border-[#ebe6f6] bg-[#fbfaff] p-3">
            <img
              src={selectedStyle.sampleUrl}
              alt={selectedStyle.title}
              className="h-12 w-12 shrink-0 rounded-lg object-cover"
            />
            <div>
              <p className="text-sm font-bold">{selectedStyle.title}</p>
              <p className="mt-0.5 text-xs text-toon-muted">{selectedStyle.copy}</p>
            </div>
          </div>

          <h2 className="mt-6 flex items-center gap-2 font-black">
            <SlidersHorizontal className="h-4 w-4 text-[#6f42e8]" />
            3. Adjust Settings
          </h2>
          <div className="mt-3 space-y-3 text-sm">
            <SettingSlider label="Edge Intensity" value={settings.edge} onChange={(edge) => setSettings((current) => ({ ...current, edge }))} />
            <SettingSlider label="Color Vibrance" value={settings.vibrance} onChange={(vibrance) => setSettings((current) => ({ ...current, vibrance }))} />
            <SettingSlider label="Smoothing" value={settings.smoothing} onChange={(smoothing) => setSettings((current) => ({ ...current, smoothing }))} />
          </div>

          {error && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <button onClick={cartoonify} disabled={!file || loading} className="gradient-button mt-6 inline-flex w-full items-center justify-center gap-2 disabled:opacity-60">
            {loading ? (
              <>
                <Gauge className="h-4 w-4 animate-pulse" />
                Processing...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Cartoonize Image
              </>
            )}
          </button>
        </section>

        <section className="card p-5">
          <ImagePreview originalUrl={creation?.originalUrl} cartoonUrl={creation?.cartoonUrl} onReset={reset} />
        </section>
      </div>

      <PaymentCard creation={creation} onPaymentSuccess={markPaid} />
      <ExploreMore selectedStyle={style} onSelectStyle={setStyle} />
    </div>
  );
}

function SettingSlider({ label, value, onChange }) {
  return (
    <div>
      <label className="flex items-center justify-between">
        <span>{label}</span>
        <span className="rounded-full bg-[#f1ecff] px-2 py-0.5 text-xs font-bold text-[#6f42e8]">{value}%</span>
      </label>
      <input
        type="range"
        min="0"
        max="100"
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-2 w-full accent-[#6f42e8]"
      />
    </div>
  );
}

function ExploreMore({ selectedStyle, onSelectStyle }) {
  return (
    <section className="card mt-6 p-5">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h3 className="font-black">Style Gallery — See What Each Filter Looks Like</h3>
          <p className="text-xs text-toon-muted">Click any style below to select it. All previews are generated from the same sample photo.</p>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-[#ebe6f6] bg-[#fbfaff] px-3 py-1.5">
          <img src={ORIGINAL_SAMPLE_URL} alt="Original sample" className="h-8 w-8 rounded-lg object-cover" />
          <span className="text-xs font-bold text-toon-muted">Original Photo</span>
        </div>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
        {TOONIFY_STYLES.map((item) => {
          const active = selectedStyle === item.value;
          return (
            <button
              key={item.value}
              type="button"
              onClick={() => onSelectStyle(item.value)}
              className={`rounded-xl border p-3 text-left transition ${
                active
                  ? "border-[#6f42e8] bg-[#f7f2ff] shadow-md shadow-purple-100"
                  : "border-[#ebe6f6] bg-white hover:border-[#b9a7f5]"
              }`}
            >
              <img
                src={item.sampleUrl}
                alt={item.title}
                className="aspect-square w-full rounded-xl object-cover"
                loading="lazy"
              />
              <p className="mt-2.5 text-sm font-bold">{item.title}</p>
              <p className="mt-0.5 text-xs text-toon-muted">{item.copy}</p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
