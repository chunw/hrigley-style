import { pickLang } from "@/lib/bilingual";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import ProductGrid from "@/components/ProductGrid";
import CatalogPrintButtons from "@/components/CatalogPrintButtons";
import StreamView from "@/components/StreamView";
import MindMapView from "@/components/MindMapView";
import AboutWorksTimeline from "@/components/AboutWorksTimeline";
import { useLanguage } from "@/contexts/LanguageContext";
import { useProducts } from "@/hooks/useProducts";
import { motifs, motifOnlyItemIds, type Motif } from "@/lib/motifIndex";

// The shop's five views of itself (Grid / Map / Timeline / Stream / Motifs),
// shared by the /index page and the homepage shop section (her call,
// 2026-12-08: the homepage grid becomes these four views, reusing this
// one component rather than a second copy). The header row carries the
// per-view intro line and the view toggles; each page supplies its own
// heading through `title` (the /index page) or its own section head
// above (the homepage).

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

type ViewMode = "index" | "grid" | "stream" | "timeline" | "map";

// The view lives in the URL (?view=motifs / grid / map / timeline /
// stream) so each view is a shareable deep link on both /index and the
// homepage, which share this component. "motifs" is the canonical
// spelling for the internal "index" mode; view=index is accepted as an
// alias. A missing or unknown view falls back to the page default.
const parseViewParam = (value: string | null): ViewMode | null => {
  if (value === "motifs" || value === "index") return "index";
  if (value === "grid" || value === "map" || value === "timeline" || value === "stream") return value;
  return null;
};

const IndexViews = ({ title, headerClassName, defaultView = "stream", catalogButtons = false }: { title?: string; headerClassName?: string; defaultView?: ViewMode; catalogButtons?: boolean }) => {
  const { lang, t } = useLanguage();
  const zh = lang === "zh";
  const { data } = useProducts(true);
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const view: ViewMode = parseViewParam(searchParams.get("view")) ?? defaultView;
  // Switching views writes ?view= into the URL (push, so back/forward
  // restore the view) while preserving lang and any other params, and
  // the hash, which setSearchParams would drop.
  const setView = (mode: ViewMode) => {
    const params = new URLSearchParams(location.search);
    params.set("view", mode === "index" ? "motifs" : mode);
    navigate({ pathname: location.pathname, search: params.toString(), hash: location.hash });
  };
  const [searchQuery, setSearchQuery] = useState("");
  const [matchedCount, setMatchedCount] = useState(0);
  const [highlighted, setHighlighted] = useState<string | null>(null);
  const highlightTimer = useRef<number | null>(null);


  // The same set the default shop grid shows: storefront items that are
  // for sale as a category (sold out items stay, badged as sold).
  const itemsById = useMemo(() => {
    const map = new Map<string, ShopItem>();
    for (const p of (data ?? []) as ShopItem[]) {
      if ((p.showInStorefront !== false || motifOnlyItemIds.has(p.id)) && (p.notForSale !== true || motifOnlyItemIds.has(p.id))) map.set(p.id, p);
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
    const forSale = items.filter((p) => !p.soldOut && p.notForSale !== true);
    const parts = [pickLang(lang, `共 ${items.length} 件`, `${items.length} works`)];
    parts.push(pickLang(lang, `${forSale.length} 件可买`, `${forSale.length} for sale`));
    if (forSale.length > 0) {
      const lowest = Math.min(...forSale.map((p) => p.price));
      parts.push(pickLang(lang, `$${lowest} 起`, `from $${lowest}`));
    }
    return parts.join(pickLang(lang, "，", ", "));
  };

  const renderMotif = (motif: Motif) => {
    const items = motif.items
      .map((id) => itemsById.get(id))
      .filter((p): p is ShopItem => Boolean(p));
    if (items.length === 0) return null;
    const name = pickLang(lang, motif.nameZh, motif.nameEn);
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
              {pickLang(lang, "参见", "See also")}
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
                  {pickLang(lang, other.nameZh, other.nameEn)}
                </button>
              );
            })}
          </div>
          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
            {items.map((p) => {
              const title = pickLang(lang, p.title_zh, p.title) || p.name;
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
                    {p.notForSale ? t.productDetails.notForSale : p.soldOut ? t.productDetails.soldOut : p.priceLabel ?? `$${p.price}`}
                  </p>
                </Link>
              );
            })}
          </div>
          {motif.id === "featured-by-sfmoma" && (
            <div className="mt-6">
              <Link
                to="/featured-by-sfmoma"
                className="inline-block border border-border px-3 py-2 text-xs uppercase tracking-[0.14em] transition-colors hover:bg-foreground hover:text-background"
              >
                {pickLang(lang, "看完整目录", "View the full catalog")}
              </Link>
            </div>
          )}
        </div>
      </section>
    );
  };

  const toggleButton = (mode: ViewMode, label: string) => (
    <button
      type="button"
      onClick={() => setView(mode)}
      className={`border border-foreground/60 px-5 py-2.5 text-sm font-semibold uppercase tracking-[0.14em] transition-colors ${
        view === mode ? "bg-foreground text-background" : "hover:bg-foreground hover:text-background"
      }`}
    >
      {label}
    </button>
  );

  return (
    <>
      <section className={`${headerClassName} ${view === "grid" ? "pb-12" : ""}`}>
        {title && <h1 className="shop-title text-3xl leading-none md:text-4xl">{title}</h1>}
        <div className={`flex flex-wrap items-center gap-2.5 ${title ? "mt-6" : ""}`}>
          <span className="mr-1 text-sm font-semibold uppercase tracking-[0.14em]">{pickLang(lang, "切换视图", "Switch view")}</span>
          {toggleButton("grid", pickLang(lang, "网格", "Grid"))}
          {toggleButton("map", pickLang(lang, "地图", "Map"))}
          {toggleButton("timeline", pickLang(lang, "时间线", "Timeline"))}
          {toggleButton("stream", pickLang(lang, "河流", "Stream"))}
          {toggleButton("index", pickLang(lang, "母题", "Motifs"))}
          {catalogButtons && (
            <div className="ml-2 flex items-center gap-2 border-l border-border pl-2">
              <CatalogPrintButtons />
            </div>
          )}
        </div>
        <div className="mt-5 flex flex-wrap items-start justify-between gap-x-8 gap-y-4">
          <p className="max-w-xl text-sm text-muted-foreground">
            {view === "stream"
              ? zh
                ? "全店系列，按年份流动。把光标移到图上，查看所选年份的作品。"
                : "The shop's series, flowing by year. Move cursor on the graph to view works by the selected year."
              : view === "timeline"
                ? zh
                  ? "精选项目，及其展览与获奖记录。"
                  : "Selected projects, with their exhibition and award history"
                : view === "grid"
                  ? zh
                    ? "全店作品，一张网格看全。"
                    : "Every work in the shop, in one grid."
                  : view === "map"
                      ? zh
                        ? "全店作品，一张图。我在中心。拖动看，滚轮缩放。"
                        : "The whole shop as one map, the artist at the centre. Drag to explore, scroll to zoom."
                      : zh
                      ? "全店作品，按母题重新排。"
                      : "Every work in the shop, filed by motif."}
          </p>
          {view === "grid" && (
            <div className="ml-auto w-full max-w-sm">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="text"
                  aria-label={t.productGrid.searchPlaceholder}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 rounded-none font-helvetica text-sm bg-transparent border-x-0 border-t-0 border-b border-border transition-colors duration-300 ease-out focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-foreground"
                />
              </div>
              {searchQuery.trim() && (
                <p className="mt-2 font-helvetica text-xs text-muted-foreground text-right">
                  {matchedCount} {matchedCount === 1 ? t.productGrid.matchedProduct : t.productGrid.matchedProducts}
                </p>
              )}
            </div>
          )}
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
      ) : view === "map" ? (
        <MindMapView />
      ) : view === "grid" ? (
        <ProductGrid
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onMatchCountChange={setMatchedCount}
          matchedCount={matchedCount}
          hideOrderButton
          hideShippingLabel
          compactTop
          hideSearch
          showHighlightFilter
          showSfmomaFilter
          mobileTwoColumns
        />
      ) : (
        <div className="mt-10">{motifs.map(renderMotif)}</div>
      )}
    </>
  );
};

export default IndexViews;
