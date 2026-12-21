import { useEffect, useState } from "react";
import { Gauge, ImageUp, Sparkles, Wand2 } from "lucide-react";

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
import ImagePreview from "../components/ImagePreview.jsx";
import PaymentCard from "../components/PaymentCard.jsx";
import StyleSelector from "../components/StyleSelector.jsx";
import UploadBox from "../components/UploadBox.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { ORIGINAL_SAMPLE_URL, STYLE_MAP, TOONIFY_STYLES } from "../data/styles.js";
import { resizeImageIfNeeded } from "../utils/imageResize.js";

const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const DEFAULT_SETTINGS = { edge: 70, vibrance: 80, smoothing: 60 };

export default function CartoonifyImage() {
  const { user } = useAuth();
  const [file, setFile] = useState(null);
  const [localPreviewUrl, setLocalPreviewUrl] = useState("");
  const [uploaded, setUploaded] = useState(null);
  const [style, setStyle] = useState("Classic Cartoon");
  const [resultsByStyle, setResultsByStyle] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!file) {
      setLocalPreviewUrl("");
      return undefined;
    }
    const url = URL.createObjectURL(file);
    setLocalPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const selectedStyle = STYLE_MAP[style] || TOONIFY_STYLES[0];
  const creation = resultsByStyle[style] || null;
  const cachedStyles = Object.keys(resultsByStyle);
  const hasCartoonizedOnce = cachedStyles.length > 0;

  const handleFileChange = async (nextFile) => {
    setError("");
    if (!nextFile) {
      setFile(null);
      setUploaded(null);
      setResultsByStyle({});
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
    try {
      const { file: optimizedFile } = await resizeImageIfNeeded(nextFile, 1600, 0.9);
      setFile(optimizedFile);
      setUploaded(null);
      setResultsByStyle({});
    } catch {
      setFile(nextFile);
      setUploaded(null);
      setResultsByStyle({});
    }
  };

  const handleUseSample = async () => {
    setError("");
    try {
      const response = await fetch(ORIGINAL_SAMPLE_URL);
      const blob = await response.blob();
      const sampleFile = new File([blob], "sample-portrait.jpg", { type: "image/jpeg" });
      setUploaded(null);
      setResultsByStyle({});
      setFile(sampleFile);
    } catch {
      setError("Unable to load sample photo.");
    }
  };

  const applyStyle = async (targetStyle) => {
    if (!file || loading) return;

    if (resultsByStyle[targetStyle]) {
      setStyle(targetStyle);
      return;
    }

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
        style: targetStyle,
        settings: DEFAULT_SETTINGS
      });

      const nextCreation = {
        creationId: result.creationId,
        style: result.style,
        originalFileId: result.originalFileId,
        outputFileId: result.outputFileId,
        originalUrl: getFilePreviewUrl(result.originalFileId),
        cartoonUrl: getFilePreviewUrl(result.outputFileId),
        downloadUrl: getFileDownloadUrl(result.outputFileId),
        downloadUnlocked: Boolean(result.downloadUnlocked)
      };

      setResultsByStyle((prev) => ({ ...prev, [targetStyle]: nextCreation }));
    } catch (err) {
      setError(err.message || "Unable to cartoonify image.");
    } finally {
      setLoading(false);
    }
  };

  const handleStyleSelect = (nextStyle) => {
    setStyle(nextStyle);
    if (hasCartoonizedOnce && file) {
      applyStyle(nextStyle);
    }
  };

  const reset = () => {
    setFile(null);
    setUploaded(null);
    setResultsByStyle({});
    setError("");
  };

  const markPaid = (paymentResult) => {
    setResultsByStyle((prev) => {
      const current = prev[style];
      if (!current) return prev;
      const unlockedFileId = paymentResult?.outputFileId || current.outputFileId;
      return {
        ...prev,
        [style]: {
          ...current,
          outputFileId: unlockedFileId,
          cartoonUrl: getFilePreviewUrl(unlockedFileId),
          downloadUrl: getFileDownloadUrl(unlockedFileId),
          downloadUnlocked: true
        }
      };
    });
  };

  return (
    <div>
      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-black text-[#170545] sm:text-3xl">Toonify Studio</h1>
          <p className="mt-1 text-sm text-toon-muted">
            {hasCartoonizedOnce
              ? "Click any style on the left to switch filters instantly on your uploaded photo."
              : "Upload a photo, choose a style, and click Cartoonize Image."}
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold text-[#6f42e8]">
          <span className="rounded-full bg-[#f4efff] px-3 py-1.5">10 Styles Ready</span>
          <span className="rounded-full bg-[#fff4d6] px-3 py-1.5 text-[#7a4d00]">Max 10 MB</span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[350px_1fr] xl:grid-cols-[380px_1fr]">
        <section className="card p-4 sm:p-5">
          <h2 className="flex items-center gap-2 text-xs font-black uppercase tracking-wide text-[#170545]">
            <ImageUp className="h-4 w-4 text-[#6f42e8]" />
            1. Upload Image
          </h2>
          <div className="mt-3">
            <UploadBox file={file} onFileChange={handleFileChange} />
          </div>

          <div className="mt-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-xs font-black uppercase tracking-wide text-[#170545]">
              <Wand2 className="h-4 w-4 text-[#6f42e8]" />
              2. Choose Style
            </h2>
            {hasCartoonizedOnce && (
              <span className="text-[11px] font-bold text-emerald-700">
                Click any filter to apply
              </span>
            )}
          </div>
          <div className="mt-2.5">
            <StyleSelector
              selected={style}
              onChange={handleStyleSelect}
              cachedStyles={cachedStyles}
              disabled={loading}
            />
          </div>

          {error && (
            <p className="mt-3 rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700">
              {error}
            </p>
          )}
          <button
            onClick={() => applyStyle(style)}
            disabled={!file || loading}
            className="gradient-button mt-4 inline-flex w-full items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Gauge className="h-4 w-4 animate-pulse" />
                Applying {style}...
              </>
            ) : creation ? (
              <>
                <Sparkles className="h-4 w-4" />
                Applied: {style}
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Cartoonize Image
              </>
            )}
          </button>
        </section>

        <div className="min-w-0 space-y-5">
          <section className="card p-4 sm:p-5">
            <ImagePreview
              originalUrl={creation?.originalUrl}
              cartoonUrl={creation?.cartoonUrl}
              localPreviewUrl={localPreviewUrl}
              loading={loading}
              styleName={creation?.style || selectedStyle.title}
              selectedSampleUrl={selectedStyle.sampleUrl}
              onUseSample={handleUseSample}
              onReset={reset}
            />
          </section>
          <PaymentCard creation={creation} onPaymentSuccess={markPaid} />
        </div>
      </div>
    </div>
  );
}
