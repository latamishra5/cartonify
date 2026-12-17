import { TOONIFY_STYLES } from "../data/styles.js";

export default function StyleSelector({ selected, onChange }) {
  return (
    <div className="grid grid-cols-2 gap-2.5">
      {TOONIFY_STYLES.map((style) => {
        const active = selected === style.value;
        return (
          <button
            key={style.value}
            type="button"
            onClick={() => onChange(style.value)}
            className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition ${
              active
                ? "border-[#6f42e8] bg-[#f7f2ff] shadow-md shadow-purple-100"
                : "border-[#ebe6f6] bg-white hover:border-[#b9a7f5]"
            }`}
          >
            <img
              src={style.sampleUrl}
              alt={style.title}
              className="h-10 w-10 shrink-0 rounded-lg object-cover"
              loading="lazy"
            />
            <div className="min-w-0">
              <span className="block truncate text-xs font-bold">{style.title}</span>
              <span className="block truncate text-[10px] text-toon-muted">{style.category}</span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
