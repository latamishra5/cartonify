import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  ImageUp,
  Layers,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Wand2
} from "lucide-react";

import { useAuth } from "../context/AuthContext.jsx";
import { ORIGINAL_SAMPLE_URL, STYLE_MAP, TOONIFY_STYLES } from "../data/styles.js";

const HERO_QUICK_STYLES = ["Classic Cartoon", "Anime Cel", "Comic Pop", "Watercolor", "Neon Glow"];

export default function Home() {
  const { user } = useAuth();
  const location = useLocation();
  const [heroStyle, setHeroStyle] = useState("Classic Cartoon");
  const [splitPos, setSplitPos] = useState(52);

  const howItWorksRef = useRef(null);
  const featuresRef = useRef(null);

  useEffect(() => {
    if (location.pathname === "/how-it-works") {
      howItWorksRef.current?.scrollIntoView({ behavior: "smooth" });
    } else if (location.pathname === "/features") {
      featuresRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [location.pathname]);

  const activeHeroItem = STYLE_MAP[heroStyle] || TOONIFY_STYLES[0];
  const marqueeItems = [...TOONIFY_STYLES, ...TOONIFY_STYLES];

  return (
    <div className="min-h-screen bg-[#fbfaff] text-toon-ink">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-[#ece7f6] bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-[#7b4dff] to-[#170545] text-white shadow-md">
              <Wand2 className="h-5 w-5" />
            </div>
            <div>
              <span className="text-xl font-black tracking-tight text-[#170545]">Toonify</span>
              <span className="hidden text-xs font-semibold text-toon-muted sm:block">
                The Art of Cartooning Images
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-semibold text-toon-muted md:flex">
            <Link
              to="/how-it-works"
              className={`transition hover:text-[#6f42e8] ${
                location.pathname === "/how-it-works" ? "font-bold text-[#6f42e8]" : ""
              }`}
            >
              How It Works
            </Link>
            <Link
              to="/features"
              className={`transition hover:text-[#6f42e8] ${
                location.pathname === "/features" ? "font-bold text-[#6f42e8]" : ""
              }`}
            >
              Features
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            {user ? (
              <Link to="/cartoonify" className="gradient-button inline-flex items-center gap-2 py-2.5 text-sm">
                Open Studio
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-xl px-4 py-2 text-sm font-bold text-[#170545] transition hover:bg-[#f2ecff]"
                >
                  Sign In
                </Link>
                <Link to="/signup" className="gradient-button inline-flex items-center gap-2 py-2.5 text-sm">
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#170545] via-[#2b0c6b] to-[#4e22b5] text-white">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#ffd54f]/20 blur-3xl" />
        <div className="absolute -bottom-24 left-12 h-72 w-72 rounded-full bg-[#9a6bff]/25 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.08fr_.92fr] lg:px-8 lg:py-20">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-bold text-[#ffe58f]">
              <Sparkles className="h-3.5 w-3.5" />
              10 OpenCV Artistic Filters • Instant Preview
            </span>

            <h1 className="mt-5 text-4xl font-black leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Turn Any Photo Into{" "}
              <span className="text-[#ffd54f]">Cartoon &amp; Studio Art</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-purple-100 sm:text-lg">
              Upload a portrait or snapshot, choose from 10 handcrafted OpenCV styles—from Classic
              Cartoon and Anime Cel to Watercolor and Neon Glow—and export a crisp high-resolution
              PNG, JPG, or WEBP.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to={user ? "/cartoonify" : "/signup"}
                className="inline-flex items-center gap-2 rounded-xl bg-[#ffd54f] px-6 py-3.5 text-sm font-black text-[#170545] shadow-xl transition hover:-translate-y-0.5 hover:bg-[#ffe07d]"
              >
                {user ? "Go to Cartoonify Studio" : "Start Cartooning Free"}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/how-it-works"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/20"
              >
                How It Works
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap gap-6 text-xs font-semibold text-purple-100">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#ffd54f]" />
                100% OpenCV Powered
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#ffd54f]" />
                Side-by-Side Preview
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#ffd54f]" />
                HD PNG / JPG / WEBP Export
              </span>
            </div>
          </div>

          {/* Interactive Before / After Hero Card */}
          <div className="animate-float-slow rounded-3xl border border-white/15 bg-white/10 p-4 shadow-2xl backdrop-blur-md sm:p-5">
            <div className="mb-3 flex items-center justify-between text-xs font-bold">
              <span className="rounded-full bg-white/15 px-3 py-1 text-purple-100">
                Drag slider to compare
              </span>
              <span className="rounded-full bg-[#ffd54f] px-3 py-1 text-[#170545]">
                {activeHeroItem.title}
              </span>
            </div>

            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#110433]">
              <img
                src={activeHeroItem.sampleUrl}
                alt={activeHeroItem.title}
                className="h-full w-full object-cover transition duration-300"
              />
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - splitPos}% 0 0)` }}
              >
                <img
                  src={ORIGINAL_SAMPLE_URL}
                  alt="Original portrait"
                  className="h-full w-full object-cover"
                />
              </div>

              <div
                className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow"
                style={{ left: `${splitPos}%` }}
              >
                <div className="absolute left-1/2 top-1/2 grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-xs font-black text-[#170545] shadow-lg">
                  ↔
                </div>
              </div>

              <span className="pointer-events-none absolute bottom-3 left-3 rounded-lg bg-black/60 px-2.5 py-1 text-[11px] font-bold text-white">
                Original
              </span>
              <span className="pointer-events-none absolute bottom-3 right-3 rounded-lg bg-[#6f42e8]/90 px-2.5 py-1 text-[11px] font-bold text-white">
                {activeHeroItem.title}
              </span>

              <input
                type="range"
                min="5"
                max="95"
                value={splitPos}
                onChange={(e) => setSplitPos(Number(e.target.value))}
                aria-label="Compare original and cartoonized image"
                className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
              />
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {HERO_QUICK_STYLES.map((styleName) => {
                const active = heroStyle === styleName;
                return (
                  <button
                    key={styleName}
                    type="button"
                    onClick={() => setHeroStyle(styleName)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      active
                        ? "bg-[#ffd54f] text-[#170545]"
                        : "bg-white/10 text-purple-100 hover:bg-white/20"
                    }`}
                  >
                    {styleName}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Auto-Sliding Interactive Style Strip */}
      <section className="overflow-hidden border-b border-[#ece7f6] bg-white py-6">
        <div className="mx-auto mb-3 flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-black uppercase tracking-wider text-[#6f42e8]">
            Live Filter Strip — Click any style to preview above
          </span>
          <span className="hidden text-xs font-semibold text-toon-muted sm:inline">
            Hover to pause
          </span>
        </div>

        <div className="overflow-hidden">
          <div className="animate-marquee gap-4 px-4">
            {marqueeItems.map((item, idx) => {
              const active = heroStyle === item.value;
              return (
                <button
                  key={`${item.value}-${idx}`}
                  type="button"
                  onClick={() => setHeroStyle(item.value)}
                  className={`group relative h-28 w-44 shrink-0 overflow-hidden rounded-2xl text-left transition duration-300 ${
                    active
                      ? "ring-2 ring-[#6f42e8] ring-offset-2 shadow-lg"
                      : "border border-[#ece7f6] hover:-translate-y-1 hover:shadow-md"
                  }`}
                >
                  <img
                    src={item.sampleUrl}
                    alt={item.title}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-110"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#170545]/90 via-black/20 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-2.5">
                    <p className="truncate text-xs font-black text-white">{item.title}</p>
                    <p className="truncate text-[10px] text-purple-200">{item.category}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section ref={howItWorksRef} className="border-b border-[#ece7f6] bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-black uppercase tracking-wider text-[#6f42e8]">Simple Workflow</p>
            <h2 className="mt-1 text-3xl font-black text-[#170545]">From Photo to Cartoon in 3 Steps</h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                step: "01",
                icon: ImageUp,
                title: "Upload Your Image",
                copy: "Drop any JPG, PNG, or WEBP photo up to 10 MB; large photos auto-resize in your browser."
              },
              {
                step: "02",
                icon: SlidersHorizontal,
                title: "Click Any of 10 Filters",
                copy: "Upload once and switch across Classic Cartoon, Anime Cel, Watercolor, Neon Glow, and more."
              },
              {
                step: "03",
                icon: ShieldCheck,
                title: "Preview & Export HD",
                copy: "Compare with the split slider, unlock HD, and export as PNG, JPG, WEBP, or 1:1 Square DP."
              }
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-2xl border border-[#ece7f6] bg-[#fbfaff] p-6 transition duration-300 hover:-translate-y-1 hover:border-[#b9a7f5] hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <div className="grid h-12 w-12 place-items-center rounded-xl bg-[#f1ecff] text-[#6f42e8]">
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="text-2xl font-black text-[#e0d6fa]">{item.step}</span>
                  </div>
                  <h3 className="mt-4 text-lg font-black text-[#170545]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-toon-muted">{item.copy}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Feature Highlights + CTA */}
      <section ref={featuresRef} className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 rounded-3xl bg-gradient-to-r from-[#170545] to-[#4e22b5] p-8 text-white shadow-xl sm:p-12 lg:grid-cols-[1.2fr_.8fr]">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-[#ffd54f]">
              <Layers className="h-3.5 w-3.5" />
              Powered by Appwrite &amp; OpenCV
            </div>
            <h2 className="mt-4 text-3xl font-black sm:text-4xl">
              Ready to Cartoonify Your First Photo?
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-purple-100 sm:text-base">
              Create your free account in seconds and explore all 10 OpenCV filters in the
              interactive Toonify Studio.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <Link
              to={user ? "/cartoonify" : "/signup"}
              className="inline-flex items-center gap-2 rounded-xl bg-[#ffd54f] px-6 py-3.5 text-sm font-black text-[#170545] shadow-lg transition hover:-translate-y-0.5 hover:bg-[#ffe07d]"
            >
              {user ? "Open Cartoonify Studio" : "Create Free Account"}
              <ArrowRight className="h-4 w-4" />
            </Link>
            {!user && (
              <Link
                to="/login"
                className="inline-flex items-center rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/20"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </section>

      <footer className="border-t border-[#ece7f6] bg-white py-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 text-xs text-toon-muted sm:flex-row sm:px-6 lg:px-8">
          <p className="font-semibold text-[#170545]">Toonify — The Art of Cartooning Images</p>
          <p>Hosted on Appwrite Sites &amp; Functions</p>
        </div>
      </footer>
    </div>
  );
}
