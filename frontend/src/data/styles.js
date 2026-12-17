import {
  Brush,
  Camera,
  Droplets,
  Grid3X3,
  MoonStar,
  Palette,
  Pencil,
  Sparkles,
  Wand2,
  Zap
} from "lucide-react";

export const ORIGINAL_SAMPLE_URL = "/samples/original.jpg";

export const TOONIFY_STYLES = [
  {
    value: "Classic Cartoon",
    title: "Classic Cartoon",
    category: "Cartoon & Anime",
    copy: "Bold outlines, brighter colors, and a balanced poster look.",
    sampleUrl: "/samples/classic-cartoon.jpg",
    icon: Palette
  },
  {
    value: "Anime Cel",
    title: "Anime Cel",
    category: "Cartoon & Anime",
    copy: "Crisp cel-shaded color bands with vibrant anime contrast.",
    sampleUrl: "/samples/anime-cel.jpg",
    icon: Sparkles
  },
  {
    value: "Comic Pop",
    title: "Comic Pop",
    category: "Cartoon & Anime",
    copy: "High-contrast comic ink outlines with subtle halftone dots.",
    sampleUrl: "/samples/comic-pop.jpg",
    icon: Zap
  },
  {
    value: "Sketch",
    title: "Sketch",
    category: "Sketch & Ink",
    copy: "Clean pencil-like lines with a hand-drawn monochrome finish.",
    sampleUrl: "/samples/sketch.jpg",
    icon: Pencil
  },
  {
    value: "Pencil Color",
    title: "Pencil Color",
    category: "Sketch & Ink",
    copy: "Soft color strokes with a lighter illustrated texture.",
    sampleUrl: "/samples/pencil-color.jpg",
    icon: Wand2
  },
  {
    value: "Vintage Sepia",
    title: "Vintage Sepia",
    category: "Sketch & Ink",
    copy: "Warm retro sepia tones blended with fine ink edges.",
    sampleUrl: "/samples/vintage-sepia.jpg",
    icon: Camera
  },
  {
    value: "Watercolor",
    title: "Watercolor",
    category: "Painting & Retro",
    copy: "Soft pastel edges with a smooth watercolor wash.",
    sampleUrl: "/samples/watercolor.jpg",
    icon: Droplets
  },
  {
    value: "Oil Painting",
    title: "Oil Painting",
    category: "Painting & Retro",
    copy: "Rich textured brush strokes with smooth color blending.",
    sampleUrl: "/samples/oil-painting.jpg",
    icon: Brush
  },
  {
    value: "Pixel Art",
    title: "Pixel Art",
    category: "Painting & Retro",
    copy: "Retro 8-bit blocky pixel grid with crisp quantized colors.",
    sampleUrl: "/samples/pixel-art.jpg",
    icon: Grid3X3
  },
  {
    value: "Neon Glow",
    title: "Neon Glow",
    category: "Painting & Retro",
    copy: "Dark cyberpunk backdrop with glowing neon edge outlines.",
    sampleUrl: "/samples/neon-glow.jpg",
    icon: MoonStar
  }
];

export const STYLE_MAP = Object.fromEntries(TOONIFY_STYLES.map((item) => [item.value, item]));
