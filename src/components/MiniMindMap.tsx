import { useEffect, useRef, useState } from "react";
import { Maximize2, X } from "lucide-react";
import MindMapView from "@/components/MindMapView";
import { useLanguage } from "@/contexts/LanguageContext";
import { pickLang } from "@/lib/bilingual";

// Miniature of the shop mind map for the Shop everything header: branches
// and nodes only, no work names and no details. One click opens the whole
// map fullscreen (her call, 2026-12-20).
const branches = [
  { x: 52, y: 18, dots: [[38, 10], [66, 8], [52, 28]] },
  { x: 86, y: 34, dots: [[102, 24], [98, 44], [78, 24]] },
  { x: 88, y: 68, dots: [[104, 60], [100, 80], [76, 80]] },
  { x: 54, y: 84, dots: [[40, 92], [68, 92], [54, 74]] },
  { x: 18, y: 66, dots: [[6, 56], [8, 78], [30, 78]] },
  { x: 16, y: 32, dots: [[4, 22], [6, 44], [28, 22]] },
  { x: 34, y: 14, dots: [[24, 6], [44, 6]] },
  { x: 72, y: 16, dots: [[84, 8], [64, 26]] },
  { x: 70, y: 86, dots: [[84, 94], [60, 94]] },
];

const MiniMindMap = () => {
  const { lang } = useLanguage();
  const [open, setOpen] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const openFullscreen = async () => {
    setOpen(true);
    // Same click, so the browser allows fullscreen. If it refuses, the
    // fixed overlay below is already fullscreen sized.
    requestAnimationFrame(() => {
      overlayRef.current?.requestFullscreen?.().catch(() => undefined);
    });
  };

  const close = async () => {
    if (document.fullscreenElement) await document.exitFullscreen().catch(() => undefined);
    setOpen(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={openFullscreen}
        aria-label={pickLang(lang, "打开全屏星图", "Open the mind map fullscreen")}
        className="group relative block h-[132px] w-full shrink-0 overflow-hidden border border-border bg-black text-left transition-colors hover:border-foreground/60 sm:h-[150px] md:w-[300px] lg:w-[340px]"
      >
        <svg viewBox="0 0 110 100" className="absolute inset-0 h-full w-full" aria-hidden="true">
          {branches.map((b, i) => (
            <g key={i}>
              <line x1="55" y1="50" x2={b.x} y2={b.y} stroke="rgba(255,255,255,0.45)" strokeWidth="0.7" />
              {b.dots.map(([x, y], j) => (
                <g key={j}>
                  <line x1={b.x} y1={b.y} x2={x} y2={y} stroke="rgba(255,255,255,0.28)" strokeWidth="0.5" />
                  <circle cx={x} cy={y} r="1.7" fill="rgba(255,255,255,0.85)" />
                </g>
              ))}
              <circle cx={b.x} cy={b.y} r="3.2" fill="#000" stroke="rgba(255,255,255,0.9)" strokeWidth="0.9" />
            </g>
          ))}
          <circle cx="55" cy="50" r="5" fill="#f47bbc" />
        </svg>
        <span className="absolute bottom-2 left-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-white">
          {pickLang(lang, "星图", "Map")}
        </span>
        <span className="absolute bottom-2 right-3 flex items-center gap-1 text-[11px] uppercase tracking-[0.14em] text-white/70 transition-colors group-hover:text-white">
          <Maximize2 className="h-3.5 w-3.5" />
          {pickLang(lang, "全屏", "Fullscreen")}
        </span>
      </button>

      {open && (
        <div ref={overlayRef} className="fixed inset-0 z-[90] overflow-auto bg-black" role="dialog" aria-modal="true" aria-label={pickLang(lang, "全屏星图", "Mind map fullscreen")}>
          <button
            type="button"
            onClick={close}
            aria-label={pickLang(lang, "关闭全屏星图", "Close the mind map")}
            className="fixed right-4 top-4 z-[91] flex items-center gap-1.5 border border-white/40 bg-black px-3 py-2 text-xs uppercase tracking-[0.14em] text-white transition-colors hover:bg-white hover:text-black"
          >
            <X className="h-4 w-4" />
            {pickLang(lang, "关闭", "Close")}
          </button>
          <MindMapView />
        </div>
      )}
    </>
  );
};

export default MiniMindMap;
