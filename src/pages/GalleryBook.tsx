import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useLanguage } from "@/contexts/LanguageContext";
import { useProducts } from "@/hooks/useProducts";

// SAMPLE (2026-12-09, do not merge): a flip-book gallery view of the
// shop, modeled on her Lately Cafe booklet: every sellable listing
// gets a page, big image, a centered caption under the image, page
// numbers at the outer corners, spreads of two pages on desktop and
// single pages on small screens. Data is the shop grid's own
// normalized product set (hidden and storefront-off listings are
// already excluded by useProducts).

const PAPER = "#f7f2e7";

const detailPath = (item: { id: string }): string => {
  const id = item.id;
  if (id.startsWith("watercolor-")) return `/watercolors/${id.slice("watercolor-".length)}`;
  if (id.startsWith("photography-")) return `/photography/${id.slice("photography-".length)}`;
  if (id.startsWith("spirit21-")) return `/21spirit/${id.slice("spirit21-".length)}`;
  if (id.startsWith("remains-")) return `/remains/${id.slice("remains-".length)}`;
  return `/product/${id}`;
};

const GalleryBook = () => {
  const { lang } = useLanguage();
  const zh = lang === "zh";
  const { data: items = [] } = useProducts(true);
  const [spread, setSpread] = useState(0);
  const [single, setSingle] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const apply = () => setIsMobile(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  const spreads = useMemo(() => {
    const out: [number, number | null][] = [];
    for (let i = 0; i < items.length; i += 2) out.push([i, i + 1 < items.length ? i + 1 : null]);
    return out;
  }, [items]);

  const pageCount = items.length;
  const cur = isMobile ? single : spread;
  const maxCur = isMobile ? Math.max(0, pageCount - 1) : Math.max(0, spreads.length - 1);
  const go = useCallback(
    (dir: number) => {
      if (isMobile) setSingle((v) => Math.min(Math.max(0, v + dir), Math.max(0, pageCount - 1)));
      else setSpread((v) => Math.min(Math.max(0, v + dir), Math.max(0, spreads.length - 1)));
    },
    [isMobile, pageCount, spreads.length]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  const renderPage = (idx: number | null, side: "left" | "right") => {
    if (idx === null || !items[idx]) {
      return <div className="flex-1" style={{ background: PAPER }} />;
    }
    const item = items[idx] as unknown as Record<string, unknown>;
    const title = (zh ? (item.name_zh as string) || (item.name as string) : (item.name as string)) ?? "";
    const desc = ((zh ? (item.description_zh as string) : (item.description as string)) ?? "").split("|")[0]?.trim();
    const price = (item.priceLabel as string) ?? (typeof item.price === "number" ? `$${(item.price as number).toFixed(2)}` : "");
    return (
      <div className="relative flex flex-1 flex-col px-6 pb-10 pt-8 sm:px-10" style={{ background: PAPER }}>
        <Link to={detailPath({ id: item.id as string })} className="flex min-h-0 flex-1 items-center justify-center">
          <img
            src={item.image_url as string}
            alt={title}
            className="max-h-full max-w-full object-contain"
            loading="lazy"
          />
        </Link>
        <div className="mt-6 text-center">
          <p className="font-helvetica text-sm font-medium text-neutral-800">{title}</p>
          {desc && <p className="mt-1 font-helvetica text-xs leading-relaxed text-neutral-500">{desc}</p>}
          {price && <p className="mt-1 font-helvetica text-xs text-neutral-500">{price}</p>}
        </div>
        <span
          className={`absolute bottom-4 font-helvetica text-xs text-neutral-400 ${side === "left" ? "left-6" : "right-6"}`}
        >
          {idx + 1}
        </span>
      </div>
    );
  };

  const leftIdx = isMobile ? single : spreads[cur]?.[0] ?? 0;
  const rightIdx = isMobile ? null : spreads[cur]?.[1] ?? null;
  const counter = isMobile
    ? `${single + 1} / ${pageCount}`
    : `${leftIdx + 1}${rightIdx !== null ? ` ${rightIdx + 1}` : ""} / ${pageCount}`;

  return (
    <div className="min-h-screen bg-[#ece7db]">
      <Header />
      <main className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6">
        <div className="mb-6 flex items-baseline justify-between">
          <h1 className="font-helvetica text-sm uppercase tracking-widest text-neutral-500">
            {zh ? "画廊" : "Gallery"}
          </h1>
          <p className="font-helvetica text-xs text-neutral-500">{counter}</p>
        </div>

        <div className="relative shadow-[0_18px_50px_rgba(60,50,30,0.25)]">
          <div className="flex min-h-[70vh] overflow-hidden rounded-sm">
            {renderPage(leftIdx, "left")}
            {!isMobile && (
              <>
                <div className="w-px bg-gradient-to-b from-transparent via-neutral-400/50 to-transparent" />
                {renderPage(rightIdx, "right")}
              </>
            )}
          </div>
          <button
            type="button"
            aria-label="Previous"
            onClick={() => go(-1)}
            disabled={cur === 0}
            className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/80 px-3 py-2 text-lg text-neutral-600 shadow disabled:opacity-30"
          >
            ‹
          </button>
          <button
            type="button"
            aria-label="Next"
            onClick={() => go(1)}
            disabled={cur >= maxCur}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/80 px-3 py-2 text-lg text-neutral-600 shadow disabled:opacity-30"
          >
            ›
          </button>
        </div>

        <p className="mt-4 text-center font-helvetica text-xs text-neutral-500">
          {zh ? "点页边箭头或用键盘左右键翻页。点图片进 listing。" : "Use the arrows or the left and right arrow keys to turn pages. Click an image to open its listing."}
        </p>
      </main>
      <Footer />
    </div>
  );
};

export default GalleryBook;
