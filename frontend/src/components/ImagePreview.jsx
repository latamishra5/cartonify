import { useState } from "react";
import {
  Columns2,
  Image as ImageIcon,
  Lock,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  UploadCloud
} from "lucide-react";

import { assetUrl } from "../api/client.js";

import { ORIGINAL_SAMPLE_URL } from "../data/styles.js";

export default function ImagePreview({
  originalUrl,
  cartoonUrl,
  localPreviewUrl,
  loading,
  styleName,
  selectedSampleUrl,
  onUseSample,
  onReset
}) {
  const [viewMode, setViewMode] = useState("split");
  const [splitPos, setSplitPos] = useState(50);

  if (!originalUrl || !cartoonUrl) {
    if (localPreviewUrl) {
      return (
        <div className="flex h-full flex-col justify-between">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-toon-ink">
              <ImageIcon className="h-4 w-4 text-[#6f42e8]" />
              Ready to Transform ({styleName})
            </div>
            <button
              type="button"
              onClick={onReset}
              className="rounded-lg border border-[#e6e1f2] px-3 py-1.5 text-xs font-bold text-toon-muted hover:border-[#8d5cff] hover:text-[#6f42e8]"
            >
              <RotateCcw className="mr-1.5 inline h-3.5 w-3.5" />
              Clear
            </button>
          </div>

          <div className="relative grid min-h-[420px] place-items-center overflow-hidden rounded-2xl border border-[#ece7f6] bg-[#f4f1fc] p-4">
            <img
              src={localPreviewUrl}
              alt="Uploaded preview"
              className="max-h-[460px] w-full rounded-xl object-contain"
            />
            {loading && (
              <div className="absolute inset-0 grid place-items-center bg-[#170545]/60 backdrop-blur-sm">
                <div className="rounded-2xl bg-white px-6 py-5 text-center shadow-2xl">
                  <Sparkles className="mx-auto h-8 w-8 animate-spin text-[#6f42e8]" />
                  <p className="mt-3 text-sm font-black text-[#170545]">Applying {styleName}...</p>
                  <p className="mt-1 text-xs text-toon-muted">
                    Uploading image &amp; running OpenCV pipeline
                  </p>
                </div>
              </div>
            )}
          </div>

          <p className="mt-3 text-xs text-toon-muted">
            Click <strong>Cartoonize Image</strong> on the left to generate your preview.
          </p>
        </div>
      );
    }

    return (
      <div className="grid min-h-[460px] place-items-center rounded-2xl border border-dashed border-[#d8cdfa] bg-[#fbfaff] p-8 text-center">
        <div className="max-w-md">
          <div className="mx-auto flex items-center justify-center gap-3">
            <img
              src={ORIGINAL_SAMPLE_URL}
              alt="Sample original"
              className="h-20 w-20 rounded-2xl border border-[#e6e1f2] object-cover shadow-sm"
            />
            <span className="text-lg font-black text-[#6f42e8]">→</span>
            <img
              src={selectedSampleUrl || "/samples/classic-cartoon.jpg"}
              alt={`Sample ${styleName}`}
              className="h-24 w-24 rounded-2xl border-2 border-[#6f42e8] object-cover shadow-md transition"
            />
          </div>
          <p className="mt-5 text-xl font-black text-[#170545]">
            Preview: {styleName}
          </p>
          <p className="mt-2 text-sm text-toon-muted">
            Pick any JPG, PNG, or WEBP on the left, choose a style, and compare the result
            side-by-side here.
          </p>
          {onUseSample && (
            <button
              type="button"
              onClick={onUseSample}
              className="mt-5 inline-flex items-center gap-2 rounded-xl border border-[#8d5cff] bg-white px-4 py-2.5 text-xs font-bold text-[#6f42e8] transition hover:bg-[#f4efff]"
            >
              <Sparkles className="h-4 w-4" />
              Try with Sample Photo
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f4efff] px-3 py-1 text-xs font-bold text-[#6f42e8]">
            <Sparkles className="h-3.5 w-3.5" />
            {styleName}
          </span>
          <span className="text-xs font-semibold text-toon-muted">
            {viewMode === "split" ? "Drag slider to compare" : "Side-by-side view"}
          </span>
        </div>

        <div className="flex items-center gap-1.5 rounded-xl border border-[#ece7f6] bg-[#fbfaff] p-1">
          <button
            type="button"
            onClick={() => setViewMode("split")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              viewMode === "split" ? "bg-[#6f42e8] text-white" : "text-toon-muted hover:text-[#170545]"
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Split Slider
          </button>
          <button
            type="button"
            onClick={() => setViewMode("side")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              viewMode === "side" ? "bg-[#6f42e8] text-white" : "text-toon-muted hover:text-[#170545]"
            }`}
          >
            <Columns2 className="h-3.5 w-3.5" />
            Side-by-Side
          </button>
        </div>
      </div>

      {viewMode === "split" ? (
        <div className="relative h-[300px] w-full overflow-hidden rounded-2xl border border-[#ece7f6] bg-[#f4f1fc] sm:h-[380px] lg:h-[440px]">
          <img
            src={assetUrl(cartoonUrl)}
            alt="Cartoonized"
            className="h-full w-full object-contain"
          />
          {loading && (
            <div className="absolute inset-0 z-10 grid place-items-center bg-[#170545]/55 backdrop-blur-sm">
              <div className="rounded-2xl bg-white px-5 py-4 text-center shadow-2xl">
                <Sparkles className="mx-auto h-7 w-7 animate-spin text-[#6f42e8]" />
                <p className="mt-2 text-xs font-black text-[#170545]">Applying {styleName}...</p>
              </div>
            </div>
          )}
          <div
            className="absolute inset-0 overflow-hidden"
            style={{ clipPath: `inset(0 ${100 - splitPos}% 0 0)` }}
          >
            <img
              src={assetUrl(originalUrl)}
              alt="Original"
              className="h-full w-full object-contain"
            />
          </div>

          <div
            className="pointer-events-none absolute inset-y-0 w-0.5 bg-[#6f42e8] shadow"
            style={{ left: `${splitPos}%` }}
          >
            <div className="absolute left-1/2 top-1/2 grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-[#d8cdfa] bg-white text-xs font-black text-[#6f42e8] shadow-lg">
              ↔
            </div>
          </div>

          <span className="pointer-events-none absolute bottom-3 left-3 rounded-lg bg-black/65 px-2.5 py-1 text-[11px] font-bold text-white">
            Original
          </span>
          <span className="pointer-events-none absolute bottom-3 right-3 rounded-lg bg-[#6f42e8]/90 px-2.5 py-1 text-[11px] font-bold text-white">
            {styleName}
          </span>

          <input
            type="range"
            min="5"
            max="95"
            value={splitPos}
            onChange={(event) => setSplitPos(Number(event.target.value))}
            aria-label="Compare original and cartoonized image"
            className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
          />
        </div>
      ) : (
        <div className="relative grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-[#ece7f6] bg-[#f4f1fc] p-3">
            <div className="mb-2 flex items-center gap-2 text-xs font-bold text-toon-ink">
              <ImageIcon className="h-3.5 w-3.5 text-[#6f42e8]" />
              Original Image
            </div>
            <img
              src={assetUrl(originalUrl)}
              alt="Original"
              className="h-[260px] w-full rounded-xl object-contain sm:h-[320px] lg:h-[360px]"
            />
          </div>
          <div className="rounded-2xl border border-[#ece7f6] bg-[#f4f1fc] p-3">
            <div className="mb-2 flex items-center gap-2 text-xs font-bold text-toon-ink">
              <Sparkles className="h-3.5 w-3.5 text-[#6f42e8]" />
              Cartoonized Preview
            </div>
            <img
              src={assetUrl(cartoonUrl)}
              alt="Cartoonized"
              className="h-[260px] w-full rounded-xl object-contain sm:h-[320px] lg:h-[360px]"
            />
          </div>
          {loading && (
            <div className="absolute inset-0 z-10 grid place-items-center rounded-2xl bg-[#170545]/55 backdrop-blur-sm">
              <div className="rounded-2xl bg-white px-5 py-4 text-center shadow-2xl">
                <Sparkles className="mx-auto h-7 w-7 animate-spin text-[#6f42e8]" />
                <p className="mt-2 text-xs font-black text-[#170545]">Applying {styleName}...</p>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="mt-4 flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center">
        <p className="text-xs text-toon-muted">
          Watermarked preview shown above. Unlock full-resolution HD PNG below.
        </p>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onReset}
            className="rounded-xl border border-[#8d5cff] px-4 py-2.5 text-xs font-bold text-[#6f42e8] transition hover:bg-[#f7f2ff]"
          >
            <RotateCcw className="mr-1.5 inline h-3.5 w-3.5" />
            New Photo
          </button>
          <span className="inline-flex items-center rounded-xl bg-[#f1ecff] px-3.5 py-2.5 text-xs font-bold text-[#6f42e8]">
            <Lock className="mr-1.5 h-3.5 w-3.5" />
            HD unlocked after payment
          </span>
        </div>
      </div>
    </div>
  );
}
