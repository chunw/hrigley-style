import { pickLang } from "@/lib/bilingual";
import { useEffect, useMemo, useRef, useState } from "react";
import { Search, SlidersHorizontal, ChevronDown } from "lucide-react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import ProductCard from "./ProductCard";
import { useProducts, getArtboxPrintCount, getPrintSizes } from "@/hooks/useProducts";
import { withInches } from "@/lib/dimensions";
import { getProductCategories, getProductCategoriesZh, getProductCollections, getProductCollectionsZh } from "@/lib/products";
import { isHighlightedGridItem } from "@/lib/highlighted";
import { isFeaturedBySfmomaItem } from "@/lib/motifIndex";

import { getCollectionCatalogLink } from "@/lib/collectionLinks";
import { catalogMeta as spiritCatalogMeta } from "@/lib/21spirit";
import { catalogMeta as photoCatalogMeta } from "@/lib/photography";
import { seriesList as watercolorSeriesList } from "@/lib/watercolors";
import { catalogMeta as remainsCatalogMeta } from "@/lib/remains";
import { SERIES_CATALOG_COUNTS } from "@/lib/seriesCounts";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/contexts/LanguageContext";


// Fixed display order for the Collections sidebar section, deliberately curated
// rather than derived from product array order: the site's series order, the
// same order as the homepage series tiles (Remains first, Slightly Useful
// Object last). Anything not listed here falls in after these, in whatever
// order it's first encountered.
const COLLECTION_ORDER = [
  "Remains",
  "Notes from the Road",
  "Residuals",
  "Still Things",
  "In the Spirit of the 21st Century",
  "Inner Wilderness",
  "Slightly Useful Object",
];

// Product records tag this series with the short collection name
// "21 Spirit", while the catalog series above carries the long name.
// They are one series (owner call, 2026-12-14: one category only),
// so the sidebar normalizes the short name onto the long one instead of
// listing the same series twice, once per spelling.
const COLLECTION_ALIASES: Record<string, string> = {
  "21 Spirit": "In the Spirit of the 21st Century",
  // Postcards merged into Stationery (her call, 2026-12-18); old
  // ?category=Postcards deep links land on Stationery.
  "Postcards": "Stationery",
};
const normalizeCollection = (name: string) => COLLECTION_ALIASES[name] ?? name;

// Series whose works live in the catalog data files, not in product
// `collections` fields, so they never appear in the product-derived
// Collections list on their own. The sidebar merges them in from their
// catalog data (owner call, 2026-12-06: every series with a catalog page
// belongs in the list). Each links out to its catalog via
// lib/collectionLinks, like the product collections do. The count is the
// number of works that series' own catalog page lists, the same number
// printed on that page; the ZH label comes from the same data files.
const watercolorSeriesZh = (englishName: string) =>
  watercolorSeriesList.find((s) => s.englishName === englishName)?.chineseName;
const SERIES_COLLECTION_COUNTS = SERIES_CATALOG_COUNTS;
const SERIES_COLLECTION_ZH: Record<string, string | undefined> = {
  "Remains": remainsCatalogMeta.zh,
  "In the Spirit of the 21st Century": spiritCatalogMeta.zh,
  "Inner Wilderness": photoCatalogMeta.zh,
  "Residuals": watercolorSeriesZh("Residuals"),
  "Still Things": watercolorSeriesZh("Still Things"),
  "Notes from the Road": watercolorSeriesZh("Notes from the Road"),
};

// One shared treatment for every filter item in the sidebar (categories,
// the Highlighted toggle, print sizes, collections), so the selected state
// reads the same everywhere: the site pink (bg-primary, the highlight
// star's pink) as a flat background with white text and icons (owner's
// final call, 2026-12-04, replacing the earlier black-text version). The
// selected item is a proper button-shaped block: even padding on all four
// sides, square corners like every other button on the site, its left
// edge flush with the unselected rows, and a small negative vertical
// margin so the taller block doesn't push its neighbours around. The
// idle state's pb-1 lives in FILTER_BUTTON_IDLE so it never fights the
// active state's py-2. The text-left matters: a button's UA default is
// text-align center, which centred any label long enough to wrap (the
// Spirit collection entry) instead of keeping every row on the same
// left edge. The base is inline-flex with items-center so the label
// sits vertically centred in the padded block by construction: with
// plain inline flow the Highlighted button's star glyph skewed its
// line box and the text rode high in the pink block (her catch,
// 2026-12-07).
const FILTER_BUTTON_BASE = "category-label text-sm text-left inline-block border-b lg:border-b-0 lg:border-l lg:pl-3 transition-colors";
const FILTER_BUTTON_IDLE = "pb-1 border-transparent text-muted-foreground hover:border-foreground hover:text-foreground";
const FILTER_BUTTON_ACTIVE = "bg-primary text-white border-transparent px-3 py-2 -my-1";

interface ProductGridProps {
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  onMatchCountChange?: (count: number) => void;
  matchedCount?: number;
  hideOrderButton?: boolean;
  hideShippingLabel?: boolean;
  filterMode?: "default" | "all" | "hidden";
  /** Restrict this grid to a single category (e.g. a dedicated series page) and hide the category filter sidebar. */
  lockedCategory?: string;
  /**
   * The host page already supplies a section heading and the top spacing
   * (the homepage does). Drops the grid's own top padding and aligns the
   * search field to the content column instead of centring it, so the field,
   * the heading above it and the filter sidebar below share one left edge.
   */
  compactTop?: boolean;
  /**
   * Show a "Highlighted" toggle in the filter sidebar that narrows the
   * grid to the site-wide highlighted set: shop products plus watercolor
   * and photography works carrying the highlight flag, read from the one
   * shared reader in lib/highlighted. The homepage shop section opts in;
   * other grids keep the sidebar exactly as it was.
   */
  showHighlightFilter?: boolean;
  /**
   * Show a "Featured by SFMOMA" entry first in the Collections
   * section (her call, 2026-12-18), linking to the works in the /index motif entry
   * of the same name, read from lib/motifIndex so the two surfaces
   * always hold the same set. The label is the credit line itself and
   * stays in English in both languages, as on the index entry. The
   * homepage shop section opts in alongside showHighlightFilter.
   */
  showSfmomaFilter?: boolean;
  /**
   * Two products per row on phone-width screens instead of one. The
   * homepage shop section opts in (owner decision, Dec 2026); the other
   * grids using this component (Slightly Useful Object, All Items,
   * Hidden Items) keep the single-column phone layout.
   */
  mobileTwoColumns?: boolean;
  /**
   * The host renders the search field itself (IndexViews puts it right
   * aligned under the view switcher), so the grid skips its own.
   */
  hideSearch?: boolean;
  /**
   * Keep not-for-sale works in this grid, sorted after everything else.
   * The Slightly Useful Object catalog opts in (her call, 2026-12-19):
   * the strawberry choker is not for sale but still belongs in the
   * catalog, last. Other default grids keep hiding not-for-sale works.
   */
  includeNotForSale?: boolean;
}

const ProductGrid = ({ searchQuery, onSearchChange, onMatchCountChange, matchedCount = 0, hideOrderButton, hideShippingLabel, filterMode = "default", lockedCategory, compactTop = false, showHighlightFilter = false, showSfmomaFilter = false, mobileTwoColumns = false, hideSearch = false, includeNotForSale = false }: ProductGridProps) => {
  const { t, lang } = useLanguage();
  const zh = lang === "zh";
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedCategory, setSelectedCategory] = useState(() => lockedCategory ?? normalizeCollection(searchParams.get("category") ?? "ALL"));
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [highlightOnly, setHighlightOnly] = useState(false);
  const [sfmomaOnly, setSfmomaOnly] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const { data: products, isLoading, error } = useProducts(true);
  const firstMatchedCardRef = useRef<HTMLDivElement | null>(null);
  const gridTopRef = useRef<HTMLDivElement | null>(null);
  const sidebarRef = useRef<HTMLElement | null>(null);

  // Filters are deeplinkable: the active category/collection lives in the
  // ?category= URL param (the same param product detail pages already link to),
  // so a filtered view can be copied, shared and landed on directly. Build the
  // next URL from location manually, useSearchParams' setter drops the hash,
  // which would break deep links like /#products, mirroring LanguageContext.
  const setCategoryParam = (value: string, replace = false) => {
    const params = new URLSearchParams(location.search);
    if (value === "ALL") params.delete("category");
    else params.set("category", value);
    navigate(
      { pathname: location.pathname, search: params.toString(), hash: location.hash },
      { replace }
    );
  };

  // Switching any filter scrolls back to the "Shop everything" title
  // (her call, 2026-12-18, refining the 2026-12-14 scroll-to-top), so
  // the new result set is read from its heading, not the hero. Grids
  // without that title fall back to their own section top.
  const scrollToShopTitle = () => {
    // The sticky sidebar scrolls on its own; reset it too, or the
    // Highlighted toggle and Clear all filters stay hidden above.
    if (sidebarRef.current) sidebarRef.current.scrollTop = 0;
    const target =
      document.getElementById("shop-everything-title") ??
      document.getElementById("products") ??
      document.getElementById("shop");
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const handleFilterSelect = (value: string) => {
    setSelectedCategory(value);
    if (!lockedCategory) setCategoryParam(value);
    scrollToShopTitle();
  };

  // One reset for the whole sidebar (her call, 2026-12-18): Highlighted
  // and a category can both be active at once, so clearing takes one
  // control, back to ALL, landing on the "Shop everything" title.
  const hasActiveFilters =
    highlightOnly || sfmomaOnly || selectedSize !== null || selectedCategory !== "ALL";
  const handleClearAllFilters = () => {
    setHighlightOnly(false);
    setSfmomaOnly(false);
    setSelectedSize(null);
    setSelectedCategory("ALL");
    if (!lockedCategory) setCategoryParam("ALL");
    scrollToShopTitle();
  };

  // Pick up ?category= changes that didn't come from a sidebar click
  // (deep link navigation, browser back/forward).
  useEffect(() => {
    if (lockedCategory) return;
    const fromUrl = normalizeCollection(searchParams.get("category") ?? "ALL");
    if (fromUrl !== selectedCategory) setSelectedCategory(fromUrl);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);
  // The print-size filter belongs to the Fine Art Prints view; leaving that
  // view (sidebar click or URL change) clears it.
  useEffect(() => {
    setSelectedSize(null);
  }, [selectedCategory]);

  const normalizedSearchQuery = searchQuery?.trim() || "";
  const hasActiveSearch = normalizedSearchQuery.length > 0;

  // A product's filter tags are its categories (functional type, e.g. "Accessories")
  // plus its collections (named series, e.g. "21 Spirit"). Both are "includes" checks
  // since a product can belong to several of either, and they share one selection state
  // since their label strings live in separate namespaces.
  const visibleProducts = products?.filter((product) => {
    const storefrontMatch = filterMode === "hidden" ? product.showInStorefront === false : (filterMode === "all" || product.showInStorefront !== false);
    // Not-for-sale works never appear in the default shop grid; other grid
    // modes keep them and their cards carry the not-for-sale label instead
    // of a purchase entry (see ProductCard). A grid that opts in with
    // includeNotForSale keeps them too, sorted last below.
    const notForSaleMatch = includeNotForSale || filterMode !== "default" || (product as { notForSale?: boolean }).notForSale !== true;
    const lockedCategoryMatch = !lockedCategory || getProductCategories(product).includes(lockedCategory) || getProductCollections(product).includes(lockedCategory);
    return storefrontMatch && notForSaleMatch && lockedCategoryMatch;
  });
  const categories = ["ALL", ...Array.from(new Set(visibleProducts?.flatMap(p => getProductCategories(p)) || [])).sort((a, b) => a.localeCompare(b))];
  const collections = Array.from(new Set([
    ...(visibleProducts?.flatMap(p => getProductCollections(p).map(normalizeCollection)) || []),
    ...Object.keys(SERIES_COLLECTION_COUNTS),
  ])).sort((a, b) => {
    const indexA = COLLECTION_ORDER.indexOf(a);
    const indexB = COLLECTION_ORDER.indexOf(b);
    if (indexA === -1 && indexB === -1) return 0;
    if (indexA === -1) return 1;
    if (indexB === -1) return -1;
    return indexA - indexB;
  });
  // A ?category= value that matches no category or collection (a stale or
  // mistyped deep link) falls back to ALL instead of showing an empty grid.
  useEffect(() => {
    if (lockedCategory || !products) return;
    if (selectedCategory === "ALL") return;
    if (!categories.includes(selectedCategory) && !collections.includes(selectedCategory)) {
      setSelectedCategory("ALL");
      setCategoryParam("ALL", true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products, selectedCategory]);

  const tagCount = (tag: string, getTags: (p: typeof visibleProducts[number]) => string[]) => {
    if (tag === "ALL") return visibleProducts?.length ?? 0;
    return visibleProducts?.filter(p => getTags(p).includes(tag)).length ?? 0;
  };
  const tagLabel = (
    tag: string,
    getTags: (p: typeof visibleProducts[number]) => string[],
    getTagsZh: (p: typeof visibleProducts[number]) => string[],
    count: number,
  ) => {
    const label = (() => {
      if (tag === "ALL") return t.productGrid.categoryAll;
      let zhLabel: string | undefined;
      for (const product of visibleProducts || []) {
        const index = getTags(product).indexOf(tag);
        if (index !== -1 && getTagsZh(product)[index]) {
          zhLabel = getTagsZh(product)[index];
          break;
        }
      }
      return pickLang(lang, zhLabel ?? tag, tag);
    })();
    return <>{label} <span className="font-helvetica">({count})</span></>;
  };
  const categoryLabel = (cat: string) => tagLabel(cat, getProductCategories, getProductCategoriesZh, tagCount(cat, getProductCategories));
  const collectionLabel = (col: string) => {
    // Catalog-data series carry their catalog page's work count and ZH
    // series name; product collections keep the product-count label.
    const seriesCount = SERIES_COLLECTION_COUNTS[col];
    if (seriesCount !== undefined) {
      const label = pickLang(lang, (SERIES_COLLECTION_ZH[col] ?? col), col);
      return <>{label} <span className="font-helvetica">({seriesCount})</span></>;
    }
    return tagLabel(col, getProductCollections, getProductCollectionsZh, tagCount(col, getProductCollections));
  };

  // Print-size filter options for the Fine Art Prints view, generated from
  // the sizes those products actually sell at (smallest first, with counts).
  const fineArtProducts = (visibleProducts ?? []).filter(p => getProductCategories(p).includes("Fine Art Prints"));
  const sizeCounts = new Map<string, number>();
  for (const p of fineArtProducts) {
    for (const s of getPrintSizes(p)) sizeCounts.set(s, (sizeCounts.get(s) ?? 0) + 1);
  }
  const sizeArea = (key: string) => {
    const [w, h] = key.split("×").map(v => parseInt(v, 10));
    return (w || 0) * (h || 0);
  };
  const sizeOptions = [...sizeCounts.entries()].sort((a, b) => sizeArea(a[0]) - sizeArea(b[0]));

  const buildProductSearchText = (product: Record<string, unknown>) => {
    return Object.values(product)
      .filter((value) => typeof value === "string" || typeof value === "number")
      .map((value) => String(value).toLowerCase())
      .join(" ");
  };

  // The highlighted set is site-wide (shop products plus watercolor and
  // photography works) and is read from the one shared reader in
  // lib/highlighted; this grid recognises its own items by their grid id.
  // The count covers only items this grid can actually show, so a work
  // its data file keeps out of the storefront (showInStorefront: false)
  // is not promised here even though it carries the flag. Any entry
  // flagged later joins automatically.
  const highlightedCount = visibleProducts?.filter((p) => isHighlightedGridItem(p.id)).length ?? 0;

  // The Featured by SFMOMA set is the /index motif entry's item list,
  // read through lib/motifIndex; the count again covers only items
  // this grid can actually show.
  const sfmomaCount = visibleProducts?.filter((p) => isFeaturedBySfmomaItem(p.id)).length ?? 0;

  const filteredProducts = visibleProducts?.filter(product => {
    const categoryMatch = selectedCategory === "ALL" || getProductCategories(product).includes(selectedCategory) || getProductCollections(product).map(normalizeCollection).includes(selectedCategory);
    const searchText = buildProductSearchText(product as Record<string, unknown>);
    const searchMatch = !normalizedSearchQuery || searchText.includes(normalizedSearchQuery.toLowerCase());
    const sizeMatch = !selectedSize || getPrintSizes(product).includes(selectedSize);
    const highlightMatch = !highlightOnly || isHighlightedGridItem(product.id);
    const sfmomaMatch = !sfmomaOnly || isFeaturedBySfmomaItem(product.id);
    return categoryMatch && searchMatch && sizeMatch && highlightMatch && sfmomaMatch;
  });

  const sortedFilteredProducts = useMemo(
    () =>
      // Default view: the site-wide highlighted set leads the grid. The
      // set is read from the one shared reader in lib/highlighted (grid
      // items converted from the catalogs do not carry the flag on the
      // item itself, so the item's own `highlight` field is not enough).
      // The sort is stable, so every other item keeps its existing
      // order, and it only ever reorders the filtered result: any
      // category, size, search or highlighted-only selection the visitor
      // makes is applied first and never overridden.
      [...(filteredProducts || [])].sort(
        (a, b) =>
          // Not-for-sale works close the grid when a grid keeps them
          // (includeNotForSale); everywhere else none survive the filter
          // above, so this term is zero and the order is unchanged.
          Number((a as { notForSale?: boolean }).notForSale === true) -
            Number((b as { notForSale?: boolean }).notForSale === true) ||
          Number(isHighlightedGridItem(b.id)) -
            Number(isHighlightedGridItem(a.id))
      ),
    [filteredProducts]
  );

  useEffect(() => {
    onMatchCountChange?.(hasActiveSearch ? sortedFilteredProducts.length : 0);
  }, [hasActiveSearch, sortedFilteredProducts.length, onMatchCountChange]);

  useEffect(() => {
    if (!hasActiveSearch || sortedFilteredProducts.length === 0) {
      return;
    }

    firstMatchedCardRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  }, [hasActiveSearch, sortedFilteredProducts.length, normalizedSearchQuery]);

  if (isLoading) {
    return (
      <section className="py-16 bg-background min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="handwritten text-lg">{t.productGrid.loading}</p>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-16 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="handwritten text-lg text-destructive">{t.productGrid.error}</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="shop" className="bg-background">
      <div className={`max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 ${lockedCategory ? "xl:px-24" : ""}`}>
        {!hideSearch && (
        <div ref={gridTopRef} className={compactTop ? "max-w-xl mb-12" : "max-w-xl mx-auto pt-16 mb-16"}>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              aria-label={t.productGrid.searchPlaceholder}
              value={searchQuery || ""}
              onChange={(e) => onSearchChange?.(e.target.value)}
              className="pl-10 rounded-none font-helvetica text-sm bg-transparent border-x-0 border-t-0 border-b border-border transition-colors duration-300 ease-out focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-foreground"
            />
          </div>
          {hasActiveSearch && (
            <p className="mt-2 font-helvetica text-xs text-muted-foreground text-left">
              {matchedCount} {matchedCount === 1 ? t.productGrid.matchedProduct : t.productGrid.matchedProducts}
            </p>
          )}
        </div>
        )}

        <div className="lg:flex lg:items-start lg:gap-14 pb-20 lg:pb-28">
          {/* Filters, left sidebar on desktop, collapsible panel on mobile */}
          {!lockedCategory && (
            <aside ref={sidebarRef} className="filter-sidebar-scroll mb-6 lg:mb-0 lg:w-56 lg:shrink-0 lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto">
              <button
                type="button"
                onClick={() => setFiltersOpen((prev) => !prev)}
                className="font-helvetica flex w-full items-center justify-between gap-2 border border-border px-4 py-3 text-xs uppercase tracking-[0.15em] lg:hidden"
              >
                <span className="inline-flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4" />
                  {t.productGrid.filters}
                </span>
                <ChevronDown className={`h-4 w-4 transition-transform ${filtersOpen ? "rotate-180" : ""}`} />
              </button>

              <div className={`${filtersOpen ? "block" : "hidden"} lg:block mt-4 lg:mt-0 space-y-8 px-3 pb-4 pt-1`}>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleClearAllFilters}
                    className="font-helvetica text-xs uppercase tracking-[0.15em] text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground"
                  >
                    {t.productGrid.clearAllFilters}
                  </button>
                )}
                {showHighlightFilter && highlightedCount > 0 && (
                  <nav className="flex flex-col items-start gap-3">
                    <button
                      type="button"
                      onClick={() => { setHighlightOnly((prev) => !prev); scrollToShopTitle(); }}
                      aria-pressed={highlightOnly}
                      className={`${FILTER_BUTTON_BASE} ${highlightOnly ? FILTER_BUTTON_ACTIVE : FILTER_BUTTON_IDLE}`}
                    >
                      <span className="mr-1 leading-none" style={{ color: highlightOnly ? "rgb(255,255,255)" : "rgb(244,114,182)" }}>★</span>
                      {t.productGrid.highlighted} <span className="font-helvetica">({highlightedCount})</span>
                    </button>
                  </nav>
                )}

                <nav className="flex flex-col items-start gap-3">
                  {collections.length > 0 && (
                    <p className="font-helvetica text-[11px] uppercase tracking-[0.15em] text-muted-foreground">
                      {t.productGrid.categoryHeading}
                    </p>
                  )}
                  {categories.map((category) => (
                    <button
                      key={category}
                      onClick={() => handleFilterSelect(category)}
                      className={`${FILTER_BUTTON_BASE} ${
                        selectedCategory === category
                          ? FILTER_BUTTON_ACTIVE
                          : FILTER_BUTTON_IDLE
                      }`}
                    >
                      {categoryLabel(category)}
                    </button>
                  ))}
                </nav>

                {selectedCategory === "Fine Art Prints" && sizeOptions.length > 0 && (
                  <nav className="flex flex-col items-start gap-3">
                    <p className="font-helvetica text-[11px] uppercase tracking-[0.15em] text-muted-foreground">
                      {t.productGrid.sizeHeading}
                    </p>
                    <button
                      onClick={() => { setSelectedSize(null); scrollToShopTitle(); }}
                      className={`${FILTER_BUTTON_BASE} ${
                        selectedSize === null
                          ? FILTER_BUTTON_ACTIVE
                          : FILTER_BUTTON_IDLE
                      }`}
                    >
                      {t.productGrid.sizeAll} <span className="font-helvetica">({fineArtProducts.length})</span>
                    </button>
                    {sizeOptions.map(([size, count]) => (
                      <button
                        key={size}
                        onClick={() => { setSelectedSize(size === selectedSize ? null : size); scrollToShopTitle(); }}
                        className={`${FILTER_BUTTON_BASE} ${
                          selectedSize === size
                            ? FILTER_BUTTON_ACTIVE
                            : FILTER_BUTTON_IDLE
                        }`}
                      >
                        {pickLang(lang, withInches(`${size} 厘米`, "zh"), withInches(`${size} cm`, "en"))} <span className="font-helvetica">({count})</span>
                      </button>
                    ))}
                  </nav>
                )}

                {/* Collections close the sidebar, the original order (restored
                    2026-12-07): Highlighted, Categories, sizes, Collections. */}
                {(collections.length > 0 || (showSfmomaFilter && sfmomaCount > 0)) && (
                  <nav className="flex flex-col items-start gap-3">
                    <p className="font-helvetica text-[11px] uppercase tracking-[0.15em] text-muted-foreground">
                      {t.productGrid.collectionsHeading}
                    </p>
                    {showSfmomaFilter && sfmomaCount > 0 && (
                      <Link
                        to="/featured-by-sfmoma"
                        className={`${FILTER_BUTTON_BASE} ${FILTER_BUTTON_IDLE}`}
                      >
                        {pickLang(lang, "旧金山现代艺术博物馆 (SFMOMA) 精选", "Featured by San Francisco Museum of Modern Art (SFMOMA)")} <span className="font-helvetica">({sfmomaCount})</span>
                      </Link>
                    )}
                    {collections.map((collection) => (
                      <button
                        key={collection}
                        onClick={() => {
                          // Every collection with a catalog page of its own
                          // links out to it (shared map in
                          // lib/collectionLinks); one without a page keeps
                          // the in-place filter.
                          const catalogLink = getCollectionCatalogLink(collection);
                          if (catalogLink) navigate(catalogLink);
                          else handleFilterSelect(collection);
                        }}
                        className={`${FILTER_BUTTON_BASE} ${
                          selectedCategory === collection
                            ? FILTER_BUTTON_ACTIVE
                            : FILTER_BUTTON_IDLE
                        }`}
                      >
                        {collectionLabel(collection)}
                      </button>
                    ))}
                  </nav>
                )}

              </div>
            </aside>
          )}

          {/* Products Grid */}
          <div className="flex-1 min-w-0">
            {(hasActiveSearch || highlightOnly || sfmomaOnly) && sortedFilteredProducts.length === 0 ? (
              <div className="border border-destructive/40 bg-destructive/5 px-6 py-10 text-center">
                <p className="font-helvetica text-lg text-destructive">{t.productGrid.noResults}</p>
                {hasActiveSearch && (
                  <p className="font-helvetica text-sm text-muted-foreground mt-2">
                    {t.productGrid.noResultsDetail} "{normalizedSearchQuery}".
                  </p>
                )}
                <p className="font-helvetica text-sm text-muted-foreground mt-1">{t.productGrid.noResultsHint}</p>
              </div>
            ) : (
              <div className={`grid ${mobileTwoColumns ? "grid-cols-2 gap-x-4 gap-y-10" : "grid-cols-1 gap-x-6 gap-y-14"} sm:grid-cols-2 sm:gap-x-10 sm:gap-y-16 lg:gap-x-12 lg:gap-y-20 auto-rows-auto ${lockedCategory ? "lg:grid-cols-3 xl:grid-cols-3" : "lg:grid-cols-2 xl:grid-cols-3"}`}>
                {sortedFilteredProducts.map((product, index) => (
                  <div key={product.id} ref={index === 0 && hasActiveSearch ? firstMatchedCardRef : null} className="h-full">
                    <ProductCard
                      {...product}
                      highlighted={isHighlightedGridItem(product.id)}
                      highlightQuery={normalizedSearchQuery}
                      hideOrderButton={hideOrderButton}
                      hideShippingLabel={hideShippingLabel}
                      artboxPrintCount={getArtboxPrintCount(product.id)}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProductGrid;