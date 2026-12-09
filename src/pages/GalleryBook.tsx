import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useLanguage } from "@/contexts/LanguageContext";
import { useProducts } from "@/hooks/useProducts";

// SAMPLE v2 (2026-12-09, do not merge): the shop's listings as a
// flip book, reusing the About page studio gallery's book verbatim in
// look and mechanics (her call, 2026-12-09: same flip-book style as
// the bio's studio gallery, content swapped to all listings): paper
// pages #f5f2ea, spine shading, 3D leaves turning around the spine,
// caption centered along the bottom, folio number in the outer
// corner, "L R / N" counter under the book. Data is the shop grid's
// own normalized product set via useProducts, so hidden and
// storefront-off listings are excluded.

const FLIP_MS = 850;

interface BookItem {
  id: string;
  title: string;
  sub: string;
  image: string;
  path: string;
}

const detailPath = (id: string): string => {
  if (id.startsWith("watercolor-")) return `/watercolors/${id.slice("watercolor-".length)}`;
  if (id.startsWith("photography-")) return `/photography/${id.slice("photography-".length)}`;
  if (id.startsWith("spirit21-")) return `/21spirit/${id.slice("spirit21-".length)}`;
  if (id.startsWith("remains-")) return `/remains/${id.slice("remains-".length)}`;
  return `/product/${id}`;
};

const PageFace = ({
  item,
  index,
  side,
  dark = false,
}: {
  item: BookItem | undefined;
  index: number;
  side: "left" | "right";
  dark?: boolean;
}) => {
  const spineShade =
    side === "right"
      ? "linear-gradient(to right, rgba(60,45,20,0.20) 0%, rgba(60,45,20,0) 14%)"
      : "linear-gradient(to left, rgba(60,45,20,0.20) 0%, rgba(60,45,20,0) 14%)";
  return (
    <div
      className="absolute inset-0 flex items-center justify-center overflow-hidden"
      style={{ backgroundImage: spineShade, backgroundColor: dark ? "#060606" : "#f5f2ea" }}
    >
      {item && (
        <>
          <Link
            to={item.path}
            className="absolute inset-0 flex items-center justify-center pb-28"
          >
            <img
              src={item.image}
              alt=""
              loading="lazy"
              className="block max-h-full max-w-[86%] object-contain shadow-[0_6px_30px_rgba(0,0,0,0.35)]"
            />
          </Link>
          <div className="absolute inset-x-0 bottom-7 flex flex-col items-center px-6">
            <div className={`gloria-title pointer-events-auto text-center text-sm leading-relaxed ${dark ? "text-neutral-100" : "text-neutral-700"}`}>
              <Link to={item.path} className="underline underline-offset-2">
                {item.title}
              </Link>
            </div>
            {item.sub && (
              <div className={`mt-0.5 text-center text-xs leading-relaxed ${dark ? "text-neutral-400" : "text-neutral-500"}`}>{item.sub}</div>
            )}
          </div>
          <div
            className={`absolute bottom-3 text-[0.68rem] tracking-[0.16em] text-neutral-500 ${
              side === "right" ? "right-4" : "left-4"
            }`}
          >
            {index + 1}
          </div>
        </>
      )}
    </div>
  );
};

const GalleryBook = () => {
  const { lang } = useLanguage();
  const zh = lang === "zh";
  const { data } = useProducts(true);
  // The grid's own visibility filter (ProductGrid, default mode):
  // storefront-off and not-for-sale items never appear. The first
  // sample missed this filter and read the raw hook output, which
  // includes delisted, catalog-only and not-for-sale items.
  const [spread, setSpread] = useState(0);
  const [page, setPage] = useState(0);
  const [flipping, setFlipping] = useState<number | null>(null);
  const [dark, setDark] = useState(false);
  const flipTimer = useRef<number | null>(null);

  const visible = (data ?? []).filter((raw) => {
    const r = raw as unknown as Record<string, unknown>;
    return r.showInStorefront !== false && r.notForSale !== true;
  });
  const items: BookItem[] = visible.map((raw) => {
    const item = raw as unknown as Record<string, unknown>;
    const title = (zh ? (item.name_zh as string) || (item.name as string) : (item.name as string)) ?? "";
    const desc = ((zh ? (item.description_zh as string) : (item.description as string)) ?? "").split("|")[0]?.trim();
    const price =
      (item.priceLabel as string) ?? (typeof item.price === "number" ? `$${(item.price as number).toFixed(2)}` : "");
    return {
      id: item.id as string,
      title,
      sub: [desc, price].filter(Boolean).join(" · "),
      image: item.image_url as string,
      path: detailPath(item.id as string),
    };
  });

  const LEAVES = Math.ceil(items.length / 2);
  const MAX_SPREAD = Math.max(0, LEAVES - 1);

  const stepSpread = useCallback(
    (delta: number) => {
      const ns = Math.min(MAX_SPREAD, Math.max(0, spread + delta));
      if (ns === spread) return;
      setFlipping(delta > 0 ? spread : ns);
      setSpread(ns);
      setPage(delta > 0 ? Math.min(2 * ns, items.length - 1) : Math.min(2 * ns + 1, items.length - 1));
      if (flipTimer.current) window.clearTimeout(flipTimer.current);
      flipTimer.current = window.setTimeout(() => setFlipping(null), FLIP_MS + 40);
    },
    [spread, MAX_SPREAD, items.length]
  );

  const stepPage = useCallback(
    (delta: number) => {
      const np = Math.min(items.length - 1, Math.max(0, page + delta));
      if (np === page) return;
      setPage(np);
      setSpread(Math.floor(np / 2));
    },
    [page, items.length]
  );

  const step = useCallback(
    (delta: number) => {
      if (window.innerWidth < 768) stepPage(delta);
      else stepSpread(delta);
    },
    [stepPage, stepSpread]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step]);

  const leftIndex = 2 * spread;
  const rightIndex = 2 * spread + 1;

  return (
    <div className="min-h-screen bg-[#111111]">
      <Header />
      <main className="relative mx-auto flex max-w-[1200px] flex-col items-center px-4 pb-14 pt-8">
        {/* Light / dark view, the photobook's two page colours. The
            switch follows the language-toggle style she set: text
            options separated by "·", the active one in pink. */}
        <div className="mb-4 flex w-full items-center justify-end gap-2 px-1" role="group" aria-label="View">
          {(
            [
              [false, "Light"],
              [true, "Dark"],
            ] as const
          ).map(([v, label], i) => (
            <span key={label} className="inline-flex items-center gap-2">
              {i > 0 && (
                <span className="text-white/35" aria-hidden="true">
                  ·
                </span>
              )}
              <button
                type="button"
                onClick={() => setDark(v)}
                style={{ textTransform: "none" }}
                className={`sans-label text-xs tracking-widest transition-colors ${
                  dark === v ? "text-primary" : "text-white/50 hover:text-primary"
                }`}
              >
                {label}
              </button>
            </span>
          ))}
        </div>
        <button
          type="button"
          aria-label="Previous"
          onClick={() => step(-1)}
          className="absolute left-2 top-1/2 z-20 -translate-y-1/2 p-3 text-white/50 transition-colors hover:text-primary"
        >
          <ChevronLeft className="h-8 w-8" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Next"
          onClick={() => step(1)}
          className="absolute right-2 top-1/2 z-20 -translate-y-1/2 p-3 text-white/50 transition-colors hover:text-primary"
        >
          <ChevronRight className="h-8 w-8" aria-hidden="true" />
        </button>

        {/* Spread (wide screens): two paper pages, a spine down the
            middle, and leaves that turn around the spine. */}
        <div
          className="relative hidden md:block"
          style={{ width: "min(1180px, 94vw)", height: "min(80vh, 760px)", perspective: "2400px" }}
        >
          <div className="absolute left-0 top-0 h-full w-1/2 overflow-hidden rounded-l-sm" style={{ backgroundColor: dark ? "#060606" : "#f5f2ea" }}>
            <PageFace item={items[0]} index={0} side="left" dark={dark} />
          </div>
          <div className="absolute right-0 top-0 h-full w-1/2 rounded-r-sm" style={{ backgroundColor: dark ? "#060606" : "#f5f2ea" }} />
          {Array.from({ length: LEAVES }, (_, k) => {
            const flipped = k < spread;
            const z = flipping === k ? 999 : flipped ? k + 1 : 2 * LEAVES - k;
            const near = Math.abs(k - spread) <= 2 || flipping === k;
            return (
              <div
                key={k}
                className="absolute right-0 top-0 h-full w-1/2"
                style={{
                  transformStyle: "preserve-3d",
                  transformOrigin: "left center",
                  transform: flipped ? "rotateY(-180deg)" : "rotateY(0deg)",
                  transition: `transform ${FLIP_MS}ms cubic-bezier(0.3, 0.55, 0.3, 1)`,
                  zIndex: z,
                }}
              >
                <div
                  className="absolute inset-0"
                  style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}
                >
                  <PageFace item={near ? items[2 * k + 1] : undefined} index={2 * k + 1} side="right" dark={dark} />
                </div>
                <div
                  className="absolute inset-0"
                  style={{
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    transform: "rotateY(180deg)",
                  }}
                >
                  <PageFace item={near ? items[2 * k + 2] : undefined} index={2 * k + 2} side="left" dark={dark} />
                </div>
              </div>
            );
          })}
          <div
            className="pointer-events-none absolute left-1/2 top-0 z-[90] h-full w-[46px] -translate-x-1/2"
            style={{
              background:
                "linear-gradient(to right, rgba(0,0,0,0) 0%, rgba(60,45,20,0.28) 46%, rgba(255,255,255,0.35) 50%, rgba(60,45,20,0.28) 54%, rgba(0,0,0,0) 100%)",
            }}
          />
        </div>

        {/* Single page (small screens): one page at a time, sliding. */}
        <div className="relative md:hidden" style={{ width: "min(94vw, 560px)", height: "min(78vh, 700px)" }}>
          {items.map((item, i) => (
            <div
              key={item.id}
              className="absolute inset-0 overflow-hidden rounded-sm shadow-2xl" style={{ backgroundColor: dark ? "#060606" : "#f5f2ea" }}
              style={{
                opacity: i === page ? 1 : 0,
                transform: i === page ? "translateX(0)" : i < page ? "translateX(-26px)" : "translateX(26px)",
                transition: "opacity 0.45s ease, transform 0.45s ease",
                pointerEvents: i === page ? "auto" : "none",
              }}
            >
              <PageFace item={item} index={i} side="right" dark={dark} />
            </div>
          ))}
        </div>

        <div className="mt-4 text-xs tracking-[0.18em] text-white/55">
          <span className="hidden md:inline">
            {`${leftIndex + 1} `}
            {rightIndex < items.length ? `${rightIndex + 1} ` : ""}/ {items.length}
          </span>
          <span className="md:hidden">{page + 1} / {items.length}</span>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default GalleryBook;
