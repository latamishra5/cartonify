import { CheckCircle, UploadCloud } from "lucide-react";

export default function UploadBox({ file, onFileChange }) {
  const sizeMb = file ? (file.size / (1024 * 1024)).toFixed(2) : null;

  return (
    <div>
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-[#8d5cff] bg-[#fbfaff] p-7 text-center transition hover:bg-[#f5f0ff]">
        <UploadCloud className="h-10 w-10 text-[#6f42e8]" />
        <span className="mt-3 text-sm font-medium">Click to upload or drag & drop</span>
        <span className="mt-1 text-xs text-toon-muted">JPG, PNG, WEBP (Max. 10MB)</span>
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(event) => onFileChange(event.target.files?.[0] || null)}
        />
      </label>

      {file && (
        <div className="mt-4 flex items-center justify-between rounded-xl border border-[#ebe6f6] bg-white p-3">
          <div>
            <p className="text-sm font-semibold">{file.name}</p>
            <p className="text-xs text-toon-muted">{sizeMb} MB</p>
          </div>
          <CheckCircle className="h-5 w-5 text-emerald-500" />
        </div>
      )}
    </div>
  );
}
