import { ArrowLeftRight, Image as ImageIcon, Lock, RotateCcw, Sparkles } from "lucide-react";

import { assetUrl } from "../api/client.js";

export default function ImagePreview({ originalUrl, cartoonUrl, onReset }) {
  if (!originalUrl || !cartoonUrl) {
    return (
      <div className="grid min-h-[430px] place-items-center rounded-xl border border-dashed border-[#d8cdfa] bg-[#fbfaff] text-center">
        <div>
          <p className="text-xl font-black">Upload an image to preview output</p>
          <p className="mt-2 text-sm text-toon-muted">Original and cartoonized images will appear side-by-side.</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="relative grid gap-4 lg:grid-cols-2">
        <div>
          <div className="mb-3 flex items-center gap-2 font-bold text-toon-ink">
            <ImageIcon className="h-4 w-4 text-[#6f42e8]" />
            Original Image
          </div>
          <img src={assetUrl(originalUrl)} alt="Original" className="aspect-[4/3] w-full rounded-xl object-cover" />
        </div>
        <div>
          <div className="mb-3 flex items-center gap-2 font-bold text-toon-ink">
            <Sparkles className="h-4 w-4 text-[#6f42e8]" />
            Cartoonized Image
          </div>
          <img src={assetUrl(cartoonUrl)} alt="Cartoonized" className="aspect-[4/3] w-full rounded-xl object-cover" />
        </div>
        <div className="absolute left-1/2 top-1/2 hidden h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-[#d8cdfa] bg-white text-[#6f42e8] shadow-lg lg:grid">
          <ArrowLeftRight className="h-5 w-5" />
        </div>
      </div>
      <div className="mt-4 flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center">
        <p className="text-sm text-toon-muted">Preview your cartoonized image. Download it after payment.</p>
        <div className="flex gap-3">
          <button onClick={onReset} className="rounded-xl border border-[#8d5cff] px-5 py-3 text-sm font-bold text-[#6f42e8]">
            <RotateCcw className="mr-2 inline h-4 w-4" />
            Reset
          </button>
          <span className="inline-flex items-center rounded-xl bg-[#f1ecff] px-4 py-3 text-xs font-bold text-[#6f42e8]">
            <Lock className="mr-2 h-3.5 w-3.5" />
            HD unlocked after payment
          </span>
        </div>
      </div>
    </div>
  );
}
