import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductGrid from "@/components/ProductGrid";
import StreamView from "@/components/StreamView";
import AboutWorksTimeline from "@/components/AboutWorksTimeline";
import { useLanguage } from "@/contexts/LanguageContext";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useProducts } from "@/hooks/useProducts";
import { motifs, type Motif } from "@/lib/motifIndex";

// The shop as an index of motifs, after the Cyberfeminism Index: entries
// are motifs, works sit under the motifs they belong to, and each entry
// points sideways with see also references. The Grid view is the ordinary
// shop grid, one toggle away, so the plain way out is always there. The
// Stream view (added 2026-12-08, her call) is the river: the shop's dated
// works as a streamgraph, one stream per series, in StreamView.
interface ShopItem {
  id: string;
  title?: string;
  name?: string;
  title_zh?: string | null;
  price: number;
  priceLabel?: string;
  image_url: string;
  soldOut?: boolean;
  notForSale?: boolean;
  showInStorefront?: boolean;
  detailPath?: string;
}

const MotifIndex = () => {
  const { lang, t } = useLanguage();
  const zh = lang === "zh";
  const { data } = useProducts(true);
  const [view, setView] = useState<"index" | "grid" | "stream" | "timeline">("stream");
  const [searchQuery, setSearchQuery] = useState("");
  const [matchedCount, setMatchedCount] = useState(0);
  const [highlighted, setHighlighted] = useState<string | null>(null);
  const highlightTimer = useRef<number | null>(null);

  usePageMeta({
    title: "Motifs - Chun Wang Studio Shop",
    description: "Every work in the Chun Wang Studio Shop, filed by motif, with cross references between entries.",
    path: "/index",
  });

  // The same set the default shop grid shows: storefront items that are
  // for sale as a category (sold out items stay, badged as sold).
  const itemsById = useMemo(() => {
    const map = new Map<string, ShopItem>();
    for (const p of (data ?? []) as ShopItem[]) {
      if (p.showInStorefront !== false && p.notForSale !== true) map.set(p.id, p);
    }
    return map;
  }, [data]);

  const motifById = useMemo(() => new Map(motifs.map((m) => [m.id, m])), []);

  const jumpTo = (motifId: string) => {
    setHighlighted(motifId);
    document.getElementById(`motif-${motifId}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    if (highlightTimer.current) window.clearTimeout(highlightTimer.current);
    highlightTimer.current = window.setTimeout(() => setHighlighted(null), 2600);
  };

  useEffect(() => {
    const hash = window.location.hash.replace("#motif-", "");
    if (hash && motifById.has(hash)) {
      const timer = window.setTimeout(() => jumpTo(hash), 350);
      return () => window.clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [motifById]);

  const factsLine = (items: ShopItem[]) => {
    const forSale = items.filter((p) => !p.soldOut);
    const parts = [zh ? `共 ${items.length} 件` : `${items.length} works`];
    parts.push(zh ? `${forSale.length} 件可买` : `${forSale.length} for sale`);
    if (forSale.length > 0) {
      const lowest = Math.min(...forSale.map((p) => p.price));
      parts.push(zh ? `$${lowest} 起` : `from $${lowest}`);
    }
    return parts.join(zh ? "，" : ", ");
  };

  const renderMotif = (motif: Motif) => {
    const items = motif.items
      .map((id) => itemsById.get(id))
      .filter((p): p is ShopItem => Boolean(p));
    if (items.length === 0) return null;
    const name = zh ? motif.nameZh : motif.nameEn;
    return (
      <section
        key={motif.id}
        id={`motif-${motif.id}`}
        className={`scroll-mt-28 border-t border-border px-4 py-10 transition-colors duration-700 sm:px-6 lg:px-8 ${
          highlighted === motif.id ? "bg-foreground/5" : ""
        }`}
      >
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h2 className="shop-title text-2xl leading-none md:text-3xl">{name}</h2>
            <p className="text-sm text-muted-foreground">{factsLine(items)}</p>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
              {zh ? "参见" : "See also"}
            </span>
            {motif.seeAlso.map((otherId) => {
              const other = motifById.get(otherId);
              if (!other) return null;
              return (
                <button
                  key={otherId}
                  type="button"
                  onClick={() => jumpTo(otherId)}
                  className="border border-border px-2.5 py-1 text-xs uppercase tracking-[0.14em] transition-colors hover:bg-foreground hover:text-background"
                >
                  {zh ? other.nameZh : other.nameEn}
                </button>
              );
            })}
          </div>
          {motif.id === "featured-by-sfmoma" ? (
            <div className="mt-6">
              <Link
                to="/featured-by-sfmoma"
                className="inline-block border border-border px-3 py-2 text-xs uppercase tracking-[0.14em] transition-colors hover:bg-foreground hover:text-background"
              >
                {zh ? "看完整目录" : "View the full catalog"}
              </Link>
            </div>
          ) : (
          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
            {items.map((p) => {
              const title = zh ? p.title_zh : p.title || p.name;
              return (
                <Link key={p.id} to={p.detailPath ?? `/product/${p.id}`} className="group block">
                  <div className="relative aspect-square overflow-hidden bg-muted">
                    <img
                      src={p.image_url}
                      alt={title ?? ""}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    {p.soldOut && (
                      <span className="absolute left-2 top-2 bg-background/90 px-2 py-0.5 text-[11px] uppercase tracking-[0.14em]">
                        {t.productDetails.soldOut}
                      </span>
                    )}
                  </div>
                  {title && <p className="mt-2 text-sm leading-snug">{title}</p>}
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {p.soldOut ? t.productDetails.soldOut : p.priceLabel ?? `$${p.price}`}
                  </p>
                </Link>
              );
            })}
          </div>
          )}
        </div>
      </section>
    );
  };

  const toggleButton = (mode: "index" | "grid" | "stream" | "timeline", label: string) => (
    <button
      type="button"
      onClick={() => setView(mode)}
      className={`border border-border px-3 py-1.5 text-xs uppercase tracking-[0.14em] transition-colors ${
        view === mode ? "bg-foreground text-background" : "hover:bg-foreground hover:text-background"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="relative min-h-screen bg-background">
      <Header />
      <main>
        <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="shop-title text-3xl leading-none md:text-4xl">{zh ? "母题" : "Motifs"}</h1>
              <p className="mt-3 max-w-xl text-sm text-muted-foreground">
                {view === "stream"
                  ? zh
                    ? "店里每一件有年份的作品，按系列排开。河的粗细，是这个系列到那一年的累计件数。"
                    : "Every dated work in the shop, series by series. The thickness of each stream is the cumulative number of works in that series up to that year."
                  : view === "timeline"
                    ? zh
                      ? "全店系列，2017 到 2026，一条时间线。"
                      : "Every series in the shop, 2017 to 2026, on one timeline."
                    : zh
                      ? "全店作品，按母题重新排。"
                      : "Every work in the shop, filed by motif."}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase tracking-[0.14em] text-muted-foreground">{zh ? "切换视图" : "Switch view"}</span>
              {toggleButton("stream", zh ? "河流" : "Stream")}
              {toggleButton("index", zh ? "母题" : "Motifs")}
              {toggleButton("grid", zh ? "网格" : "Grid")}
              {toggleButton("timeline", zh ? "时间线" : "Timeline")}
            </div>
          </div>
        </section>
        {view === "stream" ? (
          <section className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
            <StreamView />
          </section>
        ) : view === "timeline" ? (
          <section className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
            <div className="bg-neutral-950 px-4 py-2 sm:px-8">
              <AboutWorksTimeline />
            </div>
          </section>
        ) : view === "grid" ? (
          <ProductGrid
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onMatchCountChange={setMatchedCount}
            matchedCount={matchedCount}
            hideOrderButton
            hideShippingLabel
            compactTop
            showHighlightFilter
            showSfmomaFilter
            mobileTwoColumns
          />
        ) : (
          <div className="mt-10">{motifs.map(renderMotif)}</div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default MotifIndex;
