import { useState } from "react";
import { Check, Sparkles } from "lucide-react";

import { TOONIFY_STYLES } from "../data/styles.js";

const CATEGORIES = ["All", "Cartoon & Anime", "Sketch & Ink", "Painting & Retro"];

export default function StyleSelector({ selected, onChange, cachedStyles = [], disabled = false }) {
  const [activeCategory, setActiveCategory] = useState("All");

  const visibleStyles =
    activeCategory === "All"
      ? TOONIFY_STYLES
      : TOONIFY_STYLES.filter((item) => item.category === activeCategory);

  return (
    <div>
      {/* Compact category filter pills */}
      <div className="mb-3 flex flex-wrap gap-1.5">
        {CATEGORIES.map((category) => {
          const active = activeCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                active
                  ? "bg-[#170545] text-white shadow-sm"
                  : "bg-[#f4f1fc] text-toon-muted hover:bg-[#ebe4fc] hover:text-[#170545]"
              }`}
            >
              {category === "All" ? "All (10)" : category.split(" & ")[0]}
            </button>
          );
        })}
      </div>

      {/* Visual full-bleed filter cards */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5 lg:grid-cols-2">
        {visibleStyles.map((style) => {
          const active = selected === style.value;
          const isCached = cachedStyles.includes(style.value);

          return (
            <button
              key={style.value}
              type="button"
              disabled={disabled}
              onClick={() => onChange(style.value)}
              className={`group relative h-[78px] overflow-hidden rounded-2xl text-left transition-all duration-200 disabled:cursor-wait disabled:opacity-70 ${
                active
                  ? "ring-2 ring-[#6f42e8] ring-offset-2 shadow-lg shadow-purple-200"
                  : "border border-[#e6e1f2] hover:-translate-y-0.5 hover:border-[#8d5cff] hover:shadow-md"
              }`}
            >
              <img
                src={style.sampleUrl}
                alt={style.title}
                className="h-full w-full object-cover transition duration-300 group-hover:scale-110"
                loading="lazy"
              />

              {/* Dark gradient scrim for crisp readable label */}
              <div
                className={`absolute inset-0 transition ${
                  active
                    ? "bg-gradient-to-t from-[#170545]/95 via-[#170545]/35 to-transparent"
                    : "bg-gradient-to-t from-black/85 via-black/25 to-transparent group-hover:from-[#170545]/90"
                }`}
              />

              {/* Top-right status badge */}
              {active ? (
                <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-[#ffd54f] px-2 py-0.5 text-[10px] font-black text-[#170545] shadow">
                  <Sparkles className="h-2.5 w-2.5" />
                  Selected
                </span>
              ) : isCached ? (
                <span
                  className="absolute right-2 top-2 grid h-5 w-5 place-items-center rounded-full bg-emerald-500 text-white shadow"
                  title="Instant preview ready"
                >
                  <Check className="h-3 w-3" />
                </span>
              ) : null}

              {/* Bottom label */}
              <div className="absolute inset-x-0 bottom-0 p-2.5">
                <span className="block truncate text-xs font-black tracking-tight text-white">
                  {style.title}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
