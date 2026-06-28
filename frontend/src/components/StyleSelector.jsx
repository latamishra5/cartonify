import { Palette, Pencil, Wand2 } from "lucide-react";

const styles = [
  { value: "Classic Cartoon", title: "Classic Cartoon", icon: Palette },
  { value: "Sketch", title: "Sketch", icon: Pencil },
  { value: "Pencil Color", title: "Pencil Color", icon: Wand2 }
];

export default function StyleSelector({ selected, onChange }) {
  return (
    <div className="grid grid-cols-3 gap-3">
      {styles.map((style) => {
        const Icon = style.icon;
        const active = selected === style.value;
        return (
          <button
            key={style.value}
            type="button"
            onClick={() => onChange(style.value)}
            className={`rounded-xl border p-4 text-center transition ${
              active ? "border-[#6f42e8] bg-[#f7f2ff] shadow-lg shadow-purple-100" : "border-[#ebe6f6] bg-white hover:border-[#b9a7f5]"
            }`}
          >
            <Icon className={`mx-auto h-7 w-7 ${active ? "text-[#6f42e8]" : "text-[#24133f]"}`} />
            <span className="mt-2 block text-xs font-bold">{style.title}</span>
          </button>
        );
      })}
    </div>
  );
}
