import { CheckCircle, UploadCloud } from "lucide-react";

export default function UploadBox({ file, onFileChange }) {
  const sizeMb = file ? (file.size / (1024 * 1024)).toFixed(2) : null;

  return (
    <div>
      <label className="flex cursor-pointer items-center gap-3.5 rounded-2xl border border-dashed border-[#8d5cff] bg-[#fbfaff] px-4 py-3.5 transition hover:bg-[#f4efff]">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#f1ecff] text-[#6f42e8]">
          <UploadCloud className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <span className="block text-xs font-bold text-[#170545]">
            Click to upload or drag &amp; drop
          </span>
          <span className="block text-[11px] text-toon-muted">JPG, PNG, WEBP (Max. 10 MB)</span>
        </div>
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(event) => onFileChange(event.target.files?.[0] || null)}
        />
      </label>

      {file && (
        <div className="mt-2.5 flex items-center justify-between rounded-xl border border-[#ebe6f6] bg-white px-3 py-2">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-[#170545]">{file.name}</p>
            <p className="text-[11px] text-toon-muted">{sizeMb} MB</p>
          </div>
          <CheckCircle className="h-4 w-4 shrink-0 text-emerald-500" />
        </div>
      )}
    </div>
  );
}
