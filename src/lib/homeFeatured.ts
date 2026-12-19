import { pickLang } from "@/lib/bilingual";
import { photographyWorks } from "./photography";
import { remainsWorks } from "./remains";
import { spiritWorks } from "./21spirit";
import { watercolors, seriesList, watercolorMainImage, watercolorPlaceTitle } from "./watercolors";
import { products } from "./products";
import { featuredBySfmomaItems } from "./motifIndex";
import { watercolorCatalogCount } from "./seriesCounts";

/**
 * Homepage curation only: which existing works open the site, and which image
 * fronts each series tile. No titles, prices or descriptions live here, every
 * label is looked up from the catalog modules below so the homepage can never
 * drift from the product data.
 */

/** Translation namespace that names each catalog, see `translations.ts`. */
export type CatalogKey =
  | "watercolorCatalog"
  | "remainsCatalog"
  | "spirit21Catalog"
  | "sfmomaCatalog"
  | "photographyCatalog"
  | "usefulCatalog";

export interface FeaturedWork {
  /** Stable key for React lists and the thumbnail controls. */
  key: string;
  titleEn: string;
  /** Undefined when the catalog has no Chinese title for this work. The hero
   *  drops such a work from the Chinese view rather than showing English in it. */
  titleZh?: string;
  image: string;
  path: string;
  catalog: CatalogKey;
  /** Award line for this work, shown under the hero stage when the work is
   *  on stage. Either language may be missing; a missing one simply means
   *  no line in that language, never a fallback to the other language. */
  awardEn?: string;
  awardZh?: string;
  /** Caption series line override, for entries that are not a catalog work
   *  (the highlighted products below): the series name in each language,
   *  from the series data, never a fallback to the other language. */
  subtitleEn?: string;
  subtitleZh?: string;
}

type Source = {
  id: string;
  title: string;
  titleZh?: string;
  /** A work's own card/cover image when it has one (the road postcards'
   *  printed card fronts, a photography cover): the stage shows that,
   *  not the bare main image (her catch on the NYC postcard, 2026-12-07:
   *  the main image has no lettering, the card front does). */
  cardImage?: string;
  coverImage?: string;
};

const pick = (works: Source[], id: string): Source | undefined => works.find((w) => w.id === id);

const pad = (id: string) => id.padStart(2, "0");

/**
 * The catalog works that open the homepage, ahead of the featured
 * products below. On 2026-12-04 she put the Alone Together poster
 * (spirit work 11) on the stage; earlier that day she had replaced the
 * last catalog work standing (Remains No. 1) with the bath mat product.
 * (Featured and highlight are separate switches; no highlight state was
 * touched by any of these moves.)
 */
const FEATURED_IDS: { catalog: CatalogKey; id: string }[] = [
  { catalog: "spirit21Catalog", id: "11" },
  // The NYC postcard (Notes from the Road #10, watercolor 55), added to
  // the featured works at her word on 2026-12-07.
  { catalog: "watercolorCatalog", id: "55" },
];

/**
 * Award lines for featured works that have one, kept on record even
 * after the work leaves the rotation: Remains No. 1's line (verbatim
 * from the site's existing copy) and Rebirth's, which left in the
 * 2026-12-04 narrowing. Neither is on the current stage.
 */
const AWARDS: Record<string, { en: string; zh: string }> = {
  "remainsCatalog-1": {
    en: "Remains — Official Selection, 2024 London International Creative Competition",
    zh: "《遗迹》——2024年伦敦国际创意大赛官方入选",
  },
  "photographyCatalog-3": {
    en: "Rebirth, Official Nominee in Fine Art, 15th International Color Awards, 2022",
    zh: "《重生》，第15届国际色彩大奖艺术类官方提名，2022年",
  },
};

const SOURCES: Record<
  Exclude<CatalogKey, "usefulCatalog">,
  { works: Source[]; imageDir: string; detailBase: string }
> = {
  remainsCatalog: { works: remainsWorks, imageDir: "/remains", detailBase: "/remains" },
  spirit21Catalog: { works: spiritWorks, imageDir: "/21spirit", detailBase: "/21spirit" },
  photographyCatalog: { works: photographyWorks, imageDir: "/photography", detailBase: "/photography" },
  watercolorCatalog: { works: watercolors, imageDir: "/watercolors", detailBase: "/watercolors" },
};

const catalogFeaturedWorks: FeaturedWork[] = FEATURED_IDS.flatMap(({ catalog, id }) => {
  if (catalog === "usefulCatalog") return [];
  const source = SOURCES[catalog];
  const work = pick(source.works, id);
  if (!work) return [];
  const award = AWARDS[`${catalog}-${id}`];
  // A road work fronts the stage under its place title, the same
  // derivation the road catalog and its detail page use (2026-12-08).
  const wc = catalog === "watercolorCatalog" ? watercolors.find((w) => w.id === id) : undefined;
  // Caption series line from the work's own series, never the catalog
  // name: the NYC road postcard read "水彩视界" (the watercolor
  // catalog's name) instead of 行旅拾记 (her catch, 2026-12-14).
  const wcSeries = wc ? seriesList.find((s) => s.id === wc.series) : undefined;
  const seriesLine: Record<string, { en: string; zh: string }> = {
    remainsCatalog: { en: "Remains", zh: "遗迹" },
    spirit21Catalog: { en: "In the Spirit of the 21st Century", zh: "21世纪精神" },
    photographyCatalog: { en: "Inner Wilderness", zh: "内在荒原" },
  };
  const subtitleEn = wcSeries?.englishName ?? seriesLine[catalog]?.en;
  const subtitleZh = wcSeries?.chineseName ?? seriesLine[catalog]?.zh;
  const titleEn = wc ? (watercolorPlaceTitle(wc, false) ?? wc.title) : work.title;
  const titleZh = wc ? (watercolorPlaceTitle(wc, true) ?? wc.titleZh) : work.titleZh;
  return [
    {
      key: `${catalog}-${id}`,
      titleEn,
      titleZh,
      image: work.cardImage ?? work.coverImage ?? `${source.imageDir}/${pad(id)}/main-wm-20261219.jpg`,
      path: `${source.detailBase}/${id}`,
      catalog,
      ...(subtitleEn ? { subtitleEn } : {}),
      ...(subtitleZh ? { subtitleZh } : {}),
      ...(award ? { awardEn: award.en, awardZh: award.zh } : {}),
    },
  ];
});

/**
 * Featured products, the whole stage since 2026-12-04, in the order the
 * artist picked them: bath mat, Remains tote, postcard packet (the two
 * Remains pieces sit next to each other, her call on 2026-12-04). Only
 * the picks live here (her correction, 2026-12-08: featured works are
 * not hard-coded); every title, image and caption line is read from the
 * product record, so the stage can never drift from the shop data. The
 * caption line is the product's own collection when it has one, else
 * the named series' name from the series data, else the hero's catalog
 * subtitle.
 */
const PRODUCT_FEATURED_IDS: { id: string; catalog: CatalogKey; seriesSlug?: string }[] = [
  { id: "every-flush-bath-mat", catalog: "remainsCatalog" },
  { id: "tote", catalog: "remainsCatalog" },
  { id: "notes-from-the-road-postcard-packet", catalog: "watercolorCatalog", seriesSlug: "notes-from-the-road" },
];

const productFeaturedWorks: FeaturedWork[] = PRODUCT_FEATURED_IDS.flatMap(({ id, catalog, seriesSlug }) => {
  const product = products.find((p) => p.id === id);
  if (!product) return [];
  const series = seriesSlug ? seriesList.find((s) => s.slug === seriesSlug) : undefined;
  const subtitleEn = product.collections?.[0] ?? series?.englishName;
  const subtitleZh = product.collections_zh?.[0] ?? series?.chineseName;
  return [
    {
      key: `product-${id}`,
      titleEn: product.title,
      titleZh: product.title_zh,
      image: product.image_url,
      path: `/product/${id}`,
      catalog,
      ...(subtitleEn ? { subtitleEn } : {}),
      ...(subtitleZh ? { subtitleZh } : {}),
    },
  ];
});

export const featuredWorks: FeaturedWork[] = [...catalogFeaturedWorks, ...productFeaturedWorks];

export interface LocalizedFeaturedWork extends FeaturedWork {
  /** The work's title in the requested language. */
  title: string;
  /** The work's award line in the requested language, when it has one. */
  award?: string;
  /** The caption series line in the requested language, when the entry
   *  carries its own (highlighted products); otherwise the hero reads the
   *  catalog subtitle. */
  subtitle?: string;
}

/**
 * The featured works that carry a title in `lang`. English is never used to
 * fill a gap in the Chinese view (or the other way round): a work the catalog
 * has not translated simply isn't featured in that language.
 */
export const featuredWorksFor = (lang: "en" | "zh" | "bi"): LocalizedFeaturedWork[] =>
  featuredWorks.flatMap((work) => {
    const title = pickLang(lang, work.titleZh, work.titleEn);
    const award = pickLang(lang, work.awardZh, work.awardEn);
    const subtitle = pickLang(lang, work.subtitleZh, work.subtitleEn);
    return title ? [{ ...work, title, ...(award ? { award } : {}), ...(subtitle ? { subtitle } : {}) }] : [];
  });

export interface SeriesTileData {
  to: string;
  catalog: CatalogKey;
  /** Cover image, and the one swapped in on hover. */
  image: string;
  hoverImage: string;
  /** Tailwind object-position class, tuned per cover so nothing important is cropped away. */
  focus: string;
  /** Title override for tiles that are one series inside a catalog (the
   *  watercolour series below): the series name in each language, read
   *  from the series data, never a fallback to the other language. */
  titleEn?: string;
  titleZh?: string;
  /** Work count for those same tiles, counted the way the watercolour
   *  catalog page counts a series (its works that are not hidden). */
  count?: number;
}

/**
 * Cover overrides for the watercolour series tiles, keyed by series slug:
 * a series listed here fronts the named image instead of its first visible
 * work. The hover swap still comes from the series derivation below.
 */
const WATERCOLOR_TILE_COVER_OVERRIDES: Record<string, string> = {
  // Still Things fronts the red dog (watercolours id 12, the featured
  // Still Things #7), not the series' first visible work.
  "still-things": "/watercolors/12/main-wm-20261219.jpg",
  // Residuals fronts watercolours id 54 (Residuals #26), on her call
  // (2026-12-03), not the series' first visible work.
  "residuals": "/watercolors/54/main-wm-20261219.jpg",
  // Notes from the Road fronts her car watercolour (a compressed copy of
  // her upload, 2026-12-04), not the series' first visible work.
  "notes-from-the-road": new URL("../assets/homepage/notes-road-car-cover-20261204-wm-20261219.jpg", import.meta.url).href,
};

/**
 * Hover overrides for the watercolour series tiles, keyed by series slug:
 * a series listed here swaps in the named work's main image on hover
 * instead of its second visible work.
 */
const WATERCOLOR_TILE_HOVER_OVERRIDES: Record<string, string> = {
  // Still Things hovers to David and Ice Cream (watercolours id 43),
  // on her call (2026-12-07).
  "still-things": "43",
  // Notes from the Road hovers to the Chiang Mai street scene
  // (watercolours id 50, Ratchadamnoen Road), on her call (2026-12-07).
  "notes-from-the-road": "50",
};

/**
 * The three watercolour series as tiles of their own, derived from the
 * series data the same way the catalogs page derives them: first two
 * visible works of each series for the cover and the hover swap (with
 * the per-series overrides above), and the visible-work count the
 * series page itself shows.
 */
/**
 * Series whose tile cover and hover images trade places, on her call
 * (2026-12-18): Notes from the Road now fronts the Chiang Mai street
 * scene (watercolours id 50) and hovers to her car watercolour.
 */
const WATERCOLOR_TILE_SWAPPED = new Set(["notes-from-the-road"]);

const watercolorSeriesTiles: SeriesTileData[] = seriesList
  .filter((s) => !s.hidden)
  .map((s) => {
    const works = watercolors.filter((w) => w.series === s.id && !w.hidden);
    const img = (w: (typeof works)[number]) => watercolorMainImage(w);
    const hoverWork = WATERCOLOR_TILE_HOVER_OVERRIDES[s.slug]
      ? watercolors.find((w) => w.id === WATERCOLOR_TILE_HOVER_OVERRIDES[s.slug])
      : undefined;
    const cover = WATERCOLOR_TILE_COVER_OVERRIDES[s.slug] ?? img(works[0]);
    const hover = hoverWork ? img(hoverWork) : img(works[1] ?? works[0]);
    const swapped = WATERCOLOR_TILE_SWAPPED.has(s.slug);
    return {
      to: `/watercolor-catalog/${s.slug}`,
      catalog: "watercolorCatalog" as CatalogKey,
      image: swapped ? hover : cover,
      hoverImage: swapped ? cover : hover,
      focus: "object-center",
      titleEn: s.englishName,
      titleZh: s.chineseName,
      count: watercolorCatalogCount(s.slug),
    };
  });

/**
 * The homepage series tiles, in the order the homepage introduces them:
 * Remains first (her call, 2026-12-04), then the three watercolour
 * series and the other art series in their existing order, with the
 * everyday objects (Slightly Useful Objects) last.
 */
export const seriesTiles: SeriesTileData[] = [
  {
    // Cropped from the top: this painting carries its own caption along the
    // bottom edge, which would otherwise sit under the tile title.
    to: "/remains-catalog",
    catalog: "remainsCatalog",
    image: "/remains/01/main-wm-20261219.jpg",
    hoverImage: "/remains/04/main-wm-20261219.jpg",
    focus: "object-top",
  },
  ...watercolorSeriesTiles,
  {
    // Cover: Climate Collapse & The War Against Powered Interest
    // (spirit works id 2), the piece she picked to front the series.
    to: "/21spirit-catalog",
    catalog: "spirit21Catalog",
    // Hover swap: Alone Together (spirit work id 11), on her call
    // (2026-12-07).
    image: "/21spirit/02/main-wm-20261219.jpg",
    hoverImage: "/21spirit/11/main-wm-20261219.jpg",
    focus: "object-[center_95%]",
  },
  {
    to: "/photography-catalog",
    catalog: "photographyCatalog",
    // Cover and hover traded places on her call (2026-12-18): the
    // Highland cow, Scottish Highlands #3 (photography work id 15),
    // fronts the tile now, and Rebirth (photography work id 3) is
    // the hover swap.
    image: "/photography/15/main-wm-20261219.jpg",
    hoverImage: "/photography/03/main-wm-20261219.jpg",
    focus: "object-center",
  },
  {
    to: "/slightlyusefulobject",
    catalog: "usefulCatalog",
    image: new URL("../assets/homepage/suo-tile-cover-20261206-wm-20261219.jpg", import.meta.url).href,
    // Hover swap: the spiked cake necklace in hand, the file she sent
    // on 2026-12-18 as this tile's second image.
    hoverImage: new URL("../assets/homepage/suo-tile-hover-cake-necklace-20261218-wm-20261219.jpg", import.meta.url).href,
    focus: "object-center",
  },
  {
    // The SFMOMA-featured selection gets a homepage tile like every
    // other catalog (her call, 2026-12-08); it stands last among the
    // series tiles (her call, 2026-12-09). Cover: the Decay
    // postcard cover (her call, 2026-12-18, after preview); hover
    // swap: the Death Valley packet cover. The count reads the motif
    // entry's own list, the same list the catalog page shows.
    to: "/featured-by-sfmoma",
    catalog: "sfmomaCatalog",
    image: new URL("../assets/products/self-portrait-card/cover-wm-20261219.jpg", import.meta.url).href,
    hoverImage: "/photography/06/packet-cover-wm-20261219.jpg",
    focus: "object-center",
    count: featuredBySfmomaItems.size,
  },
];
