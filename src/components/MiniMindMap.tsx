import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useProducts } from "@/hooks/useProducts";
import { pickLang } from "@/lib/bilingual";

// Miniature of the shop mind map for the Shop everything header. It is a
// cropped, zoomed slice of the map rather than the whole map (her call,
// 2026-12-20): a few branch nodes with small work thumbnails big enough
// to see, some clipped at the edges, no work names and no details. One
// click opens the shop map as a normal page.
const CENTER = { x: 158, y: 78 };
const branchNodes = [
  { x: 84, y: 44 },
  { x: 168, y: 30 },
  { x: 248, y: 48 },
  { x: 96, y: 108 },
  { x: 226, y: 106 },
];
// Thumbnail slots in a 340x150 viewBox, each tied to a branch node.
// Edge slots run past the frame on purpose, so the mini reads as a crop.
const thumbSlots = [
  { x: 18, y: 14, w: 40, h: 30, branch: 0 },
  { x: 70, y: 6, w: 34, h: 26, branch: 0 },
  { x: 128, y: 2, w: 38, h: 28, branch: 1 },
  { x: 188, y: 8, w: 34, h: 26, branch: 1 },
  { x: 252, y: 4, w: 40, h: 30, branch: 2 },
  { x: 306, y: 34, w: 40, h: 30, branch: 2 },
  { x: 286, y: 84, w: 38, h: 28, branch: 4 },
  { x: 222, y: 116, w: 36, h: 27, branch: 4 },
  { x: 150, y: 120, w: 38, h: 28, branch: 3 },
  { x: 78, y: 124, w: 34, h: 26, branch: 3 },
  { x: 8, y: 92, w: 38, h: 28, branch: 3 },
  { x: -8, y: 48, w: 36, h: 27, branch: 0 },
];

const MiniMindMap = () => {
  const { lang } = useLanguage();
  const { data } = useProducts(true);

  // A spread of visible works across the shop list, so the crop shows
  // different series. Images only, never names or details.
  const thumbs = useMemo(() => {
    const pool = (data ?? []).filter(
      (item) =>
        item.showInStorefront !== false &&
        item.notForSale !== true &&
        Boolean((item as { image_url?: string }).image_url),
    );
    if (pool.length === 0) return [];
    const stride = Math.max(1, Math.floor(pool.length / thumbSlots.length));
    return thumbSlots.map((slot, i) => ({
      slot,
      src: (pool[(i * stride) % pool.length] as { image_url?: string }).image_url as string,
    }));
  }, [data]);
  return (
    <Link
        to={`/mind-map?lang=${lang}`}
        aria-label={pickLang(lang, "打开商店地图", "Open the shop map")}
        className="group relative block h-[132px] w-full shrink-0 overflow-hidden border border-border bg-black text-left transition-colors hover:border-foreground/60 sm:h-[150px] md:w-[300px] lg:w-[340px]"
      >
        <svg viewBox="0 0 340 150" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
          {branchNodes.map((b, i) => (
            <line key={`c${i}`} x1={CENTER.x} y1={CENTER.y} x2={b.x} y2={b.y} stroke="rgba(255,255,255,0.45)" strokeWidth="1" />
          ))}
          {thumbSlots.map((slot, i) => {
            const b = branchNodes[slot.branch];
            return (
              <line key={`t${i}`} x1={b.x} y1={b.y} x2={slot.x + slot.w / 2} y2={slot.y + slot.h / 2} stroke="rgba(255,255,255,0.28)" strokeWidth="0.8" />
            );
          })}
          {thumbs.map(({ slot, src }, i) => (
            <g key={i}>
              <image href={src} x={slot.x} y={slot.y} width={slot.w} height={slot.h} preserveAspectRatio="xMidYMid slice" />
              <rect x={slot.x} y={slot.y} width={slot.w} height={slot.h} fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth="1" />
            </g>
          ))}
          {branchNodes.map((b, i) => (
            <circle key={`b${i}`} cx={b.x} cy={b.y} r="4" fill="#000" stroke="rgba(255,255,255,0.9)" strokeWidth="1.2" />
          ))}
          <circle cx={CENTER.x} cy={CENTER.y} r="6" fill="#f47bbc" />
        </svg>
        <span className="absolute bottom-2 left-3 bg-black/75 px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-white">
          {pickLang(lang, "商店地图", "Shop map")}
        </span>
        <span className="absolute bottom-2 right-3 flex items-center gap-1 bg-black/75 px-1.5 py-0.5 text-[11px] uppercase tracking-[0.14em] text-white/70 transition-colors group-hover:text-white">
          <ArrowUpRight className="h-3.5 w-3.5" />
          {pickLang(lang, "打开", "Open")}
        </span>
    </Link>
  );
};

export default MiniMindMap;
