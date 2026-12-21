import { useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { createPortal } from "react-dom";
import { ArrowLeft, ChevronLeft, ChevronRight, Download, Maximize, Minimize } from "lucide-react";
import "./catalog-book.css";
import { usePageMeta } from "@/hooks/usePageMeta";
import { artistBioHTML } from "@/lib/artistBio";
import { SHOP_URL, SITE_URL } from "@/lib/constants";
import { getCombinedCatalogSections, type CatalogItem, type CatalogSection, type CatalogSectionKey } from "@/lib/printCatalog";
import { translations, type Translations } from "@/lib/translations";
import { PAGE_BACKGROUNDS, hexToRgb, isHexPageBg, rgbToHex, type PageBgKind, type PageBgValue } from "@/lib/pageBackgrounds";
import { IMAGE_EDITS } from "@/lib/imageEdits";
import { PAGE_BACKGROUND_IMAGES, type PageBgImage } from "@/lib/pageBackgroundImages";
import { BOOK_SERIES, RESIDUALS_HILL_REVIEW } from "@/lib/bookSeries";
import { SERIES_PLATES, NI_STILLS_LEAD_TEXT, NI_STILLS_PARA_EN, NI_STILLS_PARA_ZH, REMAINS_LIMO_TEXT, DEATH_VALLEY_PLATES, SAHARA_EXTRA_PLATES, SAHARA_SHEET_PLATES, RESIDUALS_EXTRA_PLATES, RESIDUALS_TOFU_DIPTYCH, EL_OTRO_EXTRA_PLATES, THEATER_ANGKOR_PLATE, ROAD_EXTRA_PLATES, ROAD_MEXICO_PLATES, ICELAND_PLATES, REMAINS_ORIGIN_PLATES, REMAINS_PROVENANCE_PLATES, PRE_IPHONE_ERA_PLATE, ROAD_THAILAND_SPREAD_PLATE, SPIRIT_EXHIBITION_PLATES, SPIRIT_NEW_PLATES, SUO_INTRO_EN, SUO_INTRO_ZH, SUO_LEAD_PLATE } from "@/lib/seriesPlates";
import { SPIRIT_BACKGROUNDS, SPIRIT_MOMENT, SPIRIT_SOURCES } from "@/lib/spiritBackgrounds";
import { photographyWorks } from "@/lib/photography";
import { EXHIBITIONS, PART_PUBLICATIONS, PART_WEBSITES } from "@/lib/exhibitions";
import { watercolors, watercolorThumbImage } from "@/lib/watercolors";
import { spiritWorks, spiritCoverImage } from "@/lib/21spirit";
import { products } from "@/lib/products";
import { motifs } from "@/lib/motifIndex";
import { TIMELINE_PARTS, TIMELINE_SERIES, TIMELINE_YEARS, type TimelineSeries } from "@/lib/bookTimeline";
import { REMAINS_CLAY_FIGURE } from "@/lib/remainsClayFigure";

// ── Book geometry ─────────────────────────────────────────────────────────────
// US Letter trim so the PDF prints 1:1 on a home/office printer, and matches the standard
// 8.5 × 11 in portrait size offered by print-on-demand services (Lulu, Blurb, IngramSpark).
const TRIM_W = 8.5;
const TRIM_H = 11;
const BLEED = 0.125;
const PX_PER_IN = 96;
// Spine width estimate for a perfect-bound paperback on ~80# (120gsm) uncoated stock:
// pages / 444 in + 0.06 in for the cover board. Swap in your printer's own formula.
export const spineWidth = (pages: number) => Math.round((pages / 444 + 0.06) * 1000) / 1000;

type Part = "complete" | "interior" | "cover";
type Side = "verso" | "recto" | "single";

interface Chapter {
  key: string;
  number: number;
  title: string;
  titleEn?: string;
  titleZh?: string;
  descriptionHtml: string;
  items: { item: CatalogItem; plate: number }[];
  years: string;
  seriesOnly?: boolean;
  /** A big-chapter opening (the websites triptych): paginated like a
   * chapter but stands outside the chapter numbering — number 0, and no
   * num-box in the contents, on the opener or on its essay pages. */
  partIntro?: boolean;
  /** A big chapter's own opening chapter (Inner Wilderness, the objects
   * chapter): keeps its number and plates, but its opener and essay head
   * take the part treatment — rust ground, oversized title. */
  partHead?: boolean;
  seriesTextId?: string;
  /** A chapter may hold back this many trailing essay chunks so paginate()
   * emits them right after the plate whose image_url matches, instead of
   * with the chapter's leading essays. Set where the chapter's essay chunks
   * are built (shop chapter only: the ceramics method note). */
  essayAfterPlate?: { imageUrl: string; trailingChunks: number };
  /** A single plate that opens the chapter, ahead of its leading
   * essays: paginate() emits it right behind the opener spread, so it
   * lands on the verso facing the first essay page (shop chapter
   * only: Mundane Details of Life ahead of her introduction). */
  leadPlate?: CatalogItem;
  /** The multi-passage form of essayAfterPlate: several held-back trailing
   * essay segments, in plate-run order, each emitted right after its own
   * marked plate (road chapter: the Colombia diary after the Medellín
   * plate, the Thailand note after the last Thailand plate, the Costa
   * Rica note after the Costa Rica plate). When set, it
   * supersedes essayAfterPlate for the chapter. */
  essayAfterPlates?: { imageUrl: string; trailingChunks: number }[];
  /** Illustrated long-text chapters (her direction, 2026-11-05): the essay
   * runs in English/Chinese paragraph pairs and specific plates belong at
   * specific points inside that flow. Maps a plate's image_url to the
   * number of essay chunks paginate() emits before that plate. Plates of
   * the chapter that are not listed are emitted after the essay flow, in
   * their original order. Set where the chapter's essay chunks are built. */
  plateBreaks?: Record<string, number>;
  /** Anchor order for plates that share the same break chunk (they are
   * emitted as a group after that chunk, in this order). */
  plateAnchorOrder?: string[];
}

type PageSpec =
  | { kind: "title" }
  | { kind: "clay-figure" }
  | { kind: "colophon" }
  | { kind: "contents"; chunk: number }
  | { kind: "preface"; chunk: number }
  | { kind: "painting-intro"; chunk: number }
  | { kind: "opener"; half: "left" | "right"; chapter: Chapter; titleSpread?: boolean }
  | { kind: "essay"; chapter: Chapter; chunk: number }
  | { kind: "chapterPreface"; chapter: Chapter }
  | { kind: "plateLeadText"; chapter: Chapter; html: string; enHtml?: string }
  | { kind: "stillsQuiet"; chapter: Chapter; topHtml: string; aboveHtml: string; belowHtml: string }
  | { kind: "stillsStack"; chapter: Chapter; first: CatalogItem; second: CatalogItem }
  | { kind: "exhibitions"; chapter: Chapter }
  | { kind: "part-exhibitions"; part: number; chunk: number }
  | { kind: "plate"; chapter: Chapter; item: CatalogItem; plate: number; leadCaptionItem?: CatalogItem }
  | { kind: "plateGrid"; chapter: Chapter; entries: { item: CatalogItem; plate: number }[] }
  | { kind: "plateSpread"; half: "left" | "right"; chapter: Chapter; entries: { item: CatalogItem; plate: number }[] }
  | { kind: "bleed"; half: "left" | "right"; chapter: Chapter; item: CatalogItem }
  | { kind: "meaningless"; half: "left" | "right"; chapter: Chapter }
  | { kind: "aphorism"; half: "left" | "right"; aphorism: Aphorism }
  | { kind: "motto"; chapter: Chapter; text: { en: string; zh: string }; keySuffix?: string }
  | { kind: "about"; chunk: number }
  | { kind: "collage"; chunk: number }
  | { kind: "spirit-sources"; chapter: Chapter }
  | { kind: "closing"; half: "left" | "right" }
  | { kind: "reverse-index"; chunk: number }
  | { kind: "motif-index"; chunk: number }
  | { kind: "canva"; page: number }
  | { kind: "timeline"; half: "left" | "right" | "single" }
  | { kind: "blank" };

export interface InteriorPage {
  spec: PageSpec;
  number: number;
}

/** Facsimile pages printed full bleed, edge to edge, instead of framed
 * inside the page (her direction, 2026-11-08: the light-blue cloth page,
 * p. 18, fills the sheet; aligned right when cover-fit so the crop eats
 * the scan's blank margin, not the painting). The set stands empty
 * since 2026-11-15: p. 18 — its only member — is deleted from the book
 * (see the deletion note at CANVA_KEPT_PAGES below). */
const CANVA_FULL_BLEED_PAGES = new Set<number>([]);

const CHAPTER_TITLE: Record<CatalogSectionKey, (t: Translations) => string> = {
  spirit: (t) => t.spirit21Catalog.subtitle,
  remains: (t) => t.remainsCatalog.subtitle,
  watercolor: (t) => t.watercolorCatalog.subtitle,
  photography: (t) => t.photographyCatalog.subtitle,
  shop: (t) => t.usefulCatalog.subtitle,
};

function yearRange(years: (string | null | undefined)[]): string {
  const all = years.flatMap((y) => (y ?? "").match(/\d{4}/g) ?? []).map(Number);
  if (all.length === 0) return "";
  const min = Math.min(...all);
  const max = Math.max(...all);
  return min === max ? String(min) : `${min}–${max}`;
}

/**
 * Font size (in) for an uppercase Gloria Hallelujah display title: shrinks with title length so
 * `text` fits within `lineInches` of total line length. ~0.8em per glyph including tracking.
 */
const displaySize = (text: string, lineInches: number, max: number) =>
  `${Math.min(max, lineInches / (Math.max(text.length, 4) * 0.8)).toFixed(2)}in`;

const pad2 = (n: number) => String(n).padStart(2, "0");

/** Her direction (2026-11-05): a bilingual display title never runs the two
 * languages together — English on its own line, Chinese on the line below.
 * In a single-language view (see CapLang below) only that language's line
 * stands. */
function stackedPair(en: string, zh?: string, lang: CapLang = "both"): ReactNode {
  if (lang === "en") return en;
  if (lang === "zh") return zh ? <span className="bk-title-zh-line">{zh}</span> : en;
  if (zh && zh !== en) {
    return (
      <>
        {en}
        <span className="bk-title-zh-line">{zh}</span>
      </>
    );
  }
  return en;
}

function stackedTitle(chapter: Chapter, lang: CapLang = "both"): ReactNode {
  return stackedPair(chapter.titleEn ?? chapter.title, chapter.titleZh, lang);
}
const plainText = (html: string) => html.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
const hasCjk = (s: string) => /[\u4e00-\u9fff]/.test(s);
// Book language (her direction, 2026-11-15; scope widened 2026-11-19):
// the reading toolbar carries a three-way switch — bilingual (the
// book's standing composition, the default and the print layout),
// English only, Chinese only. It began as a captions-only switch; at
// her direction of 2026-11-19 it governs the whole book: body essays,
// quiet pages, mottos, prefaces, captions and bilingual title lines
// all show only the selected language. Bilingual renders exactly as
// before; the single-language views re-paginate (essay and preface
// chunks of the other language are not emitted — see paginate), while
// fixed single-language pages (the NI preface, the stills' lead text)
// stand but print blank in the other language's view. The folio
// numbers and the toolbar itself never switch; the folio tags do
// (her bug report, 2026-11-19 — see Folio).
export type CapLang = "both" | "en" | "zh";
type CapPart = { lang: "en" | "zh" | "both"; text?: string | null; inBoth?: boolean };
/** The caption fragments visible in the selected caption language, in
    their standing order (English first, Chinese right after). A part
    marked inBoth:false is a compact caption's Chinese fragment: the
    bilingual composition does not print it, the Chinese-only view
    completes the caption from it. */
const capParts = (parts: CapPart[], capLang: CapLang): string[] =>
  parts
    .filter((p) => p.text && (capLang === "both" ? p.inBoth !== false : p.lang === "both" || p.lang === capLang))
    .map((p) => p.text as string);
/** A caption's meta fragments in their standing order: the English
    meta line, the dimensions, then the Chinese medium and dimensions
    from the artist's own records. zhInBoth is the plate composition,
    whose bilingual line already carries the Chinese fragments;
    compact captions (grids, journal cells) print only the English
    side bilingually, so their Chinese fragments (and, for journal
    cells, the dimensions) surface only in the single-language views. */
const capMetaParts = (item: CatalogItem, opts: { zhInBoth: boolean; dimInBoth: boolean }): CapPart[] => {
  const dimZh = item.dimensionsZh && item.dimensionsZh !== item.dimensions ? item.dimensionsZh : null;
  return [
    { lang: "en", text: item.metaLine },
    { lang: dimZh ? "en" : "both", text: item.dimensions, inBoth: opts.dimInBoth },
    {
      lang: "zh",
      text: item.mediumZh && item.mediumZh !== item.medium && !(item.metaLine ?? "").includes(item.mediumZh) ? item.mediumZh : null,
      inBoth: opts.zhInBoth,
    },
    { lang: "zh", text: dimZh, inBoth: opts.zhInBoth },
  ];
};
/** The year a work caption must print, wherever the record
    carries it: the item's own year field, else the leading year
    segment of its composed meta line. */
const capYearOf = (item: CatalogItem): string | undefined => {
  const y = (item.year ?? "").trim();
  if (/^\d{4}$/.test(y)) return y;
  const seg = (item.metaLine ?? "").split(" ")[0]?.trim() ?? "";
  return /^\d{4}$/.test(seg) ? seg : undefined;
};
/** A caption's dimensions line (her direction, 2026-11-15, second
    pass): the compact joined form "8×14cm" — no spaces, no 厘米；
    the Chinese view prints the same form. Only centimetre records
    are compacted; a record in another unit keeps its own form, and
    the figures always keep the order in the artist's records. */
const CM_DIM_RE = /^\s*(\d+(?:\.\d+)?)\s*×\s*(\d+(?:\.\d+)?)\s*(?:cm|厘米)\s*$/i;
const compactDimOf = (item: CatalogItem): string | undefined => {
  const raw = item.dimensions || item.dimensionsZh || "";
  if (!raw.trim()) return undefined;
  const m = CM_DIM_RE.exec(raw);
  if (m) return `${m[1]}×${m[2]}cm`;
  return raw.replace(/\s+/g, " ").trim();
};
/** A caption's Chinese meta text: the Chinese medium with the
    year ("纸本水彩 2026年"), else the record's full Chinese meta
    line, else the year alone. A field the record leaves empty is
    simply omitted — it never takes the other fields down with
    it (her direction, 2026-11-15, third pass). */
const capZhMetaOf = (item: CatalogItem): string | undefined => {
  const year = capYearOf(item);
  if (item.mediumZh) return year ? `${item.mediumZh} ${year}年` : item.mediumZh;
  if (item.metaZh) return item.metaZh;
  return year ? `${year}年` : undefined;
};
/** The work caption (her direction, 2026-11-15, second and third
    passes, against her sample page): EVERY work caption in the
    book, on every layout path, prints per language on up to three
    lines, never run together: the title alone (English italic, no
    brackets; Chinese inside 《》), the dimensions alone in the
    compact joined form, and the medium with the year (English
    "Watercolor on paper, 2026"; Chinese "纸本水彩 2026年"). The
    year prints whenever the record carries one, even when another
    field is missing; a missing field omits only its own line. In
    the bilingual view the two languages pair line by line —
    title with title, dimensions with dimensions, medium-and-year
    with medium-and-year, each pair on one shared line (fourth
    pass, 2026-11-15 later; see JoinedCapLines below); the
    single-language views keep the per-language blocks. An item with
    no medium field of its own (the hand-set series plates, the
    shop's products) keeps its composed meta line verbatim as the
    English meta. Credit lines, place lines and description text
    are not the caption body and keep the language filtering of
    capParts/capDesc. The optional titles override serves the road
    chapter, whose captions name a place instead of a work. */
type WorkCapBlock = { lang: "en" | "zh"; title?: string; dim?: string; meta?: string; metaBoth?: string; plain?: boolean };
const workCapBlocks = (item: CatalogItem, titles?: { en?: string; zh?: string }): WorkCapBlock[] => {
  const year = capYearOf(item);
  const enMeta = item.medium ? (year ? `${item.medium}, ${year}` : item.medium) : (item.metaLine ?? undefined);
  const enTitle = titles ? titles.en : item.title || undefined;
  let zhTitle = titles ? titles.zh : item.titleZh && item.titleZh !== item.title ? item.titleZh : undefined;
  // A work whose only recorded title is Chinese （谋杀情人节）: that
  // title is a Chinese title — the Chinese block carries it, in
  // 《》, and the English block borrows the same string so no view
  // loses the work's only name; the bilingual view prints it once,
  // in 《》 (see workCapVisible).
  if (!titles && !zhTitle && enTitle && hasCjk(enTitle) && !/[A-Za-z]/.test(enTitle)) zhTitle = enTitle;
  return [
    { lang: "en", title: enTitle, dim: compactDimOf(item), meta: enMeta, metaBoth: item.metaBoth ?? undefined, plain: item.titlePlain || undefined },
    { lang: "zh", title: zhTitle, dim: compactDimOf(item), meta: capZhMetaOf(item), plain: item.titlePlain || undefined },
  ];
};
/** The work-caption blocks visible in the selected caption
    language. Bilingual shows both blocks; a Chinese block carrying
    neither title nor meta (a work with no Chinese record) would
    only repeat the dimensions line, so it steps aside in the
    bilingual view only. In a single-language view a composed
    bilingual title or meta line — the hand-set series plates and
    the shop plates carry their two languages in one string, with
    no separate Chinese fields on the record — sheds the other
    language's stretch, and the Chinese block takes its title and
    medium back out of the composed English string, the way the
    reverse index's pointers do (her bug report, 2026-11-19: the
    After Hours Altar caption printed bilingually in the English
    view). The bilingual composition is never touched. */
const workCapVisible = (blocks: WorkCapBlock[], capLang: CapLang): WorkCapBlock[] => {
  const hasBody = (b: WorkCapBlock) => !!(b.title || b.dim || b.meta);
  if (capLang !== "both") {
    const en = blocks.find((b) => b.lang === "en");
    const zh = blocks.find((b) => b.lang === "zh");
    if (capLang === "en") {
      if (!en) return [];
      // A title or meta segment carrying Chinese is the composed
      // string's Chinese stretch and comes off; a title that is
      // Chinese only (the borrowed-title case in workCapBlocks)
      // would be left empty and keeps its string whole.
      const title = en.title && hasCjk(en.title) ? en.title.slice(0, en.title.search(/[\u4e00-\u9fff]/)).trim() || en.title : en.title;
      const meta = en.meta ? en.meta.split(" ").filter((s) => !hasCjk(s)).join(" ") || en.meta : en.meta;
      const out = { ...en, title, meta };
      return hasBody(out) ? [out] : [];
    }
    const out: WorkCapBlock = { ...(zh ?? { lang: "zh" as const }) };
    if (!out.title && en?.title && hasCjk(en.title)) {
      const m = en.title.match(/[\u4e00-\u9fff][\s\S]*$/);
      if (m) out.title = m[0].trim();
    }
    if (en?.meta) {
      const zhSegs = en.meta.split(" ").filter((s) => hasCjk(s));
      if (zhSegs.length && !(out.meta && zhSegs.every((s) => out.meta!.includes(s)))) {
        out.meta = [...zhSegs, out.meta].filter(Boolean).join(" ");
      }
    }
    return hasBody(out) ? [out] : [];
  }
  // A Chinese-only title stands in both blocks (see workCapBlocks);
  // the bilingual view prints it once, in its 《》 form.
  const [en, zh] = blocks;
  const deduped = en && zh && en.title && en.title === zh.title ? [{ ...en, title: undefined }, zh] : blocks;
  return deduped.filter((b) => (b.lang === "en" ? hasBody(b) : !!(b.title || b.meta)));
};
/** The place a Notes from the Road caption names, lifted out of
    the work's description (her direction, 2026-11-15, third
    pass): for the road chapter the place IS the work's title, so
    it leaves the description and takes the caption's first line
    under the title rules. The road records' descriptions are the
    place lines alone (English first, Chinese after, each closed
    by a sentence period that the title line drops); any further
    description segments stay behind as description text. */
const capPlaceOf = (item: CatalogItem): { en?: string; zh?: string; restHtml?: string } => {
  const html = item.description ?? "";
  if (!html.trim()) return {};
  const segs = html.split(/<br\s*\/?>/i);
  let en: string | undefined;
  let zh: string | undefined;
  const used = new Set<number>();
  segs.forEach((s, i) => {
    const text = plainText(s);
    if (!text) return;
    if (hasCjk(text)) {
      if (!zh) {
        zh = text.replace(/。$/, "");
        used.add(i);
      }
    } else if (!en) {
      en = text.replace(/\.$/, "");
      used.add(i);
    }
  });
  const rest = segs
    .filter((_, i) => !used.has(i))
    .join("<br />")
    .trim();
  return { en, zh, restHtml: rest || undefined };
};
/** Captions whose paired bilingual lines cannot fit their box on
    one physical line at the standing size (the fit check of her
    2026-11-15 fourth-pass direction): they keep the stacked
    bilingual composition; every other caption pairs. Keyed by the
    work's image path; the facsimile-page captions and the
    what-remains credit, which have no work record of their own,
    use literal keys. Filled from the rendered-book measurement —
    the figures stand in PR #317's body. */
const CAP_JOIN_EXCLUDE = new Set<string>([
  // Folio 59, the Notes from the Road #3 full-bleed plate: its
  // paired place line measures 556px against the overlay box's
  // 518px (5.4in) — the one caption in the book whose paired line
  // cannot fit. It keeps the stacked composition.
  "/watercolors/46/main.jpg",
]);
/** Description texts under captions whose paired English/Chinese
    segments cannot fit one physical line in the description box:
    they keep their stacked segments. Same keying as above. */
const CAP_DESC_JOIN_EXCLUDE = new Set<string>([
  // Measured in the rendered book (PR #317): the paired segment
  // runs past the 4.5in description box and wraps — mostly the
  // prose descriptions, plus the Remains No. 4 motto pair (folio
  // 22) and four short installation lines (folios 189, 192, 197,
  // 198) that fit with no headroom to spare.
  "/remains/04/main.jpg",
  "/book/spirit/exhibition-wide.jpg",
  "/book/spirit/exhibition-close.jpg",
  "/book/sfmoma/death-valley-1.jpg",
  "/book/sfmoma/death-valley-2.jpg",
  "/book/sfmoma/death-valley-3.jpg",
  "/book/google/film-still.jpg",
  "/book/google/interface.jpg",
  "/book/google/instructions.jpg",
  "/book/google/poster.jpg",
  "/book/google/exhibition-1.jpg",
  "/book/google/exhibition-2.jpg",
  "/book/feedscanner/interface-1.jpg",
  "/book/feedscanner/interface-2.jpg",
  "/book/feedscanner/interface-3.jpg",
  "/book/feedscanner/poster.jpg",
  "/book/feedscanner/installation.jpg",
  "/book/artempath/printer.jpg",
  "/book/artempath/printer-front.jpg",
  "/book/artempath/sfmoma-bench.jpg",
  "/book/artempath/interface-sf.jpg",
  "/book/artempath/sfmoma-visitor.jpg",
  "/book/artempath/responses-rothko.jpg",
  "/book/artempath/anderson-wide.jpg",
  "/book/artempath/anderson-gallery.jpg",
  "/book/artempath/interface-and.jpg",
  "/book/artempath/anderson-system.jpg",
  "/book/artempath/mitchell-bench.jpg",
  "/book/artempath/responses-mitchell.jpg",
  "/book/artempath/visualization.jpg",
  "/book/artempath/anderson-printout.jpg",
  "/book/artempath/sfmoma-grid.jpg",
  "/book/artempath/anderson-grid.jpg",
  "/book/immemory/webby-nominees.jpg",
  "/book/immemory/open-call.jpg",
  "/book/immemory/site-room1.jpg",
  "/book/immemory/site-work-alcaro.jpg",
  "/book/immemory/site-work-juanita-rea.jpg",
  "/book/immemory/site-work-sami.jpg",
  "/book/immemory/site-room2.jpg",
  "/book/immemory/site-work-bortsova.jpg",
  "/book/immemory/site-work-face-masks.jpg",
  "/book/immemory/site-work-sonnet-corona.jpg",
  "/book/negotiated/diary-page.jpg",
  "/book/negotiated/work-elsewhere.jpg",
  "/book/negotiated/work-ave-maria.jpg",
  "/book/negotiated/work-fractured-star.jpg",
  "/book/negotiated/work-silence.jpg",
  "/book/negotiated/work-chimera-haiku.jpg",
  "/book/negotiated/work-dierenleven.jpg",
  "/book/negotiated/pavilion-entrance.jpg",
  "/book/negotiated/work-mythology.jpg",
  "/book/suo/candle.jpg",
]);
/** The bilingual work caption with its lines paired (her
    direction, 2026-11-15, fourth pass): the English and Chinese
    fragments of one content line share the line — title with
    title, dimensions with dimensions, medium-and-year with
    medium-and-year — joined by a single space, each fragment in
    its own span so the caption-language switch keeps addressing
    the two languages separately. The dimensions line is one
    shared line (the compact form is the same in both languages),
    so it prints once; a Chinese-only title prints once, in its
    《》 form, as in the stacked composition. Text, size and
    colour are the stacked composition's own — only the line
    joining changes. */
const JoinedCapLines = ({ blocks }: { blocks: WorkCapBlock[] }) => {
  const en = blocks.find((b) => b.lang === "en");
  const zh = blocks.find((b) => b.lang === "zh");
  const enBody = !!(en && (en.title || en.dim || en.meta));
  const zhBody = !!(zh && (zh.title || zh.meta));
  const enTitle = enBody ? en?.title : undefined;
  const zhTitle = zhBody ? zh?.title : undefined;
  const dedupTitle = !!enTitle && !!zhTitle && enTitle === zhTitle;
  const dim = (enBody ? en?.dim : undefined) ?? (zhBody ? zh?.dim : undefined);
  const enMeta = enBody ? en?.meta : undefined;
  const zhMeta = zhBody ? zh?.meta : undefined;
  if (!enTitle && !zhTitle && !dim && !enMeta && !zhMeta) return null;
  return (
    <div className="bk-caption-work bk-caption-work-join">
      {(enTitle || zhTitle) && (
        <div className="bk-caption-title product-title bk-cap-line">
          {dedupTitle ? (
            en?.plain || zh?.plain ? (
              <span className="bk-cap-zh">{zhTitle}</span>
            ) : (
              <span className="bk-cap-zh">{`《${zhTitle}》`}</span>
            )
          ) : (
            <>
              {enTitle && <span className="bk-cap-en">{en?.plain ? enTitle : <em>{enTitle}</em>}</span>}
              {enTitle && zhTitle && " "}
              {zhTitle && <span className="bk-cap-zh">{zh?.plain ? zhTitle : `《${zhTitle}》`}</span>}
            </>
          )}
        </div>
      )}
      {dim && <div className="bk-caption-meta bk-cap-line">{dim}</div>}
      {(enMeta || zhMeta) && (
        <div className="bk-caption-meta bk-cap-line">
          {en?.metaBoth ? (
            // A record whose bilingual meta line interleaves the
            // two languages (see CatalogItem.metaBoth) prints that
            // composed line whole; the language spans carry no
            // styling of their own, so nothing else changes.
            en.metaBoth
          ) : (
            <>
              {enMeta && <span className="bk-cap-en">{enMeta}</span>}
              {enMeta && zhMeta && " "}
              {zhMeta && <span className="bk-cap-zh">{zhMeta}</span>}
            </>
          )}
        </div>
      )}
    </div>
  );
};
/** The one shared renderer for every work caption body: the
    title line (English italic, Chinese inside 《》), the
    dimensions line, the meta line — paired line by line in the
    bilingual view (JoinedCapLines), per visible language block
    in the single-language views and in the fit-check exceptions. */
const WorkCapLines = ({ blocks, capLang, joinKey }: { blocks: WorkCapBlock[]; capLang: CapLang; joinKey?: string }) => {
  if (capLang === "both" && !(joinKey && CAP_JOIN_EXCLUDE.has(joinKey))) {
    return <JoinedCapLines blocks={blocks} />;
  }
  return (
    <>
      {workCapVisible(blocks, capLang).map((blk) => (
        <div className="bk-caption-work" key={blk.lang}>
          {blk.title && (
            <div className="bk-caption-title product-title">{blk.plain ? blk.title : blk.lang === "en" ? <em>{blk.title}</em> : `《${blk.title}》`}</div>
          )}
          {blk.dim && <div className="bk-caption-meta">{blk.dim}</div>}
          {blk.meta && <div className="bk-caption-meta">{blk.meta}</div>}
        </div>
      ))}
    </>
  );
};
/** Filters a caption description's HTML to the selected caption
    language: segments are split at <br> and " " boundaries and
    classified by script (the book's descriptions run English first,
    Chinese after); a segment mixing both scripts stays visible in
    every view, as do bare numbers. */
const capDesc = (html: string, capLang: CapLang): string => {
  if (capLang === "both" || !html) return html;
  const keep = (seg: string): boolean => {
    const text = seg.replace(/<[^>]*>/g, "").trim();
    if (!text) return false;
    const zh = hasCjk(text);
    const en = /[A-Za-z]/.test(text);
    if (zh && !en) return capLang === "zh";
    if (en && !zh) return capLang === "en";
    return true;
  };
  return html
    .split(/(<br\s*\/?>)/gi)
    .map((part) => (/^<br/i.test(part) ? part : part.split(/\s+·\s+/).filter(keep).join(" ")))
    .join("")
    .replace(/^\s*(<br\s*\/?>\s*)+/i, "")
    .replace(/(\s*<br\s*\/?>)+\s*$/i, "")
    .replace(/(<br\s*\/?>\s*){2,}/gi, "<br />");
};
/** Body HTML set as whole paragraphs, one language per paragraph
    (the NI stills' quiet passage above the still): in a
    single-language view only that language's paragraphs stand.
    "both" returns the HTML untouched. A paragraph carrying CJK
    reads as Chinese; one without reads as English. */
const htmlParasByLang = (html: string, lang: CapLang): string => {
  if (lang === "both" || !html) return html;
  const paras = html.match(/<p[^>]*>[\s\S]*?<\/p>/g);
  if (!paras) return hasCjk(plainText(html)) === (lang === "zh") ? html : "";
  return paras.filter((p) => hasCjk(plainText(p)) === (lang === "zh")).join("");
};
/** The Further Readings block's paired head line in a
    single-language view: the entries are citations in their own
    languages and stand in every view; only the head's other
    language comes off. */
const readingsHeadByLang = (html: string, lang: CapLang): string =>
  lang === "both"
    ? html
    : html.replace("Further Readings 延伸阅读", lang === "en" ? "Further Readings" : "延伸阅读");
/** A caption description's two language segments paired on one
    line (her direction, 2026-11-15, fourth pass): where the
    description is exactly an English segment over a Chinese one,
    the bilingual view joins them with a single space. Longer or
    differently shaped descriptions keep their stacked segments,
    as do the ones in CAP_DESC_JOIN_EXCLUDE, whose paired line
    cannot fit the description box on one physical line. The
    segments' own markup and text are untouched. */
const pairDescHtml = (html: string): string => {
  const segs = html.split(/<br\s*\/?>/i);
  if (segs.length !== 2) return html;
  const [a, b] = segs.map((s) => s.trim());
  if (!a || !b) return html;
  if (hasCjk(plainText(a)) || !hasCjk(plainText(b))) return html;
  return `${a} ${b}`;
};
// Dated passages — her own writings that carry a date — are indented
// into a narrower column, date line included (design E, her pick,
// 2026-11-06; it replaces the white-space setting of PR #145). The
// text itself is untouched, only its measure narrows.
const indentItem = (item: EssayItem, end = false): EssayItem => ({
  ...item,
  html: item.html.replace(/^<p>/, `<p><span class="bk-indent${end ? " bk-indent--end" : ""}">`).replace(/<\/p>$/, "</span></p>"),
});

/**
 * Her Marrakech travel note (November 24, 2022), posted with a set of
 * photographs from the old city — among them the carved madrasa
 * doorway that now closes the Sahara chapter as a plate (see
 * SAHARA_EXTRA_PLATES in seriesPlates.ts). She directed the note and
 * the photograph into the book's Sahara section on 2026-11-10 (the
 * Sahara part of board todo #90: 补图、补文字). The Chinese is her
 * text, verbatim, exactly as posted — spacing at the Latin and dash
 * junctions included; no source-platform label is printed, per the
 * book's rule for her posts. The record heading follows the dated
 * entries' house form (the Remains post's line: date, country ·
 * city). The English is Beignet's translation, pending her review.
 */
const SAHARA_NOTE = {
  labelEn: "November 24, 2022, Morocco Marrakech",
  labelZh: "2022 年 11 月 24 日，摩洛哥 马拉喀什",
  textEn: "In the old city of Marrakech, Morocco, one narrative subject is the shops crammed with goods and the peddlers touting for business, the people gathered around televisions in the streets and alleys to watch the World Cup, the motorbikes speeding past each other and jangling your nerves without end. Right here, beside a street full of the smell of engine oil, you feast on the lamb stewed fresh and tender in the pointed clay pot the Amazigh people invented, and the acidity of pomegranate juice cuts the grease of the golden broth. In another branch of the sub-narrative, cool courtyards and mint tea settle you into stillness at once. The loudspeaker calling the prayer from the minaret sounds five times a day, as the rite prescribes, and sunlight cuts every rise and hollow of the carved patterns over the madrasa doorway into beautiful details of light and shade. No word is spoken, and everything is majestic in itself. The winding alleys built of pink mud brick lead toward who knows which branch of the narrative. The entrance to this labyrinth is Jemaa Square, where the magic flute winds on day and night, and the crowd that presses in and sits in a ring rises and falls with the drumbeats of a whole row of musicians, forming a temporary tribe: a living demo of the African music part of a world music composition class.",
  textZh: "在摩洛哥马拉喀什老城，一种叙事主体是货物盈盈的店铺和兜揽生意的游商，街头巷尾围绕电视观看世界杯的人们，相对驰过的摩托不断搅乱人的神经，就在这充满机油气味的街旁，大快朵颐 Amazigh 民族所发明的那种尖顶陶锅炖羊肉的鲜嫩，石榴汁的酸度中和了金黄肉汤的油腻。另一个亚叙事的分支里，清凉的院落和薄荷茶让人即刻入定，清真寺的宣礼塔呼唤礼拜的喇叭一天五次进行如仪，神学院门楣纹饰的每处凹凸被阳光切割为阴阳向背的美丽局部，一切不言自威。粉红色泥砖砌成的曲折小巷不知通往何种叙事分支，这个迷宫般地方的入口就是吉玛广场，那里魔笛缭绕不舍昼夜，挤进围坐的人群随一整排乐师的鼓点子高低起伏组成临时部落，世界音乐作曲课上非洲音乐部分活的 demo。",
};


/**
 * Her Angkor travel note (December 3, 2024), posted with a grid of
 * photographs from the temples — among them the Bayon photograph
 * that now leads the Theater chapter's plates (see
 * THEATER_ANGKOR_PLATE in seriesPlates.ts). She directed the note
 * and the photograph into the book's Theater section on 2026-12-01.
 * The post reached the book as three overlapping screenshots; they
 * were aligned on their overlapping paragraphs (the second screen
 * repeats the end of the Ta Keo paragraph and all of the Preah Khan
 * and Bayon paragraphs; the third repeats the Bayon ending and
 * everything after it) and the duplicates dropped, leaving seven
 * paragraphs, her dash line and her footnote [1]. Head and tail are
 * complete: the post opens with the Indochina Peninsula sentence
 * and closes with the footnote, the photograph grid and the
 * December 3, 2024 date line. The Chinese is her text, verbatim,
 * exactly as posted; no source-platform label is printed, per the
 * book's rule for her posts. The record heading follows the dated
 * entries' house form (the Marrakech note's line: date, country ·
 * place), and the passage is set in that same archive form:
 * bk-credit heading first, her text after it, no separate title.
 * The English is Beignet's translation, pending her review.
 */
const ANGKOR_NOTE = {
  labelEn: "December 3, 2024, Cambodia Angkor",
  labelZh: "2024 年 12 月 3 日，柬埔寨 吴哥",
  parasEn: [
    "At the end of my trip through the Indochina Peninsula, the ruins of Angkor completed their aesthetic ambush on me. They are not monotonous the way any other ruin I have seen is; rather than call the complex of buildings beautiful, I would say each of its places is unforgettable in its own way.",
    "Ta Prohm: heaps of pagodas, covered by dark green moss and the mold colors of countless rainy seasons, the intricate carving all over them worn round, thick and heavy like bronze ware. As the eye traces forward, time is suddenly strangled to a stop; the huge, fierce tree roots, as if they were a liquid still flowing, wind silently around the temple rooms and freeze into a permanent hijacking. That instant cannot be described.",
    "Ta Keo: visitors have to climb like goats up exceptionally steep steps. By a laborious, hurried means, these steps climb toward the place of a hidden god. The god is stern and silent; once you climb the steps, you are not allowed to let your mind wander; step by step you shed your frivolity, and crawl upward on your knees in worship.",
    "Preah Khan: I move with hesitant steps. In the layered temple rooms, every change at every angle is uneven, within reason and beyond expectation, better looking than the glance of a second before, so good-looking it unsettles the mind. Even standing in one place and looking around, there are compositions everywhere: heaps of stone leaning low, door frames overlapping, corridors without end.",
    "That evening, the whole temple mountain of Bayon suddenly took on an eeriness it does not have under the white-hot light of noon. At the tops of the high towers carved with the king's face on four sides, bats screamed madly without cease. Weathered by wind and rain, these temples, when first seen, often look like nothing but a heap of shapeless things; only when you come close do the carvers' works emerge from the uneven stone: the god of death under the royal umbrella, the cruel life of the jungle empire, the dancing girls released by the churning of the sea of milk, their postures like monks, their movements like ritual. They have not changed in a thousand years.",
    "Zhou Daguan of the Yuan dynasty describes the royal city of Angkor in detail in his Customs of Cambodia [1]: \"The houses of royal relatives and great officials are broadly built, entirely different from the homes of common people; thatch is used for roofing all around them, and only the family temple and the main sleeping quarters are allowed tiles. Below them, the homes of common people use only thatch; tiles do not dare go onto their roofs.\" The residences of the king, and of the gods and buddhas, stun the world; the housing of the common people is in fact utterly shabby.",
    "In its flourishing age, golden towers and golden buddhas stood all over the city of Angkor, \"which is why merchants who came by ship have always praised Zhenla for its wealth.\" This great king, Jayavarman VII, while imagining incredible, gigantic monuments, emptied the state treasury with his extravagant building works; the Siamese came and killed, the money and goods were seized completely, and only an empty city remained.",
    "—",
    "[1] This book records life in the Angkor period in every aspect and in great detail; its strange customs are hard to read without laughing."
  ],
  parasZh: [
    "中南半岛旅程尾声，吴哥窟遗址对我完成了美学上的阻击。它不像我见过的其他任何遗迹那样单一，建筑群与其说美，不如说各有各的难忘之处。",
    "塔布隆寺，宝塔累累，为暗绿苔藓和无数雨季的霉色遮盖，周身繁杂雕饰被磨圆，浑厚如青铜器。当目光向前追索，时间忽然绞杀而止，甚巨而狞的树根仿若正在流动的液体，静默盘绕寺房，凝固为永久的劫持。那一瞬无法描述。",
    "茶胶寺，需要游客山羊般爬上异常陡峭的台阶。这些台阶以一种艰难匆忙的手段，用来攀升至一位隐秘之神的所在。神祇严厉得无声，爬上台阶便不容你胡思乱想，唯一步步剥去轻佻，匍匐向上跪拜。",
    "圣剑寺，移步踟蹰，重重寺房每一角度的每一变换参差，情理之中而意料之外，比前一秒的注视更其好看，好看得心烦意乱；即便站定一处放眼巡视，也处处构图：石堆倾伏，门框交叠，回廊无尽。",
    "当晚，巴戎寺的整座庙山陡然变化出正午白热光线下所没有的悚诧。在那些雕着四面国王像的高塔顶部，蝙蝠疯吼不已。这些寺庙由于饱经风雨，初次见到，往往只看到一堆不成样子的东西，惟有凑近，雕匠作品才会从凹凸不平的石头中隐现：罗伞下的死神，残酷的丛林帝国生活，搅动乳海释出的舞姬姿态如僧侣，动作如典仪。它们千年不变。",
    "元朝周达观《真腊风土记》[1] 详述吴哥王城：\"国戚大臣等屋，制度广袤，与常人家迥别；周围皆用草盖，独家庙及正寝二处许用瓦。其下如百姓之家，止用草盖，瓦片不敢上屋。\" 国主、神佛居所举世惊艳，百姓住房实则简陋无比。",
    "盛时吴哥城金塔金佛林立，\"所以舶商自来有富贵真腊之褒者\"。这位伟大的阇耶跋摩七世国王在想象出难以置信的巨型纪念碑的同时，他挥霍无度的建筑作品耗空国库，暹罗人杀来，钱财夺尽，唯余空城。",
    "—",
    "[1] 此书记录吴哥时期生活方方面面甚细，风俗怪异处读来忍俊不禁。"
  ],
};

/**
 * One sentence from her post of December 29, 2024, written while
 * painting the Remains watercolors. She directed this sentence alone
 * into the book on 2026-12-01, as a dated archive entry standing
 * right after the Remains series statement; the rest of the post
 * stays out, at her word. The post carried no location tag, so the
 * record heading is the date alone, in the dated entries' house
 * form. The Chinese is her text, verbatim, punctuation included; no
 * source-platform label is printed, per the book's rule for her
 * posts. The English is Beignet's translation, pending her review.
 */
const REMAINS_FIGURINE_NOTE = {
  labelEn: "December 29, 2024",
  labelZh: "2024 年 12 月 29 日",
  textEn: "The terracotta figurines are more memorable than the fleeting activities they represent, and painting is singing a one-sided elegy amid a disordered scene.",
  textZh: "陶俑比它所代表的流逝的活动更可记忆，绘画是在无序的场面中唱一首片面的挽歌。",
};

/**
 * Her Colombia diary (March 21, 2026), a travel note on Medellín
 * posted with the location tag Colombia · Medellín — the trip the
 * road chapter's two Colombia watercolors come from (Notes from the
 * Road #5, Comuna 13, and #8, Medellín). She directed the full text
 * into the book on 2026-11-11, to stand beside the Colombia pictures
 * in Notes from the Road: the passage is held back from the chapter's
 * leading essay and paginated inside the plate run, right after the
 * second Colombia plate, so the two same-country paintings stand
 * together first (see Chapter.essayAfterPlate, set where the road
 * essay chunks are built). The Chinese is her text, verbatim,
 * exactly as posted — the halfwidth parentheses at "(Perpetuo
 * Socorro)" included; no source-platform label is printed, per the
 * book's rule for her posts. The record heading follows the dated
 * entries' house form. The English is Beignet's translation,
 * pending her review.
 */
const COLOMBIA_DIARY = {
  labelEn: "March 21, 2026, Colombia Medellín",
  labelZh: "2026 年 3 月 21 日，哥伦比亚 麦德林",
  parasEn: [
    "Travel is turning yourself into a transparent jellyfish clinging to the land under your feet. What falls on your body is not only the colors around you; there is pain, too.",
    "This is the newest paradise for digital nomads. Medellín. Cafés of every kind and spacious co-working spaces, finely decorated; the plants, thick and lush, grow with tropical brute force, vying to show off their dark emerald green. In the mountains the rain rests, and the wild fields look on wistfully. The citizens get about by a singular cable-car system; vast slopes extend upward to the peaks, innumerable roof tiles in rows like scales, homes spreading on and on. In the sunlight, reggaeton and street-dance rhythms pierce the ear, and life proceeds as ritual.",
    "Yet the order of a visit decides the undertone of perception. On the first day we went to Comuna 13. As we squeezed into the uncommonly lively crowd of commerce at its entrance, the guide told us that no one could enter here before, because illegal guerrillas kept watch from the brick houses up high, and anyone who came in would be shot dead on the spot. In 2002, in “Operation Orion”, government troops entered the Comuna 13 slums in force to fight the guerrillas. Most houses here were built privately and haphazardly on steep mountain slopes, stacked in layers, so government helicopters fired directly at the roofs. The roofs are extremely thin; bullets pass through easily, and a great many civilians were killed or wounded in their sleep.",
    "This is the coldest, and the most dramatic, side of Medellín's transformation; the records are full of suffocating details. Just thirty years ago, in Medellín's alley warfare, drug lords hired great numbers of teenagers from the slums: two to a motorcycle, the gunman in the back seat spraying the target with a submachine gun, then vanishing swiftly into the mountain city's intricate alleys. Such assassinations happened anytime and anywhere, at traffic lights, at restaurant doors, even at school gates; the social panic bred by their unpredictability far exceeded that of regular warfare. The innovation district so admired today (Perpetuo Socorro) was, several decades ago, an auto-repair district: uninhabited at night, with ready tools and sealed soundproof spaces, it sometimes became a hell where gangs disposed of their troubles.",
    "What can thirty years make happen, and what can it not? To rebuild civilization from ruins is by no means impossible. And so in Medellín, merely walking through a quiet neighborhood is enough to shake the heart. The government set escalators, cable cars, libraries and other resources down with force at the street corners where gunfire was once densest, and completed an urban surgery with immense willpower. The murals filling the streets are weapons of memory; long ago they turned history into narrative art, against the culture of silence of the past.",
    "It makes me think of the Uber driver who picked us up from the airport a few days ago. Two years ago he tried to enter the United States through the scorching desert, one of a team of twenty; by the end only five had survived, and he was one of the five. In the faint twilight I gazed at the mountain city's lovely silhouette beyond the car window and could not speak. The greatness of a city comes down, in the end, to how it shelters these innocents, tough as silk and fragile as paper, and gives them back their peace after the calamity.",
  ],
  parasZh: [
    "旅行就是把自己变成透明的海蜇吸附于足下的土地，投射在身上的不止周围的色彩，也有疼痛。",
    "这里是新晋数字游民的乐土。麦德林。各式各样的咖啡馆、共创区空间舒阔，精致装潢，植物稠密葱茏，以热带的蛮力生长，争相展示苍绿碧翠。山中雨歇野田怅望，市民以独特的缆车系统交通，广大坡面延伸向上及于峰峦，万瓦鳞次，民居连绵，阳光下雷鬼顿与街舞节奏贯耳，生活进行如仪。",
    "然而，游览顺序决定了感知的底色。第一天我们就去了13区。当我们跻身13区入口处热闹非凡的商业人潮，导游却说，这里以前无人能进，因为非法游击队就在高处的砖房里盯着，一旦有人进来就将其开枪击毙。2002年“猎户座行动”，政府军大规模进入13区贫民窟对战游击队。这里的房屋大多是私搭乱建在陡峭的山坡上的，层叠错落，于是政府军的直升机直接向屋顶开火，屋顶极薄，子弹轻易穿透，造成大量平民在睡梦中伤亡。",
    "这是麦德林转型史中最冷酷、也最具戏剧张力的一个侧面，资料里全是令人窒息的细节。仅仅三十年前，麦德林的巷战中，毒枭雇佣大批来自贫民窟的青少年，两人一组骑摩托车，后座的枪手使用冲锋枪对目标进行扫射，然后迅速消失在错综复杂的山城小巷中。这种暗杀随时随地发生，红绿灯前、餐馆门口、甚至学校门口，不可预见性造成的社会恐慌远超常规战争。如今令人赞叹的创新特区(Perpetuo Socorro)，几十年前的汽修厂区，由于夜晚无人居住，且拥有现成的工具和密闭的隔音空间，有时会沦为黑帮处理麻烦的地狱。",
    "三十年的时间能发生什么，不能发生什么。从废墟中重塑文明，绝非不可能。正因如此，在麦德林，仅仅只是在宁静的社区里走路，心灵也是极受震撼的。政府将扶梯、缆车、图书馆等资源强力落脚在当年枪声最密的街角，以极大的意志力完成了城市手术。满街壁画作为记忆的武器，早已将历史转化为叙事艺术，对抗曾经的沉默文化。",
    "不由想起几天前从机场接我们的Uber司机，两年前，他尝试经由酷热的沙漠进入美国，二十人的队伍，走到最后竟只幸存五人，他是五人之一。冥冥薄暮，我望着车窗外山城可爱的剪影说不出话，城市的伟大，最终归于其如何庇佑这些坚韧如丝、亦脆弱如纸的赤子，还他们劫后的平静。",
  ],
};

/**
 * Her Thailand note (November 16, 2024), a post on Bangkok's temples
 * and Thai food, carrying the location tag Thailand · Sathon (Sathon
 * is a district of Bangkok, and the text is all Bangkok, so the
 * record heading follows the dated entries' house form with the
 * city: Thailand · Bangkok). She directed the full text into the
 * book on 2026-12-01, into the road chapter's Thailand run: held
 * back from the chapter's leading essay like the Colombia diary
 * (see Chapter.essayAfterPlates) and paginated inside the plate run
 * right after the last Thailand plate — Notes from the Road #7, the
 * Chiang Mai night market (/watercolors/51/) — so the Thailand
 * paintings stand together first. (The chapter's Thailand full-bleed
 * spread stands at the head of the chapter, ahead of the plate run;
 * the note belongs with the single plates, on the Colombia pattern.)
 * The Chinese is her text, verbatim, exactly as posted, stitched
 * from her two screenshots of the post: the body screenshot carries
 * the whole text from its first line, and the tail screenshot
 * repeats the closing food paragraph above the photo grid and the
 * date line — the repeated paragraph is printed once. The short
 * verse passage keeps its line breaks, and the divider line stands
 * as posted. No source-platform label is printed, per the book's
 * rule for her posts. The English is Beignet's translation, pending
 * her review; the divider line is reproduced as it stands in her
 * text, as a divider, not as sentence punctuation.
 */
const THAILAND_NOTE = {
  labelEn: "November 16, 2024, Thailand Bangkok",
  labelZh: "2024 年 11 月 16 日，泰国 曼谷",
  parasEn: [
    "The flying eaves are peaks racing the moon, forever setting off, striking at the void. Wandering from tower to temple, I study the sculptures spread over the skins of the buildings. The yakshas look solemn; the monkey gods hold all seven emotions and six desires. My feelings about religion keep turning back on themselves, yet the murmured chanting from a roadside Hindu temple still takes hold of me: the immersion that multimedia art works so hard to seek turns out to be no more than this, four syllables, forever and ever. The temples of Bangkok are like fruit trees in lush growth; the more you pick, the more there are. Their forms and colours are all clear and keen, and they carry the air of having risen above the dust of the world.",
    "Walking through the heated air of the Bangkok streets, I find a thick nostalgia and an unfamiliar prosperity fitting together as one. I hear the city holds a reclining Buddha tens of metres long, and giant Buddhas of astonishing bulk between the buildings. I long to see them, yet I am in no hurry to seek them out. Before I pay my respects one by one, I let the feeling of this city of pagodas and drifting smoke, strange and dreamlike at once, steep in my chest. Perhaps this is a place for awakening to the truth of suffering. Perhaps it is only a place that, when a person needs rest, takes him in without reserve, and lets him receive the gift of forgetting amid the smoke and fire of daily life, watched over by kind brows and gentle eyes.",
    "Some things will still happen,<br />only, in what place, what thing,<br />at what time, what person,<br />in how many forms, with what intent.<br />If he could choose,<br />perhaps he would not become his own enemy.",
    "——",
    "Thai dishes look pure and innocent, but take care. Shreds of green papaya bury a few plump pieces of drunken crab. One chopstickful, and the heat arrives fast: mouth and tongue swell, and the whole body runs clear. A street stall sells tender sticky rice with skewers sweet from their meat juices; breakfast is settled for a few dozen cents. Egg fried rice with fish sauce folds softly over big prawns, especially good. Braised rice noodles, the broth fresh and the strands silky, are a fine taste of their moment.",
  ],
  parasZh: [
    "飞檐如奔月的群峰，永恒地起跑，向虚空一击。辗转于塔刹间考究建筑表皮布满的雕塑，夜叉神色俨然，神猴七情六欲。我对宗教的情感反反复复，但路边印度教寺庙中诵咒呢喃之声仍将我宰制，原来煞费工事的多媒体艺术索寻的沉浸感也不过是这样，永永远远的四个音节而已。曼谷的寺庙如攀缘茂盛的果树，越摘越见其多，造型与色泽皆空灵颖悟，表彰出尘之象。",
    "在曼谷街头热力的气氛里走着，浓浓的怀旧情绪与陌生的兴旺气象浑然相契。听闻城中有数十米长卧佛，或楼厦间体量惊人之巨佛，不免向往，但也不急于求见，在逐一拜谒之前，任这佛塔烟云之城亦奇亦幻之感在胸中酝酿。这里也许是证悟苦谛的所在，也许只是在一个人需要休息时，宽容地接纳他，使其在慈眉善目的烟火气中领受遗忘的天赋。",
    "一些事情仍会发生，<br />只是在何地，是何事，<br />在何时，是何人，<br />以多少种形式，带着什么意图。<br />如果可以选择，<br />或许他不会成为自己的敌人。",
    "——",
    "泰菜长相清纯，却要留神。青木瓜丝掩着几块肥美的醉蟹，一筷子下去，辣意迅速袭来，口舌肿胀，浑体通透。街边摊卖嫩糯米搭配肉汁甜润的烤串，解决早饭不过几十美分。鱼露蛋炒饭松软地扣住大虾，尤美。卤味米线，汤鲜丝柔，乃一时佳味也。",
  ],
};

/**
 * Her Costa Rica note (April 9, 2024), posted from Costa Rica with a
 * location tag that reads only "哥斯达黎加 · Punta…" in her screenshot
 * — the tag is cut off there; Puntarenas is the reading adopted for the
 * heading, pending her confirmation. She directed the full text into
 * the book on 2026-12-01, to stand beside the Costa Rica plate in Notes
 * from the Road (Notes from the Road #13, the capuchin monkeys of
 * Manuel Antonio, /watercolors/58/): like the Colombia diary, the
 * passage is held back from the chapter's leading essay and paginated
 * inside the plate run, right after that plate. The screenshot shows
 * the whole post, first line to last, so the text is complete as
 * posted. The Chinese is her text, verbatim, exactly as posted — the
 * spaces inside "无边泳 池" are her line wrap, printed closed up as in
 * the post's own text flow; the third passage keeps its four posted
 * lines. No source-platform label is printed, per the book's rule for
 * her posts. The record heading follows the dated entries' house form.
 * The English is Beignet's translation, pending her review.
 */
const COSTA_RICA_NOTE = {
  labelEn: "April 9, 2024, Costa Rica Puntarenas",
  labelZh: "2024 年 4 月 9 日，哥斯达黎加 蓬塔雷纳斯",
  parasEn: [
    "Two leaden legs sprawled on the bed, birdsong in long and short phrases.",
    "Head bowed, I look: the forest's trembling web of symbiosis, movement blind in the dark, leafcutter ants seeping out of the soil. Gazing far, the real scene turns unreal; a waterfall pounds; mist stirs the dense green, ring upon ring; among the traveler's palms, the boundless pool is fat rain weakening frame by frame.",
    "Pasture is rainforest is the tropics' gaze;<br />Form is, emptiness is, pure life is<br />I try to use my exhale<br />to blow up my inhale.",
  ],
  parasZh: [
    "两条铅腿床上瘫，鸟鸣长短句。",
    "俯首观，战栗森林共生体系，黑里盲的动，土里析出剪叶蚁。望远实境虚，瀑布捶，雾搅匝匝密的绿，旅人蕉之间无边泳池是帧帧减弱的肥雨。",
    "田园即是 雨林即是 热带的凝视；<br />色即是 空即是 纯粹生活是<br />我试图用我的呼<br />吹鼓我的吸。",
  ],
};

/**
 * Her Iceland text (April 12, 2023), posted from Iceland with the
 * location tag Sandgerði. She directed it into the book on
 * 2026-12-01, as a new Iceland entry in Notes from the Road: two
 * photographs (see ICELAND_PLATES in seriesPlates.ts) and this
 * text in the archive form right after the glacier photograph —
 * held back from the chapter's leading essay and paginated inside
 * the plate run, like the Colombia diary and the Costa Rica note.
 * The entry first stood in front of the Norway plate; later the
 * same day she moved it behind the chapter's Mexico photographs,
 * so the chapter's photographs stand together （摄影是摄影，水彩
 * 是水彩）. Until this direction the text stood aside as notes
 * only. The Chinese is her text, verbatim, exactly as posted; no
 * source-platform label is printed, per the book's rule for her
 * posts. The record heading follows the dated entries' house form.
 * The English is Beignet's translation, pending her review.
 */
const ICELAND_NOTE = {
  labelEn: "April 12, 2023, Iceland Sandgerði",
  labelZh: "2023 年 4 月 12 日，冰岛 Sandgerði",
  parasEn: [
    "Iceland is a truly cold wonderland: a slow book of poems, a flame of light full of shadow, frighteningly beautiful and mad.",
    "The purest blue in the world. I cried out and ran over to see it, and my nose stung with it. On the way to rest at the lagoon, there was road before me and road behind, mountains going past with waterfalls lifted like floating gauze, mountains to the left and mountains to the right. Just when you begin to find it ordinary, find it plain, a sight that wakes wonder comes all at once, more beautiful than grandeur. It is like living a road movie: a person can face nature and the self with a bare face. As the imagined camera keeps pulling away, all the distances, between your greatness and my smallness, between joy and sorrow, shrink quickly away.",
  ],
  parasZh: [
    "冰岛是真正的冷酷仙境，一本缓慢的，充满翳影的光焰，骇丽的疯狂的诗集。",
    "世界上最纯净的蓝，惊呼着跑过去看，鼻头一起发酸。赶路去泻湖里休闲，路的前后还是路，路过扬着飘纱般瀑布的群山，山的左右还是山；你觉得平庸了、平淡了，让人产生惊奇念头的景象就突如其来了，比壮丽更丽。写照一场公路电影般，一个人可以和自然、和自我素面相对，当假想的镜头不断拉远，你和我的伟大和渺小的快乐和忧愁的一切距离都迅速衰减。",
  ],
};


/**
 * Her Yucatán post (January 2024). The post carries no date line
 * in her screenshots — the earliest comment under it is dated
 * January 26, 2024 and speaks of Tulum — so the record heading
 * gives the month only; the exact posting day is pending her
 * confirmation. She directed the full text and its photographs
 * into the book on 2026-12-01, to stand in the Notes from the
 * Road chapter's Mexico run: like the Colombia diary, the passage
 * is held back from the chapter's leading essay and paginated
 * inside the plate run, right after the last of the five
 * photographs she sent with the post (see ROAD_MEXICO_PLATES in
 * seriesPlates.ts), which themselves stand behind the chapter's
 * last Mexico painting. The text's ground is Yucatán — Chichén
 * Itzá, the cenotes, Tulum — while the chapter's Mexico paintings
 * are from San Cristóbal, Oaxaca and Mexico City: the pairing is
 * by country, at her direction, not by locality.
 * The Chinese is her text, verbatim, exactly as posted, stitched
 * from her three screenshots: two carry the text, overlapping at
 * the limestone passage (the repeated stretch is printed once),
 * and the third carries the comments only. The post's column
 * label is not printed, per the book's rule for her posts; the
 * text opens at the temptation of distant travel. Her figure
 * list stands as the passage's last block, numbered as posted —
 * its numbers run [1] to [9] with no [8], as in the post — and
 * the in-text reference to figure [4] points at the post's own
 * figures, as it did there. The record heading follows the dated
 * entries' house form. The English is Beignet's translation,
 * pending her review.
 */
const MEXICO_NOTE = {
  labelEn: "January 2024, Mexico Tulum",
  labelZh: "2024 年 1 月，墨西哥 图卢姆",
  parasEn: [
    "The temptation of distant travel sometimes rests on no more than a few words set side by side: a Maya civilization, once thronged with people and dazzling, vanished into the jungle.",
    "At the ruins of Chichén Itzá the city walls stand out clear and the pyramid looms in sight, stripped of jungle and of bloodstains; only one dense, massive edifice remains, and the visitor who does not know of the sacrificial blood once shed upon it feels only stillness and distance as he looks across. Crawling and diving in a cave, I came on the strangest sight I have ever seen. The Maya cave is a grand gesture unlike any other: dip your head a little below an ordinary surface of water and you find, all at once, a reef palace whose bottom cannot be seen, stalagmites and stone pillars standing in solemn array, stalactites great and small closing in on every side, a vast opening toward the centre of the earth keeping watch within and without. The cave's water is thin, moist and translucent, rising and falling; daylight comes down faintly from the high cave mouth; grand as the Pantheon in Rome, the palace takes a long time to give up the shapes of its dim, splendid structures and wall ornaments. It is a secret place to come to once in a lifetime.",
    "All of this stands today; the “jungle no man could penetrate” has become a well-kept garden, and the romantic mystery of the great explorations cannot be brought back. To see feeling within the ruins' indifference takes Stephens and Catherwood's Incidents of Travel in Central America, Chiapas and Yucatan, completing the clues scattered through the rank jungle and the poor soil. Limestone seems to be one pillar of Maya material civilization: with it, corn dough and complex buildings can be made at once; mixed with tree sap it yields an extremely durable pale-cream plaster, used to lay a smooth surface over the stone temples or to sculpt the images of gods that adorn their fronts. Plainly the Maya had ties with Teotihuacán, the strongest power in Central America; the frenzied worship of the warrior that came from there, its military symbols and gods, were taken up here in a mingled succession, and all art and building seemed to serve to make royal rule legitimate. The king sang and danced on the high platform, the world was born again, disasters began to overlap, authority vanished, and by the end of the 9th century only usurpers were left, keeping themselves barely alive among the gaunt ruins of the cities. The Maya left history enough behind them, carved in stone, for the rise and fall of their city-states to be traced from it.",
    "The moment that shook my heart I leave to a turn taken while snorkelling under the cave's water: a giant (the proportions matter! see the sketch in figure [4], below) skull / human head lay suddenly across my sight. It was, clearly, only my imagining of a great reef, yet when an image so concrete starts up among abstract shapes of rock, one is easily seized by that imagining. The giant head lay on its side against a dark stretch of water, its stern look unusually clear in the light spilled inside the cave; face to face with it, my heart chilled in an instant. To sink into groundwater above one's head is already enclosure, a stripping of the senses, endless mystery, immersion; in that moment it felt more perilous still. On the way back I had to pass it again, and to master my fear I could only hold my body still before it and face it directly, feeling the tremor that comes from the depths of the soul.",
  ],
  parasZh: [
    "远游的诱惑，有时仅凭摆在一起的几个字眼：一度人烟辏集、光彩夺目的玛雅文明消失于丛林中。",
    "奇琴伊察遗迹区城郭历然，金字塔巍然在望，剥离了丛林和血迹，只剩一间致密的豪厦，游客若不知其上祭祀的血腥，观望过去只觉宁静致远。在洞穴中匍匐潜水时遭遇了我所见过最陌生的景象。玛雅洞穴迥然独异的大手笔，是稍稍将头探入平凡水面之下就会赫然发现一座深不见底的礁石宫殿，石笋石柱森然标举，大小钟乳石俨然包围，通向地心的豁然大洞环伺内外，洞穴之水薄润透亮，上下浮动，天光从高高的洞口，透下微明，宏大有如罗马万神殿，很久才看清礁石宫殿暗沉沉辉煌的种种结构与壁饰，是“一生要来一次”的秘境。",
    "一切是在今天；“人不可能穿透的密林”已变身良好维护的花园，无法还原那些伟大探险的浪漫神秘。若要从遗迹的无情之中看出有情，要靠斯蒂芬斯和卡瑟伍德的《中美洲、恰帕斯和尤卡坦旅行纪事》把莽莽丛林与贫土之中那些散落的线索补充完整。石灰石似乎是玛雅物质文明的一根支柱：用它可同时制取玉米面团与复杂建筑；与树液混合则能得到一种极为耐久的浅奶油色灰泥，用来在石头神庙上粉出平滑表面，或雕塑装饰门面的神祇形象。显然，玛雅与中美洲最强大的Teotihuacán建立了联系，这里含混相沿了来自那里对武士的狂热崇拜、与军事有关的符号和神祇，一切艺术建筑似是为赋予王室治国合法性。国王在高台歌舞，世界重生了，灾难开始重叠，权威消失了，9世纪末，只剩下窃踞者在形销骨立的城市遗迹中勉强维生。玛雅人留下了足够多的历史，刻在石头上，城邦的兴衰可据此考究。",
    "下面我要将心神动摇的一刻，留给在洞穴水下浮潜时的一个转身：一个巨型（事关比例！如图[4](下）示意）骷髅/人头猛然横亘眼前。它分明只是我对一座巨礁的想象，但在一片抽象形状的岩石之间奋然出现如此具体的形象，便容易被这想象力攫住。只见这尊巨型人头横卧，背靠一片幽暗水域，其神态严厉之状在洞穴内部的光洒之下异常清晰，当下照面，一瞬间不由心惊。潜入没顶的地下水本就是幽闭、卸除感官、无穷神秘、沉浸体验，此刻更觉险奇。折返路上不得不经过它，为了克服内心的恐惧，只能将身体停在它前方直面，感受那来自灵魂深处的战栗。",
  ],
};


/**
 * Her Paris post (October 20, 2021), the archive text for the Paris
 * photograph in the Theater series — Theater No. 2 (photography id 11,
 * whose record reads "Paris, 2019."; Theater No. 1 is Buenos Aires,
 * #3 New Orleans). She directed the text into the book on
 * 2026-12-01, to stand beside the Paris plate in the Theater
 * chapter: like the Colombia diary, the passage is held back from
 * the chapter's leading essay and paginated inside the plate run,
 * right after the Theater No. 2 plate (see Chapter.essayAfterPlate,
 * set where the theater essay chunks are built). The Chinese is her
 * text, verbatim, exactly as posted; no source-platform label is
 * printed, per the book's rule for her posts. The record heading
 * follows the dated entries' house form. The English is Beignet's
 * translation, pending her review.
 */
const PARIS_THEATER_NOTE = {
  labelEn: "October 20, 2021, France Paris",
  labelZh: "2021 年 10 月 20 日，法国 巴黎",
  textEn: "In Paris, the places you mean to check in at are usually only the lure; wherever you turn, there is always another chance encounter. The splendour of the “moveable feast” shows itself in its rich contingency: you do not know that the church you are passing happens to be holding a string quintet concert and you must hurry to buy a ticket; you do not know that the Pompidou can make up for the O'Keeffe and Stieglitz exhibition you never saw even in New Mexico, and that what is on show is so rich and so complete; you do not know that beneath the window at the café corner, with its white lace curtain drawn and its fine, delicate stone frame, a small plaque is nailed, and that it reads, simply: Voltaire died here on May 30, 1778. Broad avenues spreading wide, everything sheathed in marble, grey drapery, velvet and gold leaf, an art-soaked aesthetic experience seeps into every meal, gesture upon gesture, vivid and fragrant; it is too easy to delight in what you encounter, too easy to stray deep into the lotus flowers. Before such a city, the singer cannot but sing, the thinker cannot but think, the fighter cannot but fight.",
  textZh: "在巴黎，要去打卡的地方通常只是诱因，每旋转至一处，总有别的巧遇。“流动宴席”之盛表现在丰沛的偶然性上，你不知道路过的教堂恰逢一场弦乐五重奏演出必须赶快买票；不知道蓬皮杜能补上在新墨西哥都没看到的 O'Keeffe 和 Stieglitz 的展，且展品那么丰富那么完整；不知道咖啡馆转角那个拉着白色抽花窗帘、有着细细的精美石框的窗子下还钉着块小小铭牌，且上面简单地写着：伏尔泰，1778 年 5 月 30 日在这里去世。宽宽展展的大道，大理石、灰幔、丝绒和金箔饰物所包覆的一切，泛艺术的审美体验渗入每一盘餐饭，姿态复姿态，活色生香，于是太容易欣于所遇，太容易误入藕花深处。面对这样一座城市，歌颂者必然要歌颂，思想者必然要思想，斗争者必然要斗争。",
};

/**
 * Her Buenos Aires post (August 20, 2023), the archive text for the
 * Buenos Aires photograph in the Theater series — Theater No. 1
 * (photography id 9, whose record reads "Buenos Aires, 2023.").
 * She directed the text into the book on 2026-12-01, to stand
 * beside the Buenos Aires plate in the Theater chapter: like the
 * Paris note, the passage is held back from the chapter's leading
 * essay and paginated inside the plate run, right after the
 * Theater No. 1 plate (see Chapter.essayAfterPlates, set where the
 * theater essay chunks are built). The Chinese is her text,
 * verbatim, exactly as posted — one long paragraph and its
 * footnote, the Spanish words (cafés y bars notable, corpus
 * poeticum) and the halfwidth parentheses of the footnote
 * kept as posted; no source-platform label is printed, per the
 * book's rule for her posts. The record heading follows the dated
 * entries' house form. The English is Beignet's translation,
 * pending her review.
 */
const BUENOS_AIRES_THEATER_NOTE = {
  labelEn: "August 20, 2023, Argentina Buenos Aires",
  labelZh: "2023 年 8 月 20 日，阿根廷 布宜诺斯艾利斯",
  parasEn: [
    "Palermo, which Borges described in Evaristo Carriego as “an obscure suburb of the twentieth century,” a place “full of poverty and indifference,” is the neighbourhood of our Airbnb this time. Palermo today is strikingly different from the Palermo in Borges's work: under the South American winter sun, cafés line the streets, and people are gentle and courteous. My thoughts keep following the few traces of an old-time mood in the cafés' décor back into the literary nostalgia of Carriego, chewing over an exploration of Argentina's “jianghu.” Palermo's history, like the café and the tango, has also passed through a transformation from the rough to the elegant. Buenos Aires at midnight: the instruments murmur, the dance floor lingers; everything I went through wove together with the descriptions in the book into a Borgesian experience, fiction and reality mixed, like playing a game about a book: read a book, then forget it, then rebuild it out of your own imagination. So, setting out from the inscription on a carriage, I came to an open ground to watch men fight with knives, danced tango without pause in the milonga bars, heard a drunk man sing coarse poems aloud, and at last sat down to taste the flavour of the coffee called “tears.” Language seemed to build an enormous palace; I drew one book out of it, and, opening it, entered a new day. [1]",
    "[1] “Purified by Paris, tango is now as commonplace as walking... its lyrics came from the hands of thousands of different people, uneven in quality, and after half a century they finally formed an almost inextricably tangled corpus poeticum (body of poetry).” (Carriego – A History of the Tango)",
  ],
  parasZh: [
    "巴勒莫，这个曾被博尔赫斯在《埃瓦里斯托·卡列戈》中描述为“二十世纪一个默默无闻的郊区”，“充满贫穷与冷漠”的地方，正是我们此次 Airbnb 所在的街区。如今的巴勒莫与博氏作品中的描绘已豁然大异，南美洲冬阳下的街头，咖啡馆遍布，人们温和有礼。思绪不时沿着咖啡馆装潢里的几缕旧时情调，回到《卡列戈》的文学乡愁里，咀嚼探索阿根廷的“江湖”。巴勒莫的历史，如同咖啡馆与探戈，也经历了由粗犷至高雅的蜕变。午夜布宜诺斯艾利斯，乐器吟揉，舞池荏苒，所经历的一切与书中的描述交织成篇，形成一个博尔赫斯式的、虚构与真实杂糅的体验，如同做一场关于书的游戏：读一本书，然后忘记它，再按自己的想象重构它。那么就从马车铭文出发，来到空地看人斗刀，米隆加酒吧里不间断地跳着探戈，一个醉汉唱咏着粗鄙的诗歌，最后坐下品尝那叫作“泪”的咖啡之滋味。语言仿佛筑造了巨大的宫殿，我从里面抽取一本书，打开后进入了新的一天。[1]",
    "[1] “探戈经过巴黎的净化，如今像走路般平常...歌词出自千百人不同的手笔，质量参差不齐，经历了半个世纪之后，终于形成了一个几乎盘根错节的 corpus poeticum (诗歌体)。” (《卡列戈 – 探戈的历史》)",
  ],
};

/** Chapter opener spreads are uniformly black with white type
 *  (her direction, 2026-10-18); each chapter's epigraph sits in the
 *  spread's upper field (CHAPTER_EPIGRAPH below). */

/** One short epigraph per chapter, printed small in the upper field of
 *  the chapter's opener spread.
 *  Sourcing rule (her discipline): only lines that already stand in this book
 *  for that chapter, the chapter's own text, verbatim, or her own words.
 *  Nothing is written for the slot. Chapters whose book text carries no such
 *  line (Unfinished Archive) get none. */
const CHAPTER_EPIGRAPH: Record<string, { en: string; zh: string }> = {
  // Spirit keeps its title spread, but its sentence stands on its own
  // quiet page inside the chapter (her direction, 2026-11-09 — the
  // small-type page from her screenshot of the old book, its p. 30):
  // the empty entry holds the spread open with no sentence printed on
  // it. The sentence itself lives in SPIRIT_QUIET_TEXT below.
  spirit: {
    en: "",
    zh: "",
  },
  // Still Things gets its opener spread (her direction, 2026-11-10):
  // the section had none because it carried no epigraph. She then
  // supplied the section's own line and directed it onto this title
  // spread (her direction, 2026-11-10, correcting its brief stand as
  // the section's intro text). The line was replaced on 2026-12-02
  // with her new sentence, verbatim; the EN is a faithful
  // re-translation of it, pending her review.
  stillthings: {
    en: "This world is sometimes just a little strange, I guess.",
    zh: "这个世界，有时候就是有点奇怪吧。",
  },
  remains: {
    en: "The figurines have outlasted an empire. They will probably outlast the video call.",
    zh: "陶俑熬过了一个帝国。他们大概也能熬过视频会议吧。",
  },
  residuals: {
    en: "These ostensibly insignificant leftovers are transformed by the artist into physical evidence of the passage of time.",
    zh: "这些看似微不足道的残余，被艺术家转化成了时间流逝的实物证据。",
  },
  // Her direction, 2026-11-17: the road epigraph is deleted, not
  // replaced. The empty entry holds the chapter's opener spreads
  // open with no sentence printed on them (the Spirit/IMMEMORY
  // precedent). The closing line of the chapter's own essay text
  // is a different sentence and stands untouched.
  road: {
    en: "",
    zh: "",
  },
  "series:unfinishedpart": {
    en: "When machines learn to create, what remains human?",
    zh: "当机器学会了创造，人身上还剩下什么？",
  },
  // IMMEMORY keeps its title spread, but its sentence moved to the
  // Part 3 opener above (her direction, 2026-11-08): the empty entry
  // holds the spread open with no sentence printed on it.
  "series:immemory": {
    en: "",
    zh: "",
  },
  // Her direction, 2026-11-10: the Part 1 introduction question is
  // deleted from the book (paintingIntroBody emptied the same day);
  // this epigraph was that text's second sentence, printed on this
  // same opener spread. The empty entry holds the Part 1 opener
  // spread open with no sentence printed on it (the IMMEMORY/Spirit
  // precedent).
  "part:afterimages": {
    en: "",
    zh: "",
  },
  // Her direction, 2026-11-09: the sentence that stood here is deleted
  // from the book. The empty entry holds the Part 4 opener spread open
  // with no sentence printed on it (the IMMEMORY/Spirit precedent).
  "series:triptych": {
    en: "",
    zh: "",
  },
  innerwilderness: {
    en: "The land comes first, before language, before the self.",
    zh: "土地在先，在语言之前，在自我之前。",
  },
  deathvalley: {
    en: "The salt flats become mirrors at dawn, doubling the sky.",
    zh: "盐滩在黎明时分成为镜子，复制天空。",
  },
  sahara: {
    en: "An archive of the desert kept by the clock, hour by hour, from 6 to 10.",
    zh: "按钟点保存的沙漠档案，逐小时，从 6 点到 10 点。",
  },
  highlands: {
    en: "Scottish Highlands: Heroism of the Vista.",
    zh: "苏格兰高地：视域的英雄主义。",
  },
  theater: {
    en: "Theatrical moments found on the street.",
    zh: "街头抓到的戏剧感瞬间。",
  },
  photography: {
    en: "We never meet ourselves directly. We arrive by way of other faces.",
    zh: "我们从不直接遇见自己，我们总是绕道他人的面孔抵达。",
  },
  // Shop chapter: no standalone epigraph (her direction, 2026-11-10:
  // the ceramics sentence is folded into the chapter's essay text as
  // its opening line instead of standing alone on the opener spread).
  // Her direction, 2026-11-10: the short question that stood here is
  // replaced by the full sentence (the same sentence the Awwwards
  // nominee page caption quotes).
  "series:negotiated": {
    en: "When machines learn to make art, who can we still be?",
    zh: "当机器学会了做艺术，我们还能成为谁？",
  },
  "series:google": {
    en: "Your internet search history is a recycling bin for traces of intellectual and emotional output from your brain.",
    zh: "你的互联网搜索历史，是大脑智力与情感输出痕迹的回收箱。",
  },
  "series:feedscanner": {
    en: "On the Internet, I read a lot, but not really, anything.",
    zh: "在互联网上，我读了很多，但其实什么也没读到。",
  },
  "series:cavedance": {
    en: "To revive the music and dance depicted in the Dunhuang cave paintings.",
    zh: "让敦煌壁画中的音乐与舞蹈重现。",
  },
  "series:artempath": {
    en: "Opening dialogues between the artist and the viewer as well as among viewers themselves.",
    zh: "在艺术家与观众之间、观众与观众之间开启对话。",
  },
  // Her direction, 2026-11-10: the interview chapter's opener spread
  // is deleted — its epigraph is removed here so no opener is pushed
  // and the chapter begins with its first content page. (The sentence
  // itself stays inside the interview body, where it is quoted from
  // the Shoutout Atlanta interview.)
};

/** The Spirit chapter's sentence. Verbatim — it is the chapter's
 *  former opener epigraph, moved, not rewritten. It first stood alone
 *  on a quiet page right after the chapter's opener spread (her
 *  direction, 2026-11-09); since 2026-11-24 it stands at the front of
 *  the book, before the contents, in the black statement treatment
 *  (PR #405) — see the "motto" page spec in paginate(). */
const SPIRIT_QUIET_TEXT = {
  en: "This book is more than a retrospective. It is an argument for slowness, demanding the kind of looking that contemporary life rarely permits.",
  zh: "这本书不只是一次回顾。它为缓慢辩护，要求一种当代生活难得允许的凝视。",
};

/** The Spirit chapter's bridge sentence (chosen by her, 2026-11-05),
 *  standing alone on a quiet page at the END of the chapter, after its
 *  last plate and before Part 1's exhibition pages (her direction,
 *  2026-11-09). It used to sit in the essay body; the wording is
 *  verbatim, moved, not rewritten. Book-only: it speaks for this
 *  volume, so it stays out of the shop's shared series description in
 *  21spirit.ts. */
const SPIRIT_BRIDGE_TEXT = {
  en: "Reports and data get washed away by newer information. These paintings fix them in place, this era's way of leaving something of itself.",
  zh: "报道和数据会被新的信息冲走。这些画把它们固定下来，是这个时代留下自己的方式。",
};

/** Exhibition lines are free text carrying their date at the end; pull the
 *  date's first year out to lead the line in bold, leaving the rest of the
 *  wording untouched. The trailing date is identified as a whole first:
 *  every year belonging to it (both ends of a range like "November 1, 2025 –
 *  March 1, 2026" / "2025年11月1日 – 2026年3月1日") comes out, while years
 *  that are part of a name ("LIC-A@Atlantic 2020", "The Wrong Biennale
 *  2025-2026 Edition") stay in place. A 年 right after a removed year goes
 *  with it, and the ", " an English date puts after its day number goes
 *  too, so no separator is left dangling. */
function exhibitionParts(text: string): { year: string; rest: string } {
  const matches = [...text.matchAll(/\d{4}/g)];
  if (matches.length === 0) return { year: "", rest: text.trim() };
  const MONTHS = "January|February|March|April|May|June|July|August|September|October|November|December";
  // A gap between two year tokens belongs to one date expression when it
  // holds only date characters, digits, separators and month names.
  const isDateGap = (gap: string) =>
    gap.replace(new RegExp(MONTHS, "g"), "").replace(/[\s,，、·–—\-\d年月日]/g, "") === "";
  // Walk left from the last year across date-expression gaps to the first
  // year of the trailing date. A compact "YYYY-YYYY" inside a name (an
  // edition label) is not a date range: never cross into its tail year over
  // a bare punctuation gap.
  let start = matches.length - 1;
  while (start > 0) {
    const prev = matches[start - 1];
    const cur = matches[start];
    const prevIdx = prev.index ?? 0;
    const gap = text.slice(prevIdx + 4, cur.index ?? 0);
    if (!isDateGap(gap)) break;
    const barePunctuation = gap.replace(/[\s,，、·–—-]/g, "") === "";
    if (barePunctuation && /\d{4}-$/.test(text.slice(Math.max(0, prevIdx - 5), prevIdx))) break;
    start--;
  }
  const dateYears = matches.slice(start);
  let rest = text;
  // Remove the date's years from last to first so indices stay valid.
  for (let i = dateYears.length - 1; i >= 0; i--) {
    const idx = dateYears[i].index ?? 0;
    let from = idx;
    // An English date sets its year off with ", " after the day number
    // ("November 1, 2025"): that comma goes too. A comma after a word is a
    // segment separator ("online, 2021 – permanent") and stays.
    if (rest.slice(Math.max(0, idx - 2), idx) === ", " && /\d/.test(rest[idx - 3] ?? "")) from = idx - 2;
    let to = idx + 4;
    if (rest[to] === "年") to++;
    rest = rest.slice(0, from) + rest.slice(to);
  }
  rest = rest
    .replace(/\s+/g, " ")
    .replace(/,\s*,/g, ",")
    .replace(/，\s*，/g, "，")
    .replace(/,\s*[–—-]\s*/g, ", ")
    .replace(/，\s*[–—-]\s*/g, "，")
    .replace(/^[\s,，、·–—-]+/, "")
    .replace(/[\s,，、·–—-]+$/, "")
    .trim();
  return { year: dateYears[0][0], rest };
}

/** ── Exhibition & award credits, consolidated at each part's end ──────────
 * Her direction, 2026-11-08: every work's exhibition and award information
 * is listed once, at the end of the part the work belongs to, grouped by
 * section — no longer as a separate closing page per section. The single
 * data source stays EXHIBITIONS (src/lib/exhibitions.ts), keyed by section;
 * this block only regroups it under the book's five parts (the same
 * membership the contents page uses) and splits each part's list across as
 * many pages as it needs, breaks falling between groups where possible.
 * Sections that stand outside the five parts (the closing interview) keep
 * their own per-section exhibitions page. */
const PART_SECTIONS: Record<number, string[]> = {
  1: ["remains", "residuals", "stillthings", "road", "spirit"],
  2: ["innerwilderness", "deathvalley", "sahara", "highlands", "theater", "photography"],
  3: ["series:unfinished", "series:google", "series:feedscanner", "series:artempath"],
  4: ["series:immemory", "series:cavedance", "series:negotiated"],
  5: ["shop"],
};
const SECTION_PART: Record<string, number> = Object.fromEntries(
  Object.entries(PART_SECTIONS).flatMap(([part, keys]) => keys.map((k) => [k, Number(part)] as [string, number])),
);

/** Canonical section titles for the credits lists (her rule, 2026-11-08:
 * chapter and series names print in one canonical form everywhere). The
 * three photography sections were renamed the same day — Reflections in
 * the Death Valley; Sahara from 6 to 10: An Archive (撒哈拉晚六时至早十时,
 * the full titleZh in her photography data); Scottish Highlands:
 * Heroism of the Vista — and the lists use the new names even while a
 * rename is still landing in the chapter data itself; once it lands,
 * this table and the chapter titles agree. */
const CANONICAL_SECTION_TITLE: Record<string, { en: string; zh?: string }> = {
  deathvalley: { en: "Reflections in the Death Valley", zh: "死亡谷倒影" },
  sahara: { en: "Sahara from 6 to 10: An Archive", zh: "撒哈拉晚六时至早十时" },
  highlands: { en: "Scottish Highlands: Heroism of the Vista", zh: "苏格兰高地：视域的英雄主义" },
};

/** Fixed title of every credits page (her direction, 2026-11-08: a part's
 * closing list must say plainly that it is the exhibition & award list).
 * The fixed bilingual title heads the page; the part or chapter name
 * moves up into the eyebrow as the attribution. */
const CREDITS_TITLE = { en: "Exhibitions and Awards", zh: "展览与奖项" };

/** Head of the publications group at a part's end (her direction,
 * 2026-12-06: publication lines stand in a column of their own under
 * this head, after the exhibition and award groups). */
const PUBLICATIONS_TITLE = { en: "Publications", zh: "出版物" };

/** A credits entry; website lines carry `url` + `nameKey` instead of the
 * en/zh pair (their printed name follows the named section's title). */
type ExhibitionChunkEntry = { en: string; zh: string; url?: string; nameKey?: string; nameEn?: string; nameZh?: string };
type ExhibitionGroupChunk = { key: string; entries: ExhibitionChunkEntry[]; continued: boolean };
/** Page budgets in inches for the credits lists, from the .bk-exhibitions
 * metrics (page content height 9.15in; first page also pays the list's top
 * margin and the part head, continuation pages only the top margin). Entry
 * heights are estimated from text length at the set line metrics, kept
 * conservative so a list page never clips. */
const EXHIBITIONS_FIRST_PAGE_IN = 7.55;
const EXHIBITIONS_CONT_PAGE_IN = 8.55;
const EXHIBITIONS_GROUP_HEAD_IN = 0.92;
/** Credit groups that must not split across pages when they fit a page
 * whole (her direction, 2026-11-13, for Negotiated Intelligence: its two
 * credits — the Wrong Biennale line and the w3 Silver Award — stand on
 * one page under one head, not split under a repeated head). */
const KEEP_TOGETHER_CREDIT_GROUPS = new Set(["series:negotiated"]);
const exhibitionEntryIn = (e: ExhibitionChunkEntry): number =>
  e.url
    ? 0.52
    : Math.ceil(e.en.length / 82) * 0.219 + Math.ceil(e.zh.length / 50) * 0.201 + 0.26;

function partExhibitionChunks(part: number): ExhibitionGroupChunk[][] {
  const groups: { key: string; entries: ExhibitionChunkEntry[] }[] = (PART_SECTIONS[part] ?? [])
    .filter((k) => EXHIBITIONS[k]?.length)
    .map((k) => ({ key: k, entries: EXHIBITIONS[k] }));
  // The part's publication lines stand as their own group after the
  // exhibition and award groups, under a Publications head (her
  // direction, 2026-12-06); the website lines stay last.
  const pubs = PART_PUBLICATIONS[part] ?? [];
  if (pubs.length) {
    groups.push({ key: "__publications__", entries: pubs });
  }
  // The part's website lines stand as the credits list's last group,
  // after every exhibition and award entry (her direction, 2026-11-09);
  // the chunker flows the group to the next page when it no longer fits.
  const sites = PART_WEBSITES[part] ?? [];
  if (sites.length) {
    groups.push({
      key: "__websites__",
      entries: sites.map((s) => ({ en: "", zh: "", url: s.url, nameKey: s.key, nameEn: s.nameEn, nameZh: s.nameZh })),
    });
  }
  const pages: ExhibitionGroupChunk[][] = [];
  let cur: ExhibitionGroupChunk[] = [];
  let budget = EXHIBITIONS_FIRST_PAGE_IN;
  const flush = () => {
    if (cur.length) pages.push(cur);
    cur = [];
    budget = EXHIBITIONS_CONT_PAGE_IN;
  };
  for (const g of groups) {
    // A keep-together group that fits a fresh page whole but not what is
    // left of the current one moves over whole (her direction, 2026-11-13).
    if (KEEP_TOGETHER_CREDIT_GROUPS.has(g.key) && cur.length) {
      const groupIn = EXHIBITIONS_GROUP_HEAD_IN + g.entries.reduce((sum, e) => sum + exhibitionEntryIn(e), 0);
      if (groupIn > budget && groupIn <= EXHIBITIONS_CONT_PAGE_IN) flush();
    }
    let rest = [...g.entries];
    let headPending = true;
    while (rest.length) {
      const headCost = headPending ? EXHIBITIONS_GROUP_HEAD_IN : 0;
      let take = 0;
      let used = headCost;
      while (take < rest.length && used + exhibitionEntryIn(rest[take]) <= budget) {
        used += exhibitionEntryIn(rest[take]);
        take++;
      }
      if (take === 0) {
        if (cur.length) {
          flush();
          continue;
        }
        take = 1;
        used = headCost + exhibitionEntryIn(rest[0]);
      }
      cur.push({ key: g.key, entries: rest.slice(0, take), continued: !headPending });
      budget -= used;
      rest = rest.slice(take);
      headPending = false;
      if (rest.length) flush();
    }
  }
  flush();
  // The part's website lines never stand alone on a page of their own:
  // when the conservative estimates leave the __websites__ group as the
  // only group on the last page, it joins the previous page instead
  // (her direction, 2026-12-01: the lines fully fit the page before —
  // the part 3 archives lines were marooned under their own head while
  // the credits page before them still had room).
  const lastPage = pages[pages.length - 1];
  if (pages.length > 1 && lastPage.length === 1 && lastPage[0].key === "__websites__") {
    pages.pop();
    pages[pages.length - 1].push(lastPage[0]);
  }
  return pages;
}

/** Split paragraphs into page-sized chunks of at most ~maxChars each. */

interface ParaItem {
  text: string;
  edit: string;
}

interface EssayItem {
  html: string;
  edit: string;
}

interface EssayChunk {
  lang?: "en" | "zh" | "mixed";
  items: EssayItem[];
}

/** Chunk paragraphs (carrying their source edit ids) by plain length.
 * Each paragraph also pays `overhead` characters for the vertical space its
 * paragraph break takes on the page (the essay paragraph gap is ~0.56 of a
 * line); counting characters alone under-measures many-paragraph texts and
 * lets the last chunk overflow the page (see chunkItems). */
function chunkParas(paras: ParaItem[], maxChars: number, overhead = 0): { paras: ParaItem[] }[] {
  const out: { paras: ParaItem[] }[] = [];
  let cur: ParaItem[] = [];
  let len = 0;
  for (const p of paras) {
    if (cur.length > 0 && len + p.text.length + overhead > maxChars) {
      out.push({ paras: cur });
      cur = [];
      len = 0;
    }
    cur.push(p);
    len += p.text.length + overhead;
  }
  if (cur.length > 0) out.push({ paras: cur });
  return out.length > 0 ? out : [{ paras: [] }];
}

/** Chunk essay items (paragraph blocks carrying their edit ids) by cost.
 * The old rule counted plain characters only, which silently assumed every
 * character costs the same page space. It does not: a paragraph break costs
 * ~0.56 of a line, each <br /> costs a full line, and a first chunk shares
 * its page with the chapter head. Many-paragraph essays (the interview,
 * Negotiated Intelligence, Art.empath.io) therefore overflowed their last
 * page: text ran into the folio band and the tail of a paragraph was
 * clipped off the sheet (seen on the interview's first Chinese page,
 * 2026-10-25). The cost model below charges for breaks and line breaks,
 * and `headSeed` pre-charges the first chunk for the chapter head. */
interface ChunkCost {
  /** Characters charged per paragraph for its paragraph break. */
  overhead: number;
  /** Characters charged per <br /> (one full line). */
  brCost: number;
  /** Cost pre-charged to the first chunk (the chapter head shares its page). */
  headSeed?: number;
}
function chunkItems(items: EssayItem[], maxChars: number, cost: ChunkCost): EssayItem[][] {
  const out: EssayItem[][] = [];
  let cur: EssayItem[] = [];
  let len = cost.headSeed ?? 0;
  for (const it of items) {
    const n = plainText(it.html).length + cost.overhead + (it.html.match(/<br/g) ?? []).length * cost.brCost;
    if (cur.length > 0 && len + n > maxChars) {
      out.push(cur);
      cur = [];
      len = 0;
    }
    cur.push(it);
    len += n;
  }
  if (cur.length > 0) out.push(cur);
  return out;
}

/** Group a chapter essay's <p> blocks into page-sized chunks by plain-text length. */

/** A "remains" aphorism spread: one sentence of hers alone across two
 * pages, set between chapters as a pause (her direction, 2026-10-18).
 * Sentences are verbatim from her own texts (see
 * remains-book/source-texts/remains-aphorisms.md). */
interface Aphorism {
  id: string;
  en?: string;
  zh?: string;
  /** Longer breathing texts (a short paragraph, not one sentence) set smaller. */
  long?: boolean;
  /** Quiet pages (her direction, 2026-11-09): the spread is set small
   *  like the old book's motto page — a short rule, small serif type,
   *  the languages stacked on the spread's left page, its right page
   *  left empty. See the .bk-quiet styles. */
  quiet?: boolean;
}

const APHORISMS: Record<string, Aphorism> = {
  // Her direction, 2026-11-09: both lines are deleted from this spread —
  // first the English, then (follow-up the same day) the Chinese too.
  // What stands is the painting itself and, on the right page, the small
  // work credit for the painting (Notes from the Road #2).
  "what-remains": { id: "what-remains" },
  journeys: { id: "journeys", en: "The journeys end. The moments remain.", zh: "旅程一次次散场，这些瞬间留了下来。" },
  "human-touch": { id: "human-touch", en: "The 'human touch' remains a refuge, a place machines cannot tread." },
  theme: {
    id: "theme",
    quiet: true,
    en: "The theme of this book is what remains, and its method is the archive.",
    zh: "留下了什么，是这本书的主题；档案，是它的方法。",
  },
  "cover-story": {
    id: "cover-story",
    long: true,
    en: "Ah, the glamorous cover being the story they sell: AI for humanity, curing disease, abundance for all. The shinier the mission looks, the less anyone asks what's hidden underneath it: the capex machine, the credit, the concentration of compute and power in a handful of hands. Wealth extraction works best when it looks like salvation.",
    zh: "啊，光鲜的封面正是他们兜售的故事：AI 为了人类，治愈疾病，人人富足。使命看上去越闪亮，越没有人追问它底下掩藏着什么：资本开支的机器、信贷、集中在一小撮人手里的算力和权力。财富的榨取，在看起来像救赎的时候，最为奏效。",
  },
};

/** Aphorism text with the question mark picked out in rust — the only
 * colour on the spread (her direction, 2026-11-06). Applies to both the
 * halfwidth "?" and the fullwidth "？"; the mark inherits the surrounding
 * size, so it stays huge in the English and small in the Chinese. */
const withRustQ = (text: string) =>
  text.split(/([?？])/g).map((part, i) =>
    part === "?" || part === "？" ? (
      <span key={i} className="bk-aphorism-q">{part}</span>
    ) : (
      part
    ),
  );

/** Aphorism spreads placed immediately before these chapters. The first
 * one ("What remains?") goes after the front matter, before chapter one. */
const APHORISM_BEFORE_CHAPTER: Record<string, string> = {
  // Her direction, 2026-11-09: the "human-touch" aphorism spread before
  // IMMEMORY is deleted — the binding is removed so the spread is never
  // pushed. (The sentence still stands inside the Spirit essay, where it
  // is body text, not an aphorism page.)
  // Her direction, 2026-11-10: the "theme" aphorism spread before the
  // interview is deleted — the binding is removed so the spread is
  // never pushed, and the interview follows what precedes it directly.
  // Her direction, 2026-11-10: the "cover-story" aphorism no longer
  // stands as a spread before Negotiated Intelligence — it is a single
  // quiet page inside the chapter, right after its opener spread (see
  // the motto push in paginate() below). The binding is removed so the
  // spread is never pushed.
};

/** "Collage as Method", a short front-matter essay standing right after
 * About the Artist and before the first chapter (her direction, 2026-10-20).
 * English page first, Chinese page second, like the preface. Note: the
 * Chinese text is a drafted translation, not her own wording (item D-1 in
 * the drafted-text audit) — never describe it as her verbatim text. */
const COLLAGE_METHOD = {
  en: "Collage is how I think. A pottery figurine made to accompany the dead stands in a museum case; I cut it loose and set it down in a video meeting, next to a toilet, beside a limousine, and the two thousand years between them collapse into one flat, funny surface. A search history, that small pile of electronic waste, is cut out of the browser and pasted next to a stranger's testimony from the other side of a pandemic. Portraits of others and self-portraits take turns on the same page, lending each other a self. Nothing keeps its original context. Everything keeps its edges. I do not blend the fragments into one smooth voice. I let them stand side by side, seam showing, until the spark of continuity jumps across the gap. That is what an archive is, the way I make one: not a box where the past is stored, but a table where what is about to disappear is laid out next to what has already survived, so they can keep each other company.",
  zh: "拼贴是我思考的方式。一个为陪伴逝者而做的陶俑，站在博物馆的玻璃柜里；我把它剪下来，放进一场视频会议，放在一只马桶旁边，一辆豪车旁边，它们之间的两千年，就塌成了一个扁平的、好笑的表面。搜索记录，那一小堆电子垃圾，从浏览器里剪出来，贴在一份来自疫情另一端的陌生人证言旁边。他人的肖像与自画像在同一页上轮流出现，互相借出一个自我。没有什么还留在原来的语境里。每一块都留着自己的边缘。我不把这些碎片融成一个光滑的声音。我让它们并排站着，接缝露在外面，直到连续性的火花从缝隙里跳过去。这就是档案，按我的做法：不是一只收纳过去的箱子，而是一张桌子，即将消失的东西被摆在已经幸存下来的东西旁边，让它们彼此做伴。",
};

/** Doctoral-framework additions (drafts, 2026-12-01, pending the author's
 * review — none of the texts in this block is her wording): an epigraph
 * and a research-question paragraph for "Collage as Method", the archive
 * echo closing Part 4's introduction, a short note opening Feed Scanner,
 * and the closing spread after the reverse index. The Chinese epigraph
 * translation's edition is undecided; no translator or publisher is
 * named anywhere. */
const COLLAGE_EPIGRAPH = {
  en: "Poetry is more philosophical and more serious than history; poetry speaks of the universal, history of the particular. Aristotle, Poetics, Chapter 9",
  zh: "诗比历史更哲学、更严肃；诗讲普遍的东西，历史讲个别的东西。亚里士多德，《诗学》第九章",
};
const COLLAGE_RESEARCH_QUESTION = {
  en: "Few images in this book were made from nothing. They come from figurines, archives, research, and fragments on screens, taken apart and put back together. What I want to know is this: when the real survives only in fragments, can collage assemble a truth the records themselves cannot give: not what happened, but why things are the way they are.",
  zh: "这本书里的图像很少是凭空来的。它们从陶俑、档案、研究和屏幕上的碎片里来，被拆开，再重新拼在一起。我想知道的是：当真实只剩下碎片，拼贴能不能拼出一种史料本身给不出的真实：不是发生过什么，而是事情为什么是这个样子。",
};
const TRIPTYCH_ECHO = {
  en: "What an archive leaves behind is fragments. Fragments do not speak on their own. Put them back together, and the past begins to answer the questions of the present.",
  zh: "档案留下的是碎片。碎片不会自己说话。把它们重新放在一起，过去才开始回答现在的问题。",
};
const FEEDSCANNER_NOTE = {
  en: "The spectacle no longer hangs on walls, and it is not only on television. It is a feed that never ends. An algorithm decides what is seen, and for how long. People watch, and at the same time put their own lives up to be watched.",
  zh: "景观不再挂在墙上，也不只在电视里。它是一条刷不完的信息流，算法决定什么被看见，看见多久。人们一边看，一边把自己的生活放上去，给人看。",
};
/** The Feed Scanner elaboration (draft, 2026-12-01, pending the
 * author's review — not her wording): the full Debord passage that
 * stands in the work's introduction alongside the short note above —
 * the two layers coexist, neither replaces the other. Her own
 * introduction text stands untouched; this passage is added beside
 * it as an independent discussion. Version 3 (her direction,
 * 2026-12-01: the points of her first spoken account restored;
 * versions 1 and 2 are void). Text taken verbatim from the draft
 * page in her Remains manuscript notes. */
const FEEDSCANNER_ELAB = {
  en: "In The Society of the Spectacle, Debord says the spectacle is not a collection of images. It is a social relation between people, mediated by images. Put into today's terms, the feed is the most ordinary form of the spectacle. I open Facebook to see how friends and family are doing, but what the screen gives me first is advertising, recommendations, and content picked by an algorithm. I think I am looking freely. In fact, what I see, in what order, and for how long have all been arranged in advance. What is arranged is not only the content, but also my attention. The spectacle Debord faced was one-way: television and advertising were broadcast for people to watch, and people sat on the other side. Today's spectacle has one more layer. I watch other people's lives, and at the same time I process my own life into a form that can be watched, and post it. The watcher is also an exhibit. The person producing content has also become content. The algorithm stands in the middle and decides what is seen and what is buried. On the surface, Feed Scanner is only a browser extension that filters advertising. What it really asks is this: once life has been rearranged by the feed, how much capacity does a person have left to watch and read for herself? It scrolls through the feed automatically while scanning it. It filters out the advertisements and recommended posts the platform has inserted, and moves posts from people I actually care about and sources I trust into a clean reading interface. The platform has already filtered once for me, except that I cannot see it. This work brings that filtering into view, filters once more by my own standards, and takes back a little of the decision over what to watch and how to watch it. Debord raised an old question. What this work does is carry that question into the age of the algorithmic feed. Less being pushed along by the feed, and more reading for myself. Less scrolling, more reading.",
  zh: "德波在《景观社会》里说，景观不是图像的集合，而是人与人之间由图像中介的社会关系。这句话放到今天，信息流就是景观最日常的样子。我打开 Facebook，本来是想看看朋友和家人的近况，但屏幕先给我的，是广告、推荐和算法挑出来的内容。我以为我在自由地看，其实看什么、按什么顺序看、看多久，都已经被安排过一遍。被安排的不只是内容，还有我的注意力。德波面对的景观是单向的：电视和广告播给人看，人坐在对面。今天的景观多了一层：我一边看别人的生活，一边把自己的生活加工成能给人看的样子，发上去。观看的人同时是展品，生产内容的人也成了内容本身。算法站在中间，决定什么被看见，什么被淹没。表面上看，《Feed Scanner》只是一个过滤广告的浏览器插件。它真正要问的是：当生活被信息流重新排版以后，人还剩下多少自己看、自己读的能力。它一边自动滚动信息流，一边扫描，把平台塞进来的广告和推荐帖滤掉，把我真正关心的人和可信来源的内容，移到一个干净的阅读界面。平台已经替我筛选过一次，只是我看不见；这件作品把那次筛选显露出来，再用我自己的标准筛一次，把看什么、怎样看的决定拿回来一点。德波提出的是一个老问题，这件作品做的，是把这个问题推进到算法信息流的时代。少一点被推着刷，多一点自己读。Less scrolling, more reading.",
};
/** The collage elaboration (the author's reviewed text: drafted by
 * Beignet, read and approved by her on 2026-12-01 — 「可以很好 写在书里」):
 * the full Aristotle passage standing in the Collage as Method essay
 * between the method text and the research question, alongside the
 * epigraph. Text verbatim from her Remains manuscript notes. */
const COLLAGE_ELAB = {
  en: "Most of the images in this book were not made in one pass. They first existed as fragments: a figurine in a museum, a photograph in an archive, a search record, a photograph taken while traveling. I take them apart, move them around, and put them back together. In Chapter 9 of the Poetics, Aristotle says that poetry is more philosophical and more serious than history, because poetry speaks of the universal and history of the particular. A single record can only tell me how one thing once happened. It cannot answer why such things happen again and again. Collage takes exactly this step. The figurines queue in an ancient market and sit in a meeting in a present-day office. The two scenes are thousands of years apart. Placed together, a situation that keeps recurring becomes visible. This does not turn history into something false. It makes visible, through juxtaposition, what cannot be seen inside a single event. So there are two kinds of truth in this book. One is sources and dates: where each fragment came from, which I mark one by one. The other is the assembled scene. It never really happened, but what it speaks of has been happening all along. I usually do not hide the seams of a collage. The reader can see where things were joined, and knows this is not a record. It is a question I am asking with fragments.",
  zh: "这本书里的大多数图像，都不是一次画成的。它们先以碎片的样子存在：一件博物馆里的陶俑、一张档案照片、一段搜索记录、一张旅行途中拍下的照片。我把它们拆开，换位置，再拼到一起。亚里士多德在《诗学》第九章里说，诗比历史更哲学、更严肃，因为诗讲普遍的东西，历史讲个别的东西。一件史料只能告诉我一件事曾经怎样发生，它回答不了：这样的事为什么一再发生。拼贴做的正是这一步。陶俑在古代的市集里排队，也在今天的会议室里开会；两个画面本来相隔上千年，放到一起之后，一种重复出现的处境显出来了。这不是把历史改成假的，而是把单个事件里看不见的东西，用并置的方式看清楚。所以这本书里的真实有两种：一种是出处和日期，碎片从哪里来，我一条条标明；另一种是拼出来的场景，它没有真实地发生过，但它说的事情一直在发生。拼贴的接缝我一般不藏。读者看得见哪里是接上的，也就知道，这不是一份记录，是我用碎片做的一次提问。",
};
/** The Remains elaboration: the Camus passage standing in the
 * Remains introduction after the series statement and her series
 * note, before her dated figurine entry. The Chinese is her own rewrite
 * (2026-12-02, her settled text, verbatim — including 他们 in the
 * second sentence and the spaced hyphen in 日子 - 就像), replacing
 * the draft she had approved on 2026-12-01. The English is
 * Beignet's fresh translation of her rewrite, pending her review. */
const REMAINS_ELAB = {
  en: "The figurines in Remains come from different museums. They were broken, buried, dug up, and placed in display cases. They have stood in the cases for a long time. Most of them look calm, neither sad nor happy. I put them back into life: meetings, queues, journeys, going home, living the days that people today live again and again, like Sisyphus pushing the stone up the mountain. The stone rolls back down, and the next day he pushes it again. Work has to be done, queues have to be stood in, days have to be lived. They do not rebel, and they do not collapse. They seem long used to it. It is this being used to it that interests me. What Camus calls the absurd is a relation that does not meet: a person asks the world for an answer, and the world does not reply. In daily life, the absurd is no longer a loud proposition. It is a quiet continuation: knowing there is no end point, and still getting through today.",
  zh: "Remains 里的陶俑来自各个博物馆，碎过，埋过，被挖出来，摆进展柜。他们在展柜里站了许久，表情大多平静，看不出悲喜。我把它们放回生活里：开会，排队，赶路，回家，过当代人重复过的日子 - 就像西西弗把石头推上山，石头滚下来，第二天再推。班要上，队要排，日子要过。它们不反抗，也不崩溃，好像早就习惯了。我感兴趣的正是这种习惯。加缪说的荒诞，是一种对不上的关系：人向世界要一个说法，世界不回答。荒诞到了日常里，不再是一个响亮的命题，而是一种安静的持续：明知道没有终点，还是把今天过完。",
};
/** The Negotiated Intelligence elaboration (draft, 2026-12-01,
 * pending the author's review — not her wording): an independent
 * discussion added to the work's introduction, standing beside her
 * own text, which is untouched. It draws together the arguments of
 * the WeChat essay she keeps in her manuscript notes (the opening of
 * the generation door is not an equal sharing of cultural power;
 * wider access to expression and more concentrated decision power
 * arrive together; Terranova's "free labour"; cultural subjectivity
 * as the questioning of the model's high-probability answers). Text
 * verbatim from her Remains manuscript notes. */
const NI_ELAB = {
  en: "The name Negotiated Intelligence points at something uncomfortable: making work with AI is never a negotiation between equals. The artist sets the conditions and the model returns results, and it looks as if the choices belong to the artist. But what the model can return is decided in advance by its training data, and which results get seen is decided by the platform. The door to generation has opened, and anyone can step in. Yet the power to decide what is easy to generate has become more concentrated, in the hands of models and platforms. There can be endless choices, but the options themselves have been shaped beforehand. What the artists in this pavilion do is bring this negotiation into the open. Some follow the model's probabilities. Some work precisely where the model fails to generate. Some keep the whole process of prompting, selecting, and revising, and leave it there for people to see. Because here, creating is no longer only a matter of making a thing by hand. Setting conditions, selecting results, and organising versions are also acts of creation. And behind every act of selection stands the same question: at this step, who is actually deciding? The audience is not outside this either. Every click, pause, and share leaves data for the platform. What I ask the audience to look at is not how much the finished work resembles art, but how this unequal negotiation leaves its traces in every piece.",
  zh: "协商智能这个名字，说的是一件不太舒服的事：和 AI 一起做作品，从来不是双方平等地商量。艺术家提出条件，模型给出结果，看上去选择权在艺术家手里。但模型能给出什么，先被训练数据决定；什么结果能被看见，又被平台决定。生成的入口是打开了，普通人都能上手，可决定“什么容易被生成”的权力，反而更集中地到了模型和平台手里。选择可以有无数个，选项本身却是先被塑造好的。这个展馆里的艺术家，做的正是把这场协商摆到台面上：有人顺着模型的概率走，有人专挑它生成不出来的地方下手，有人把提示、筛选和修改的过程全部留下来，给人看。因为创作在这里早就不只是亲手做出一个东西。提出条件、筛选结果、组织版本，同样是创作。而每一次筛选背后，都站着同一个问题：这一步，到底是谁在决定。观众也不在局外。每一次点击、停留和转发，都在替平台留下数据。我请观众看的，不是成品有多像艺术，而是这场不平等的协商，怎样在每一件作品里留下痕迹。",
};
/** Her Spirit series introduction (her wording, given 2026-12-02,
 * verbatim): it stands at the head of the chapter's essay, ahead of
 * the catalog overview, as its own paragraph; the overview below it
 * stands untouched. The Chinese is Beignet's translation, pending
 * her review. */
const SPIRIT_SERIES_INTRO = {
  en: "In the Spirit of the 21st Century is an ongoing series of figurative interpretation of contemporary sociopolitical and cultural issues, drawing inspiration from current news and sociology research.",
  zh: "《21世纪精神》是一个持续进行的系列，以具象方式诠释当代社会政治与文化议题，灵感来自时事新闻与社会学研究。",
};
/** Her second Spirit line (given 2026-12-02, verbatim; the same
 * sentence she set for the shop's 21spirit-catalog page): it stands
 * in the chapter introduction right behind the series introduction
 * above. The Chinese is her own settled wording (given 2026-12-02,
 * replacing Beignet's draft translation) — verbatim, including the
 * space she left before 当代人; the ending is 当代人精神肖像, not
 * 21 世纪精神肖像. */
const SPIRIT_SERIES_INTRO_2 = {
  en: "In the Spirit of the 21st Century translates the defining crises of the early 21st century into figures and scenes, attempting to salvage, in an era of rapid flux, a portrait of the 21st century spirit that can be seen and felt.",
  zh: "《21世纪精神》将 21 世纪初的标志性危机转化为人物与场景，在急速变化的时代里，试图打捞一幅看得见、感受得到的 当代人精神肖像。",
};
/** Her Remains series introduction, final version confirmed by her
 * 2026-12-07 (both languages her settled wording, verbatim — the
 * same text as the shop catalog description in lib/remains.ts).
 * It replaces every earlier form of this introduction in the book:
 * the 2026-12-02 series introduction and grammar line that stood
 * here at the head of the chapter's introduction, and her Canva
 * painting-book statement later in the chapter (see the assembly
 * below). One paragraph, both languages. Since 2026-12-08 it stands
 * only at the head of the chapter's introduction: the second copy
 * that briefly stood after the Anahuacalli text was deleted at her
 * direction as a duplicate. */
const REMAINS_INTRO_FINAL = {
  en: "Remains is a mixed-media series that originates in a subtle sense of the absurd. Studying the pottery figurines in museum collections, from different civilizations and different historical periods, I was drawn to their familiar, clumsy expressions. The visual grammar of Remains is borrowed from these figurines, and places them, without explanation, into the theater of contemporary everyday life.",
  zh: "《遗迹》是一个混合媒介系列，起始于一种微妙的荒诞感。研究博物馆收藏的、来自不同文明与不同历史时期的陶俑时，我被它们熟悉、笨拙的表情吸引。《遗迹》的视觉语法借自于这些陶俑，并把它们不加解释地放进当代日常生活的剧场。",
};
/** The Remains works' own words (her direction, 2026-12-02): the
 * generic numbered titles (Remains No. 1–6 / 《遗迹 其一》–《遗迹
 * 其六》) no longer stand as work titles anywhere in the book.
 * Each plate's caption opens instead with the lettering inside the
 * painting itself, transcribed verbatim from the picture, in the
 * title line's place, set plain (no italics, no 《》 — the lines
 * are quotations, not names), and the medium-and-year line follows.
 * The Chinese lines are faithful translations of the lettering,
 * pending her review. Nos. 1 and 4 keep the lines their captions
 * already carried (until now they stood as the caption's
 * description; they move up into the title line); Nos. 2, 3, 5 and
 * 6 gain theirs here from their paintings. Book only: the shop
 * keeps the numbered names. Keyed by the work's position in the
 * chapter (the assembly order of remainsWorks). */
const REMAINS_IMAGE_LINES: Record<number, { en: string; zh: string }> = {
  0: { en: "EVERY FLUSH IS A NEW BEGINNING", zh: "每一次冲水都是新的开始" },
  1: { en: "I ASKED THE LIGHTBULB A QUESTION / IT SAID NOTHING / NOW WE'RE MARRIED", zh: "我问灯泡一个问题 / 它什么也没说 / 现在我们结婚了" },
  2: { en: "I AM VERY IMPORTANT / THAT IS WHY I YELL INTO THIS PHONE / THE LIMO AGREES", zh: "我很重要 / 这就是我对着电话大喊的原因 / 豪车同意" },
  3: { en: "THE MEETING HAS BEGUN / WE HAVE NOTHING TO CONTRIBUTE", zh: "会议已经开始 / 我们无可奉告" },
  4: { en: "YES MAXIMUM CONTENT PLEASE", zh: "好的，请给我最多的内容" },
  5: {
    en: "HI ROADMAP / 1. ALIGN YOUR CORE VALUES WITH THE EVER-EXPANDING VOID / 2. DRIVE BOTTOM-LINE RESULTS IN NIHILISTIC ENGAGEMENT / 3. PIVOT YOUR AGONY TOWARDS GLOBAL SCALABILITY",
    zh: "嗨，路线图 / 1. 让你的核心价值观与不断膨胀的虚空对齐 / 2. 以虚无主义的投入驱动底线结果 / 3. 把你的痛苦转向全球可扩展性",
  },
};
/** The closing spread's left page: the Chinese is the primary text; the
 * English is a faithful translation of it, nothing added, no em dashes. */
const CLOSING_QUESTION = {
  en: "When the real survives only in fragments, can collage produce a truth that the historical record itself cannot give, and how?",
  zh: "当真实只剩下碎片，拼贴能不能、以及怎样生产出史料本身给不出的真实？",
};
const CLOSING_DIALOGUE: { en: string; zh: string }[] = [
  {
    en: "Aristotle, Poetics: collage. The collage in this book is not decoration. A single fragment is only something that happened. Putting the fragments together again is a way to say the universal situation that a single historical record cannot say.",
    zh: "亚里士多德《诗学》，拼贴：这本书的拼贴不是装饰。单个碎片只是一件发生过的事；把碎片重新组合，是为了说出单个史料说不出的普遍处境。",
  },
  {
    en: "Debord, The Society of the Spectacle: spectacle. Debord's spectacle came from television and advertising. The spectacle this book faces is an algorithmic feed, and the power to decide what is seen has changed hands.",
    zh: "德波《景观社会》，景观：德波的景观来自电视和广告；这本书面对的景观是一条算法信息流，决定什么被看见的权力换了主人。",
  },
  {
    en: "Camus, The Myth of Sisyphus: the absurd. The figurines repeat, and so do we; it is the same repetition. Things have no end. This book gives no consolation. It only records going on.",
    zh: "加缪《西西弗神话》，荒诞：陶俑的重复和我们的重复是同一种。事情没有终点，这本书不给安慰，只记录继续。",
  },
];
const CLOSING_REFS: { en: string; zh: string }[] = [
  { en: "Aristotle, Poetics [translation to be decided]", zh: "亚里士多德《诗学》［译本待定］" },
  { en: "Guy Debord, The Society of the Spectacle, 1967 [translation to be decided]", zh: "居伊·德波《景观社会》1967［译本待定］" },
  { en: "Albert Camus, The Myth of Sisyphus, 1942 [translation to be decided]", zh: "阿尔贝·加缪《西西弗神话》1942［译本待定］" },
  {
    en: "For the research sources of the works in this book, see the end of the chapter In the Spirit of the 21st Century.",
    zh: "本书各作品的研究来源，见《21世纪精神》章末。",
  },
];

/** Negotiated Intelligence's own preface page (her direction and her
 * words, verbatim, 2026-11-18): a single page standing inside the
 * chapter, after its cover-story page and before the essay, under a
 * 前言 head in the essay text's subhead treatment. Chinese only — she
 * gave no English text for it, and none is to be invented. */
const NI_PREFACE = {
  head: "前言",
  body: "当机器学会了创造，人还剩下什么？《协商智能》是一个研究型展览。在这里，技术不是躲在后面的基础设施，它就是主角。它赋予人一些新的自由，也悄悄拿走另一些自由。我们协商的，不只是谁是作者，还有人是什么，它的主体性、边界在哪里。这个网站不只是记录，更是一处考古现场，捕捉一个关键时刻，就在这些协商本身也被自动化之前。",
};

/** The reverse index (her idea; sample page approved 2026-11-05): back
 * matter that indexes the book not by page but by what remains — a sound,
 * a temperature, an unfinished sentence. It stands after the last chapter,
 * before the closing page. The first 21 entries are exactly as approved
 * on the sample page; do not edit those phrases. Later the same day she
 * asked for the index's pages filled by adding entries rather than by
 * stretching the leading, so 19 more remainders were added at the end of
 * each group, every one drawn from the book's own contents (series texts,
 * plate captions, her preface, her diary pages and object texts).
 * Pointers name the chapter or work each remainder lives in, in the
 * book's current names. */
const REVERSE_INDEX = {
  titleZh: "反向索引",
  titleEn: "An Index of What Remains",
  taglineZh: "这份索引不按页码。按还剩下什么。",
  taglineEn: "Nothing here is found by page. Everything is found by what remains.",
  groups: [
    {
      zh: "声音",
      en: "Sounds",
      entries: [
        { zh: "一次冲水的声音", en: "a toilet, flushing once", to: "遗迹 Remains" },
        { zh: "陶俑对着电话的喊声", en: "a figurine, shouting into a phone", to: "遗迹 Remains" },
        { zh: "玻璃柜里的安静", en: "the quiet inside a glass case", to: "前言 Preface" },
        { zh: "白立方里的沉默", en: "the silence of the white cube", to: "Art.empath.io" },
        { zh: "成千上万样东西的尖叫", en: "a thousand things, screaming for attention", to: "信息流扫描仪 Feed Scanner" },
        { zh: "在巴黎教堂偶然听到的维瓦尔第", en: "Vivaldi, overheard in a Paris church", to: "行旅拾记 Notes from the Road" },
      ],
    },
    {
      zh: "温度",
      en: "Temperatures",
      entries: [
        { zh: "恶水盆地上热得发亮的盐", en: "salt glittering with heat at Badwater", to: "死亡谷倒影 Reflections in the Death Valley" },
        { zh: "按钟点存下的沙漠的热", en: "desert heat, kept by the hour", to: "撒哈拉晚六时至早十时 Sahara from 6 to 10" },
        { zh: "一趟旅程散掉之后，变了的天气", en: "the weather, changed after a journey ends", to: "前言 Preface" },
        { zh: "一个没被自动化的决定的温度", en: "the warmth of a decision not automated", to: "协商智能 Negotiated Intelligence" },
        { zh: "Quiraing 雾里的冷", en: "the cold inside the Quiraing fog", to: "苏格兰高地：视域的英雄主义 Scottish Highlands: Heroism of the Vista" },
      ],
    },
    {
      zh: "光",
      en: "Light",
      entries: [
        { zh: "罗斯科要求的低垂的灯光", en: "the low light Rothko asked for", to: "Art.empath.io" },
        { zh: "画前八英尺的距离", en: "eight feet from the painting", to: "Art.empath.io" },
        { zh: "把陶俑照得像珠宝的灯光", en: "light that makes a figurine look like a jewel", to: "前言 Preface" },
        { zh: "不会再以同样方式回来的光", en: "light that will not come back the same way", to: "前言 Preface" },
        { zh: "一具由光组成的舞者身体", en: "a dancer's body, made of light", to: "窟舞 Cave Dance" },
        { zh: "黎明里成为镜子的盐滩", en: "salt flats, turned mirrors at dawn", to: "死亡谷倒影 Reflections in the Death Valley" },
        { zh: "冰岛纯净到让人落泪的蓝", en: "a blue so pure it made her cry, in Iceland", to: "行旅拾记 Notes from the Road" },
      ],
    },
    {
      zh: "痕迹",
      en: "Traces",
      entries: [
        { zh: "早餐过后，盘子上的污渍", en: "stains on a plate after breakfast", to: "早餐残留 其一 Breakfast Residuals No. 1" },
        { zh: "被清空之前的一小堆搜索记录", en: "a small heap of searches, about to be cleared", to: "谷歌搜索 Google Searches" },
        { zh: "一万份对疫情的回应", en: "ten thousand answers to a pandemic", to: "IMMEMORY" },
        { zh: "一张车票，一块石头", en: "a ticket stub, a stone", to: "前言 Preface" },
        { zh: "被观众撕下带走的字条", en: "paper slips, torn off and taken away", to: "Art.empath.io" },
        { zh: "一条从巴塞罗那到马德里的火车票", en: "one search: a train ticket to Madrid", to: "谷歌搜索 Google Searches" },
        { zh: "在信息流上移动的扫描线", en: "a scan line, moving down the feed", to: "信息流扫描仪 Feed Scanner" },
        { zh: "剪开又重新拼起的碎片", en: "fragments, cut apart and reassembled", to: "遗迹 Remains" },
        { zh: "一页 2020 年的疫情日志", en: "one page of a pandemic journal, 2020", to: "IMMEMORY" },
        { zh: "一份没有身体的舞谱", en: "a dance score, without its body", to: "窟舞 Cave Dance" },
      ],
    },
    {
      zh: "没说完的话",
      en: "Unfinished Words",
      entries: [
        { zh: "访谈里一句没说完的话", en: "a sentence in an interview, left unfinished", to: "艺术家访谈 Artist Interview" },
        { zh: "会议上的一句「无可奉告」", en: "“nothing to contribute,” said at a meeting", to: "遗迹 Remains" },
        { zh: "先于陶俑消失的语言", en: "the language that vanished before the figurine did", to: "前言 Preface" },
        { zh: "机械臂写到一半的「我是人……」", en: "“I am huma…”, by a robot arm", to: "协商智能 Negotiated Intelligence" },
        { zh: "没人回答的问题：我们还能成为谁", en: "unanswered: who can we still be?", to: "协商智能 Negotiated Intelligence" },
      ],
    },
    {
      zh: "没吃完的",
      en: "Left on the Plate",
      entries: [
        { zh: "盘子被收走前的一顿早餐", en: "a breakfast, before the plate is taken away", to: "早餐残留 其一 Breakfast Residuals No. 1" },
        { zh: "用陶重做的一顿早餐", en: "a breakfast, remade in clay", to: "Slightly Useful Objects" },
        { zh: "快要被扔掉、又被戴起来的东西", en: "things nearly thrown away, worn again", to: "Slightly Useful Objects" },
        { zh: "一块陶做的短蛋糕", en: "a shortcake, made of clay", to: "Slightly Useful Objects" },
        { zh: "一台缩成吊坠的烤面包机", en: "a toaster, shrunk to a pendant", to: "Slightly Useful Objects" },
        { zh: "悬崖上，金刚鹦鹉的早餐", en: "breakfast on a cliff, at four in the morning", to: "行旅拾记 Notes from the Road" },
      ],
    },
  ],
};

/** Which groups stand on which page of the reverse index (her direction,
 * 2026-11-05, refined the same day): the index may run to several pages —
 * enough air between and inside the groups, even at the cost of another
 * page — but it must stay an index: dotted leaders, right-aligned
 * pointers, group heads with their hairlines. Breaks fall between groups. */
const REVERSE_INDEX_CHUNKS: number[][] = [
  [0, 1, 2], // 声音 温度 光
  [3, 4, 5], // 痕迹 没说完的话 没吃完的
];

/** The shop's motif index (her direction, 2026-12-09): the book closes
 * with the shop index's own filing, set as an index — every motif with
 * a small picture, its name in both languages, its work count and its
 * cross references. Thumbnails and counts resolve from the shop's own
 * records by item id, never by title, and only for items the shop
 * itself shows in its grid, so the printed counts match the site's. */
const MOTIF_THUMBNAILS: Record<string, string> = (() => {
  const map: Record<string, string> = {};
  for (const p of products) {
    if (p.is_active !== false && p.showInStorefront !== false) map[p.id] = p.image_url;
  }
  for (const w of photographyWorks) {
    if (!w.hidden && w.showInStorefront !== false && !w.notForSale)
      map[`photography-${w.id}`] = w.coverImage ?? `/photography/${w.id.padStart(2, "0")}/thumb.jpg`;
  }
  for (const w of watercolors) {
    if (!w.hidden && w.showInStorefront !== false && !w.mergedInto) map[`watercolor-${w.id}`] = watercolorThumbImage(w);
  }
  for (const w of spiritWorks) {
    if (!w.hidden && !w.catalogOnly && w.showInStorefront !== false) map[`spirit-${w.id}`] = spiritCoverImage(w);
  }
  return map;
})();
const MOTIF_INDEX_ENTRIES = motifs.map((m) => {
  const shown = m.items.filter((id) => MOTIF_THUMBNAILS[id]);
  return { motif: m, count: shown.length, thumb: shown.length ? MOTIF_THUMBNAILS[shown[0]] : undefined };
});
const MOTIF_INDEX_CHUNKS: (typeof MOTIF_INDEX_ENTRIES)[] = [];
for (let i = 0; i < MOTIF_INDEX_ENTRIES.length; i += 5) MOTIF_INDEX_CHUNKS.push(MOTIF_INDEX_ENTRIES.slice(i, i + 5));

/** Print rule (her direction, 2026-11-06): no online-lookup lines and no
 * bare URLs are printed anywhere in the book. (The 2026-10-25 apparatus
 * that wrote each web work's URL out at the end of its essay is removed.) */

/** In-text plate anchors for the illustrated long-text chapters (her
 * direction, 2026-11-05): each listed plate is emitted right after the
 * essay paragraph pair it belongs to (indexes are 0-based into the
 * section's English text), restoring the image to the spot its own text
 * refers to. Plates of these chapters that are not listed keep the
 * plates-after-text position, in their original order. */
const SERIES_PLATE_ANCHORS: Record<string, { image: string; afterPair: number }[]> = {
  // Art.empath.io: every image is referred to inside the text — the
  // responses and interface figures sit under their own caption lines.
  artempath: [
    // Her directions (2026-11-11, alternative to PR #249): the four
    // images of her February 15, 2018 Rothko post stand together on ONE
    // grid page, and the grid page stands immediately AFTER the diary
    // page — the diary text comes first (she had the two pages swapped:
    // 「这两页交换顺序」). The diary's main paragraph sits in the first
    // essay chunk, so anchoring all four after it (afterPair: 1) emits
    // the grid page right after the diary page, with nothing between.
    // See PLATE_GRID_GROUPS below.
    { image: "/book/artempath/mushroom-cloud.jpg", afterPair: 1 }, // Rothko post grid, after the diary
    { image: "/book/artempath/red-horizon.jpg", afterPair: 1 },
    { image: "/book/artempath/dark-red-painting.jpg", afterPair: 1 },
    { image: "/book/artempath/orange-blue-detail.jpg", afterPair: 1 },
    { image: "/book/artempath/printer.jpg", afterPair: 13 }, // after the system description
    { image: "/book/artempath/printer-front.jpg", afterPair: 13 }, // the printer from the front, same passage
    { image: "/book/artempath/sfmoma-bench.jpg", afterPair: 15 }, // with the SFMOMA bench photo paragraph
    { image: "/book/artempath/interface-sf.jpg", afterPair: 15 },
    { image: "/book/artempath/sfmoma-visitor.jpg", afterPair: 15 }, // another visitor at the bench
    { image: "/book/artempath/responses-rothko.jpg", afterPair: 17 }, // under the Responses figure caption
    { image: "/book/artempath/anderson-wide.jpg", afterPair: 19 }, // with the Anderson Collection paragraph
    { image: "/book/artempath/anderson-gallery.jpg", afterPair: 19 }, // the gallery wide view, same passage
    { image: "/book/artempath/interface-and.jpg", afterPair: 19 },
    { image: "/book/artempath/anderson-system.jpg", afterPair: 19 }, // the terminal from the front
    { image: "/book/artempath/mitchell-bench.jpg", afterPair: 19 }, // the painting, the bench and the system
    { image: "/book/artempath/responses-mitchell.jpg", afterPair: 25 }, // under the Visualization caption
    { image: "/book/artempath/visualization.jpg", afterPair: 27 }, // end of the visualization account
    { image: "/book/artempath/anderson-printout.jpg", afterPair: 27 }, // collecting the printout, same passage
    { image: "/book/artempath/sfmoma-grid.jpg", afterPair: 28 }, // the closing works paragraph
    { image: "/book/artempath/anderson-grid.jpg", afterPair: 28 },
  ],
  // IMMEMORY: only the Webby nominees screenshot is referred to in the
  // text (the nomination paragraph). The open-call poster and the journal
  // pages are not tied to a paragraph and stay after the text.
  immemory: [{ image: "/book/immemory/webby-nominees.jpg", afterPair: 3 }],
  // Negotiated Intelligence handbook: the diary page belongs to its own
  // dated entry, the pavilion photograph to the review passage that
  // describes the entrance, the nominee badge to the closing question.
  // Seven participating works from the pavilion site are spread through
  // the flow between them (her direction, 2026-11-05).
  negotiated: [
    { image: "/book/negotiated/diary-page.jpg", afterPair: 6 },
    { image: "/book/negotiated/work-elsewhere.jpg", afterPair: 12 },
    { image: "/book/negotiated/work-ave-maria.jpg", afterPair: 19 },
    { image: "/book/negotiated/work-fractured-star.jpg", afterPair: 26 },
    { image: "/book/negotiated/work-silence.jpg", afterPair: 33 },
    { image: "/book/negotiated/work-chimera-haiku.jpg", afterPair: 40 },
    { image: "/book/negotiated/work-dierenleven.jpg", afterPair: 46 },
    { image: "/book/negotiated/pavilion-entrance.jpg", afterPair: 49 },
    { image: "/book/negotiated/work-mythology.jpg", afterPair: 51 },
    { image: "/book/negotiated/awwwards-nominee.jpg", afterPair: 52 },
  ],
  // Feed Scanner: interfaces 1–2 show the homepage walkthrough, interface
  // 3 the font-size control walkthrough. Poster and installation views
  // are not tied to a paragraph and stay after the text.
  feedscanner: [
    { image: "/book/feedscanner/interface-1.jpg", afterPair: 0 },
    { image: "/book/feedscanner/interface-2.jpg", afterPair: 0 },
    { image: "/book/feedscanner/interface-3.jpg", afterPair: 2 },
  ],
  // "My Google Search History …": the film still and interface belong to
  // the reading-aloud film account, the instructions image to the
  // instruction booklet paragraph. Poster and exhibition views stay after.
  google: [
    { image: "/book/google/film-still.jpg", afterPair: 1 },
    { image: "/book/google/interface.jpg", afterPair: 1 },
    { image: "/book/google/instructions.jpg", afterPair: 2 },
  ],
};

/** Anchored plates that share ONE grid page instead of standing one to a
 * page (the book's plateGrid page, the same page the objects chapter
 * groups its smalls on). Keyed by chapter id (series:<id> or plain key);
 * each group lists its members' image URLs in page order. When the
 * anchored sequence reaches a group's first member and the following
 * anchored plates are exactly the rest of the group, in order, the whole
 * group is emitted as a single plateGrid page (see paginate's breaks
 * flow). Her directions (2026-11-11, alternative to PR #249): the four
 * images of her February 15, 2018 Rothko post — one grid page, standing
 * immediately after her diary page (her swap direction), its cells
 * printing no captions at all (see PLATE_GRID_NO_CAPTION below). */
const PLATE_GRID_GROUPS: Record<string, string[][]> = {
  artempath: [
    [
      "/book/artempath/mushroom-cloud.jpg",
      "/book/artempath/red-horizon.jpg",
      "/book/artempath/dark-red-painting.jpg",
      "/book/artempath/orange-blue-detail.jpg",
    ],
  ],
};

/** Grid-page cells that print NO caption at all — no work title, no
 * year. Hers for the Rothko-post grid page in Art.empath.io (direction,
 * 2026-11-11: 「这页图不需要标作品名和年份」). Book-presentation rule
 * only: the works keep their titles and years in the catalog data, and
 * every other grid page (the objects chapter's smalls) keeps its
 * captions. */
const PLATE_GRID_NO_CAPTION = new Set([
  "/book/artempath/mushroom-cloud.jpg",
  "/book/artempath/red-horizon.jpg",
  "/book/artempath/dark-red-painting.jpg",
  "/book/artempath/orange-blue-detail.jpg",
]);

/** Which Spirit sub-series have a painting in the book, and where its
 * image lives. Four of the eight background groups have no painting
 * (consumerism, blackmirror, covid, genai — their works are not among
 * this chapter's plates), so only these four anchor into the text flow. */
const SPIRIT_GROUP_PLATES: Record<string, string> = {
  climate: "/21spirit/02/main.jpg",
  attention: "/21spirit/04/main.jpg",
  alonetogether: "/21spirit/01/main.jpg",
  surveillance: "/21spirit/03/main.jpg",
};

// ── Pagination ────────────────────────────────────────────────────────────────
// Odd pages are rectos (right-hand), even pages versos. Chapter openers are two-page spreads,
// so they must start on a verso; a blank is inserted before them whenever needed.
/** Objects-chapter smalls (her grouping rule, 2026-11-07: only this
 *  chapter groups; every work still gets its own caption). A work is
 *  groupable when its largest stated dimension is at most 8 in (or
 *  200 mm), or when it is one of the Slightly Useful Objects series
 *  photographs — the plates that carry the series title itself rather
 *  than a work title: the series' small objects, documented in use.
 *  No stated size and a title of its own -> keeps its own page. */
const smallObject = (item: CatalogItem): boolean => {
  const d = `${item.dimensions ?? ""} ${item.medium ?? ""}`;
  const inNums = [...d.matchAll(/(\d+(?:\.\d+)?)\s*(?:"|″|inches|in\b)/gi)].map((m) => parseFloat(m[1]));
  if (inNums.length) return Math.max(...inNums) <= 8;
  const mmNums = [...d.matchAll(/(\d+(?:\.\d+)?)\s*mm/gi)].map((m) => parseFloat(m[1]));
  if (mmNums.length) return Math.max(...mmNums) <= 200;
  return false;
};

function paginate(chapters: Chapter[], prefaceChunkCount: number, paintingChunkCount: number, essayChunkCounts: Record<string, number>, lang: CapLang = "both", prefaceChunkLangs: ("en" | "zh")[] = [], essayChunkLangs: Record<string, ("en" | "zh")[]> = {}): InteriorPage[] {
  const specs: PageSpec[] = [];
  const nextIsVerso = () => (specs.length + 1) % 2 === 0;
  // Book language (her direction, 2026-11-19): in a single-language
  // view, essay and preface chunks of the other language are not
  // emitted; chunk indices stay in the bilingual numbering, so every
  // anchor, break and held-back count below keeps its meaning. The
  // bilingual view emits everything, exactly as before.
  const chunkVisible = (l?: "en" | "zh") => lang === "both" || l === undefined || l === lang;
  const pushEssay = (chapter: Chapter, chunk: number) => {
    if (chunkVisible(essayChunkLangs[chapter.key]?.[chunk])) specs.push({ kind: "essay", chapter, chunk });
  };
  const pushAphorism = (a: Aphorism) => {
    if (!nextIsVerso()) specs.push({ kind: "blank" });
    specs.push({ kind: "aphorism", half: "left", aphorism: a });
    specs.push({ kind: "aphorism", half: "right", aphorism: a });
  };
  // IMMEMORY's pandemic journal plates are the artist's informal
  // handnotes, not formal works (her direction, 2026-11-09): they no
  // longer take a page each. A contiguous run of them is packed into
  // dense grid fields that fill whole spreads — one continuous canvas
  // across both pages, up to 18 cells (6 x 3) per spread, each image
  // keeping only its small title + meta caption.
  const isJournalPlate = (chapter: Chapter, item: CatalogItem) =>
    chapter.key === "series:immemory" && item.image_url.includes("/book/immemory/journal-");
  const JOURNAL_PER_SPREAD = 18;
  const pushJournalRun = (chapter: Chapter, run: { item: CatalogItem; plate: number }[]) => {
    for (let i = 0; i < run.length; i += JOURNAL_PER_SPREAD) {
      const entries = run.slice(i, i + JOURNAL_PER_SPREAD);
      if (!nextIsVerso()) specs.push({ kind: "blank" });
      specs.push({ kind: "plateSpread", half: "left", chapter, entries });
      specs.push({ kind: "plateSpread", half: "right", chapter, entries });
    }
  };

  specs.push({ kind: "title" });
  // The clay-figure card stands right after the title page (her
  // direction, 2026-12-14): white ground, the Remains figurine over
  // her bilingual text, Chinese first. One added page would flip
  // every facing pair in the book, so a guard blank follows it and
  // all later spreads keep their facing; folios after it shift by
  // two. Front matter, like the title and colophon: no folio.
  specs.push({ kind: "clay-figure" });
  specs.push({ kind: "blank" });
  specs.push({ kind: "colophon" });
  // Her direction (2026-11-24): the Spirit chapter's slowness sentence
  // — in the black statement treatment since PR #405 — moves to the
  // front of the book and stands here, between the colophon and the
  // contents, as the book's opening statement. (This executes the
  // move-before-Contents order first given on 2026-11-10 and held
  // since; see the note at the Spirit chapter's slot below.) It lands
  // on a recto. The page prints no folio: the front-matter pages
  // around it (title, colophon, contents) print none either (see the
  // motto render).
  const spiritChapter = chapters.find((c) => c.key === "spirit");
  if (spiritChapter) {
    // The page carries its own chapter key, not the Spirit chapter's:
    // the contents and the chapter anchors find a chapter's first
    // page by key, and the Spirit chapter must still be found at its
    // opener, not here. The motto render recognises the page by its
    // keySuffix instead.
    specs.push({ kind: "motto", chapter: { ...spiritChapter, key: "front:spirit" }, text: SPIRIT_QUIET_TEXT, keySuffix: "front" });
  }
  // The contents is one designed spread (a map, not a list — see the
  // contents render in renderPage): always exactly two pages. The two
  // chunks must FACE each other (her direction, 2026-12-02: the
  // contents belongs on one spread), so they follow the motto
  // directly and open on a verso: folios 4–5. The guard blank that
  // used to stand between the motto and the contents — leaving the
  // contents' first chunk alone on a recto, facing the blank, and its
  // second chunk on the next verso, facing the preface — now stands
  // behind the contents instead, so the preface still opens on the
  // same recto as before and no later folio moves.
  const tocPages = 2;
  for (let i = 0; i < tocPages; i++) specs.push({ kind: "contents", chunk: i });
  // Works Timeline (her direction, 2026-12-02): a full-bleed
  // timeline of the 18 series, drawn in the contents map's visual
  // language, stands where the guard blanks stood behind the
  // contents. It began as a spread over folios 6–7 in the bilingual
  // and English views; after seeing the Chinese view's single-page
  // form she asked for that form in every view (2026-12-02), so the
  // timeline now takes folio 6 alone and folio 7 goes back to a
  // guard blank in the bilingual and English views — the preface
  // spread (8–9), About the Artist (10) and every later folio keep
  // their numbers and the totals are unchanged (343 / 299 / 279).
  // The Chinese view always had the single page (its preface
  // opens at 7).
  specs.push({ kind: "timeline", half: "single" });
  if (lang !== "zh") specs.push({ kind: "blank" });
  for (let i = 0; i < prefaceChunkCount; i++) if (chunkVisible(prefaceChunkLangs[i])) specs.push({ kind: "preface", chunk: i });
  // About the Artist stands at the front of the book, right after the preface
  // (her direction, 2026-10-18).
  specs.push({ kind: "about", chunk: 0 });
  specs.push({ kind: "about", chunk: 1 });
  // Decay (Self Portrait), 2017, stands on its own plate page
  // immediately after the About the Author pages (her direction,
  // 2026-12-08: the plate stands beside the bio). In the English
  // view it takes the slot of the parity guard blank that stood
  // there; in the bilingual and Chinese views the aphorism spread's
  // own parity guard steps in behind it, so every later spread
  // keeps its facing. The caption carries no dimensions line (her
  // direction, 2026-12-08); the Chinese title is hers, given the
  // same day.
  const decayAboutChapter: Chapter = {
    key: "front:about-plate",
    number: 0,
    title: "About the Author 关于作者",
    titleEn: "About the Author",
    titleZh: "关于作者",
    descriptionHtml: "",
    items: [],
    years: "",
  };
  const decayAboutPlate: CatalogItem = {
    title: "Decay (Self Portrait)",
    titleZh: "凋零（自画像）",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    year: "2017",
    dimensions: null,
    category: "frontmatter",
    image_url: "/book/sfmoma/decay.jpg",
  };
  specs.push({ kind: "plate", chapter: decayAboutChapter, item: decayAboutPlate, plate: 0 });

  // The shop's Stream (river) view stands at the front of the book
  // (her direction, 2026-12-09), the head to the Motifs plate's tail
  // at the back. It stands right after the Decay plate, so the
  // preface and About the Author keep their places and folios; the
  // chapter flow's own parity guards behind it absorb the extra
  // page. Same pattern as the Decay plate: synthetic chapter and
  // item on the shared plate path, unnumbered, no dimensions line.
  const shopRiverChapter: Chapter = {
    key: "front:shop-river",
    number: 0,
    title: "Chun Wang Studio Shop",
    titleEn: "Chun Wang Studio Shop",
    titleZh: "Chun Wang Studio Shop",
    descriptionHtml: "",
    items: [],
    years: "",
  };
  const shopRiverPlate: CatalogItem = {
    title: "Stream",
    titleZh: "河流",
    medium: "Chun Wang Studio Shop, index view",
    mediumZh: "Chun Wang Studio Shop，索引视图",
    year: "2026",
    dimensions: null,
    category: "frontmatter",
    image_url: "/book/shop/stream-river-20261209.jpg",
  };
  specs.push({ kind: "plate", chapter: shopRiverChapter, item: shopRiverPlate, plate: 0 });

  let firstChapter = true;
  for (let chapterIdx = 0; chapterIdx < chapters.length; chapterIdx++) {
    const chapter = chapters[chapterIdx];
    if (firstChapter) {
      pushAphorism(APHORISMS["what-remains"]);
      // Part 1 opens with the same rust-brown spread as every other
      // part (her direction, 2026-11-08 evening). The part has no head
      // chapter of its own — its introduction is the painting essay —
      // so a synthetic part head carries the spread; the painting
      // introduction follows it as the part's sentences.
      const part1Head: Chapter = {
        key: "part:afterimages",
        number: 1,
        title: "Afterimages 余像",
        titleEn: "Afterimages",
        titleZh: "余像",
        descriptionHtml: "",
        items: [],
        years: "",
        partHead: true,
      };
      if (!nextIsVerso()) specs.push({ kind: "blank" });
      specs.push({ kind: "opener", half: "left", chapter: part1Head });
      specs.push({ kind: "opener", half: "right", chapter: part1Head });
      // No standalone introduction page (her direction, 2026-11-08,
      // late): the bilingual introduction text moves onto the right
      // page of the Part 1 opener spread above (see the opener render),
      // and its old page plus the blank that faced it are both
      // cancelled — an even shift, so every later verso alignment and
      // the part page numbers in the contents simply move up two.
      // Collage as Method no longer stands here (her direction,
      // 2026-11-09): the 2018 collage plate and the method essay close
      // Part 1 instead — they are emitted at the part boundary below,
      // after the Spirit chapter, before the part's exhibition pages.
      firstChapter = false;
    }
    // The earlier printed painting book (Canva, "Chun Wang: Paintings
    // 2019–2026") is bound into the painting part as a facsimile (her
    // direction, 2026-11-06: add it in as it stands, duplicates kept).
    // Her review cuts the same day: the Canva cover (p.1), the egg page
    // (p.5) and the whole tail from the Remains divider to the back
    // cover (pp. 23–44) are removed; pp. 2–4 and 6–22 stand.
    // Later cut (her direction, 2026-11-11, executing the deletion she
    // first ordered on 2026-11-10 — see the held-orders note at the
    // Spirit motto push below): p. 2, the old book's motto page
    // carrying BOTH the machines sentence and the slowness sentence,
    // is removed too; pp. 3–4 and 6–22 stand.
    // Placement (her direction, 2026-11-08, replacing the same day's
    // earlier single-block placement after Still Things): the
    // facsimile no longer stands as its own block — its pages merge
    // into the two sections they belong to, so Residuals and Still
    // Things each read as one continuous run. The facsimile front
    // matter (pp. 2–4 and 6–10) opens the pair, ahead of the Residuals
    // opener; the facsimile Still Things chapter (pp. 17–22) closes
    // Still Things, emitted at the end of its chapter's run, below.
    // The facsimile pages pp. 11–16 stand as one cluster in page
    // order at the head of Still Things (her direction, 2026-11-09:
    // pp. 13–16 move behind pp. 11–12), emitted with the Still Things
    // chapter pages below. Placement update (her direction,
    // 2026-11-11): the section's title spread moves ahead of the
    // cluster — the spread opens the section and p. 11 stands
    // immediately behind it; the cluster is emitted right after the
    // opener push below.
    // Placement update (her direction, 2026-11-09, later): the
    // Residuals opener spread stands directly after the last Remains
    // plate, so the facsimile front matter (pp. 2–4 and 6–10) no
    // longer precedes it — the front pages are emitted right after
    // the opener spread, below, and open the section's run from
    // there.
    // Deletion (her direction, 2026-11-11): facsimile p. 10 — the
    // Residuals #1 painting reproduced full-page in the front run —
    // is deleted from the book, removed from CANVA_KEPT_PAGES below.
    // The painting itself still stands later in the chapter as the
    // Residuals #1 plate, facing its exhibition view.
    // Later change (her direction, 2026-11-11): p. 3 — the printed
    // book's "I. Residuals" chapter page — leaves the front-matter run.
    // The graphic moves onto the Residuals title spread as its main
    // visual (the Still Things treatment, applied to Residuals the same
    // night), the "I." is removed from the image itself, and the
    // standalone page is deleted; the front pages are now pp. 6–9.
    // Deletion (her direction, 2026-11-15): facsimile p. 18 — the
    // light-blue draped figure reproduced from the printed edition
    // with its white border — is deleted from the book. The painting
    // itself now stands in the chapter as the restored Still Things
    // #8 plate, full bleed; the facsimile duplicate goes. The Still
    // Things facsimile run is now p. 17 alone.
    // Deletion (her direction, 2026-11-16): facsimile pp. 6 and 7 —
    // the Breakfast Residuals No. 2 and Lunch Residuals No.3 pages —
    // leave the book as facsimiles. Both works now stand as catalog
    // plates in the Residuals run (the consecutive group behind
    // Residuals #5, see the plate sequence below), and her standing
    // rule against printing a work twice takes the facsimile pages
    // out. The front pages are now pp. 8–9, both behind the
    // teapot / #26 pair.
    // Deletion (her direction, 2026-11-20): facsimile p. 17 — the
    // draped figure seated on the red book among the coffee things
    // (dripper, SALT mug, cake stand, pan and stove) — leaves the
    // book, and the blank recto that faced it goes with it: the
    // whole spread is deleted. The Still Things facsimile run,
    // p. 17 alone since the p. 18 deletion, is now empty.
    // Deletion (her direction, 2026-11-23): facsimile p. 13 — the
    // two lidded jars she has since lettered "Meaningless Work
    // Box 1 / 2" — leaves the book as a facsimile page. The work
    // itself stands in the book exactly once, as the new
    // Meaningless Work spread immediately behind the Still Things
    // opener spread (see the emission below). A blank stands in
    // p. 13's slot in the head cluster, facing p. 12, so pp. 15–16
    // and every page behind the cluster keep their original sides.
    const CANVA_KEPT_PAGES = [8, 9, 12, 14, 15, 16, 21, 22];
    const CANVA_FRONT_PAGES = CANVA_KEPT_PAGES.filter((p) => p < 11);
    // Her direction (2026-11-11, later the same evening): the teapot /
    // Lunch Residuals No.1 pair moves four pages earlier still (「再提前4页」),
    // so it now stands between facsimile pp. 6 and 7 — the front pages
    // split around the pair: p. 6 ahead of it (emitted behind
    // the opener, below), pp. 7–9 behind it (emitted inside the plate
    // loop, immediately after #26).
    const CANVA_FRONT_HEAD_PAGES = CANVA_FRONT_PAGES.filter((p) => p <= 6);
    const CANVA_FRONT_TAIL_PAGES = CANVA_FRONT_PAGES.filter((p) => p > 6);
    // Update (her direction, 2026-11-16): p. 14 — the Still Things
    // #13 facsimile (the Ultraman figure and the Thai statue) — no
    // longer rides in this cluster. She named it a facing pair with
    // the Still Things #14 plate (the bust with the ice-cream cone):
    // p. 14 on the verso, the plate on the recto. It is emitted in
    // the plate loop, immediately ahead of that plate, under a
    // parity guard (see there); the cluster here is pp. 15, 16
    // (p. 13 deleted 2026-11-23 — see CANVA_KEPT_PAGES above).
    const CANVA_RESIDUALS_PAGES = CANVA_KEPT_PAGES.filter((p) => p >= 13 && p < 17 && p !== 14);
    const CANVA_STILLTHINGS_PAGES = CANVA_KEPT_PAGES.filter((p) => p >= 17 && p <= 20);
    // Facsimile placement updates (her direction, 2026-11-08, later the
    // same day): p. 11 — the printed book's "II. Still Things" chapter
    // page — stood as the Still Things section's only chapter page
    // (the section's own text page no longer prints a title head) until
    // 2026-11-11, when the section's title spread moved immediately
    // ahead of it; the cluster is emitted after the opener push below
    // for that reason. And pp. 21–22 (the three small still lifes and
    // the brown box) belong
    // to Notes from the Road instead of Still Things, the section she
    // assigns them to. They closed that chapter until 2026-11-10, when
    // she moved them up behind its opener spread — see the emission
    // right after the opener push below.
    const CANVA_ROAD_PAGES = [21, 22];
    // The Still Things facsimile cluster is NOT emitted here: her
    // direction (2026-11-11) puts the section's title spread at the
    // head of the section, immediately before p. 11, so the cluster is
    // emitted right after the opener push below. Within the cluster
    // the order is the settled one: p. 11 first; then p. 12 (her
    // review, 2026-11-08: the red-dog still life moves out of the
    // Residuals run to stand behind p. 11; facsimile pp. 19–20, the
    // green chair and the blue bag, are deleted from the book —
    // removed from CANVA_KEPT_PAGES above); then pp. 13–16 (her
    // direction, 2026-11-09: the facsimile Residuals chapter moves
    // behind pp. 11–12, so the six pages stand as one cluster).
    // Update (her direction, 2026-11-11, later): p. 11 — the "II. Still
    // Things" collage page — leaves the cluster and the book as a page:
    // its graphic moves onto the section's title spread as the spread's
    // main visual (see the opener render; the "II." numeral is painted
    // out of the image file itself, at her direction), the standalone
    // page is deleted, and the cluster behind the spread is pp. 12–16.
    // The image file stays in the repo — the spread uses it.
    const CANVA_STILLTHINGS_HEAD_PAGES = [12, ...CANVA_RESIDUALS_PAGES];
    const aphorismId = APHORISM_BEFORE_CHAPTER[chapter.key];
    if (aphorismId) pushAphorism(APHORISMS[aphorismId]);
    // One opening per chapter (her direction, 2026-10-18): the big-type
    // opener spread alone, no separate title page before it. Series-only
    // chapters open with the same spread; their essay count can be 0.
    // Her direction (2026-11-08): a spread that carries nothing but the
    // chapter's name duplicates the contents and the head of the
    // chapter's own text, so section openers print only where the
    // chapter's epigraph gives the spread content of its own. Section
    // chapters without an epigraph (Still Things, the Life section)
    // open directly with their first text or plate page.
    // Her direction (2026-11-08, evening — supersedes the same-day rule
    // for part heads): every part opens with the rust-brown opener
    // spread, the Inner Wilderness pattern, whether or not its head
    // carries an epigraph; the part's introduction or first work
    // follows the spread. Part heads without an epigraph (the
    // Unfinished Archive, which has no introduction text at all) print
    // the title alone.
    // Her direction, 2026-11-10: the Pre-iPhone Era full-bleed spread
    // leaves the shop chapter and stands immediately before the Part 5
    // opener spread, as the last spread of Part 4 (it was previously
    // pushed inside the shop chapter, after its opening text).
    if (chapter.key === "shop") {
      if (!nextIsVerso()) specs.push({ kind: "blank" });
      specs.push({ kind: "bleed", half: "left", chapter, item: PRE_IPHONE_ERA_PLATE });
      specs.push({ kind: "bleed", half: "right", chapter, item: PRE_IPHONE_ERA_PLATE });
    }
    // Her direction (2026-11-17): a facing spread stands immediately
    // in front of the Still Things title spread, closing the Residuals
    // run behind the Lunch Residuals No.3 plate — Still Things #8 (the
    // full-bleed plate; its caption stands on the picture at the
    // bottom right) on the verso, and the Breakfast Inventory plate
    // (watercolors/61; its caption stands under the frame at the
    // bottom right) on the recto. Both plates are lifted out of
    // their home runs (see the plate-sequence filters in the plate
    // loop), so each work prints exactly once, here. The pair
    // carries the Residuals chapter, so the contents still names
    // the title spread as the Still Things chapter's first page. A
    // blank steps in first if the run would land #8 on a recto, so
    // the two stay facing. The recto plate's caption names the work
    // 《早餐存量分析》 at her word for this page; the catalog record
    // keeps its full title (Residuals #27 / 《早餐存量分析 其二》)
    // and the shop is untouched — the override lives only on this
    // page's item.
    if (chapter.key === "stillthings") {
      const residualsChapter = chapters.find((c) => c.key === "residuals");
      const still8 = chapter.items.find(({ item }) => item.image_url.includes("/watercolors/14/main.jpg"));
      const inventory = residualsChapter?.items.find(({ item }) => item.image_url.includes("/watercolors/61/main.jpg"));
      if (residualsChapter && still8 && inventory) {
        if (!nextIsVerso()) specs.push({ kind: "blank" });
        specs.push({ kind: "plate", chapter: residualsChapter, item: still8.item, plate: still8.plate });
        specs.push({
          kind: "plate",
          chapter: residualsChapter,
          item: { ...inventory.item, title: "Breakfast Residuals No. 3", titleZh: "早餐残留 其三" },
          plate: inventory.plate,
        });
        // Her direction (2026-11-22): the fermented-tofu diptych
        // (RESIDUALS_TOFU_DIPTYCH in seriesPlates.ts — the reference
        // photograph and the watercolor side by side, as one
        // picture) closes the Residuals chapter as its last plate,
        // standing immediately in front of this chapter's title
        // spread, behind the closing spread above. It takes a
        // recto, like the road chapter's closing plate: a blank
        // steps in if it would land on a verso, and the title
        // spread's own verso guard then needs no blank of its own,
        // so the run behind it only ever gains the pair of pages.
        if (nextIsVerso()) specs.push({ kind: "blank" });
        specs.push({ kind: "plate", chapter: residualsChapter, item: RESIDUALS_TOFU_DIPTYCH, plate: 0 });
      }
    }
    if (CHAPTER_EPIGRAPH[chapter.key] || chapter.partHead || chapter.partIntro) {
      if (!nextIsVerso()) specs.push({ kind: "blank" });
      // Her direction (2026-11-10): the road chapter gains a title
      // spread — the standard black section opener, the bilingual
      // title only, no epigraph and no number — standing immediately
      // before its full-bleed painting spread, which until now opened
      // the chapter with no title page at all. The painting spread
      // itself follows unchanged.
      if (chapter.key === "road") {
        specs.push({ kind: "opener", half: "left", chapter, titleSpread: true });
        specs.push({ kind: "opener", half: "right", chapter, titleSpread: true });
      }
      specs.push({ kind: "opener", half: "left", chapter });
      specs.push({ kind: "opener", half: "right", chapter });
    }
    // Japanese Pottery — facsimile pp. 21–22 — stands immediately behind
    // the road chapter's opener spread (her direction, 2026-11-10:
    // 紧跟着巢鸭跨页): the two Japan sheets follow the Sugamo painting
    // spread, ahead of the chapter's text and plates. Until today they
    // closed the chapter (the old emission stood at the chapter end).
    if (chapter.key === "road") {
      for (const p of CANVA_ROAD_PAGES) specs.push({ kind: "canva", page: p });
    }
    // The Still Things facsimile cluster (pp. 11–16) stands immediately
    // behind the section's title spread (her direction, 2026-11-11:
    // the spread opens the section, and p. 11 — the "II. Still Things"
    // collage page — follows it directly). Until today the cluster was
    // emitted ahead of the spread, at the head of the section.
    // Update (her direction, 2026-11-11, later): p. 11 no longer stands
    // here as a page — its graphic stands on the title spread itself
    // (see CANVA_STILLTHINGS_HEAD_PAGES above), so the cluster emitted
    // behind the spread is pp. 12–16.
    // Her direction (2026-11-23): the Meaningless Work spread stands
    // immediately behind the Still Things opener spread, ahead of
    // the facsimile cluster — her watercolor of the two jars
    // lettered "Meaningless Work Box 1 / 2" on the verso, Walter
    // De Maria's 1960 score text on the recto, both on the pale
    // ground of her composed artwork (see the "meaningless" render
    // case and pageBackgrounds.ts). The opener spread ends on a
    // recto, so the spread lands verso–recto with no guard blank.
    if (chapter.key === "stillthings") {
      specs.push({ kind: "meaningless", half: "left", chapter });
      specs.push({ kind: "meaningless", half: "right", chapter });
    }
    if (chapter.key === "stillthings") {
      for (const p of CANVA_STILLTHINGS_HEAD_PAGES) {
        specs.push({ kind: "canva", page: p });
        // Her direction (2026-11-23): facsimile p. 13 is deleted
        // (see CANVA_KEPT_PAGES above). A blank stands in its slot,
        // facing p. 12, so the pages behind it (pp. 15–16 and the
        // whole run after the cluster) keep their original sides
        // despite the net +1 of the addition and the deletion.
        if (p === 12) specs.push({ kind: "blank" });
      }
    }
    // The cover-story text stands as ONE quiet page inside Negotiated
    // Intelligence, immediately after the chapter's opener spread and
    // before its essay (her direction, 2026-11-10 — it was an aphorism
    // spread before the chapter; she asked for a single page in the
    // quiet-page treatment instead). Texts verbatim from APHORISMS.
    if (chapter.key === "series:negotiated") {
      const cs = APHORISMS["cover-story"];
      if (cs.en && cs.zh) {
        specs.push({ kind: "motto", chapter, text: { en: cs.en, zh: cs.zh }, keySuffix: "cover-story" });
      }
      // Her preface page (2026-11-18): her own Chinese text under a
      // 前言 head, standing between the cover-story page and the
      // chapter's essay. The page this adds ahead of the chapter's
      // stills pair is absorbed there by the pair's parity guard (see
      // the unanchored plate loop below), so the pair stays facing.
      specs.push({ kind: "chapterPreface", chapter });
    }
    // The facsimile front matter follows the Residuals opener (her
    // direction, 2026-11-09): the opener spread stands directly after
    // the last Remains plate, and pp. 6–9 (p. 2 cut 2026-11-11;
    // p. 3 moved onto the opener spread itself and p. 10 deleted,
    // both 2026-11-11) open the section's run behind it. Since the
    // 2026-11-11 evening revision only the head page (p. 6) is
    // emitted here; pp. 7–9 stand behind the teapot/#26 pair and
    // are emitted inside the plate loop, below.
    if (chapter.key === "residuals") {
      for (const p of CANVA_FRONT_HEAD_PAGES) specs.push({ kind: "canva", page: p });
    }
    // The Spirit chapter's sentence no longer stands here (her
    // direction, 2026-11-24): the slowness page — in the black
    // statement treatment since PR #405 — moves to the front of the
    // book, before the contents (see the front-matter push above).
    // This settles the two 2026-11-10 orders once held against this
    // page: the move-before-Contents order is the one executed; the
    // page described as carrying both the machines sentence and this
    // text was the facsimile's p. 2, deleted separately the same week.
    // A blank stands in the motto's slot, so the chapter's remaining
    // pages — the bridge motto at its end included — keep their exact
    // places and sides.
    // Two further works of the series stand immediately behind the
    // chapter's opener spread, ahead of that blank and the essay (her
    // direction, 2026-12-02): Air Strike and Bubbles on Red, a pair:
    // the crisis itself, then the people inside it (see
    // SPIRIT_NEW_PLATES in seriesPlates.ts). The opener spread ends
    // on a recto, so the pair lands verso–recto facing with no guard
    // blank, and the blank and the essay behind them keep their
    // sides; the chapter's run only ever gains the pair of pages.
    if (chapter.key === "spirit") {
      for (const item of SPIRIT_NEW_PLATES) specs.push({ kind: "plate", chapter, item, plate: 0 });
      specs.push({ kind: "blank" });
    }
    const essayCount = essayChunkCounts[chapter.key] ?? (chapter.seriesOnly ? 0 : 1);
    // Illustrated chapters with plates anchored inside the essay flow (see
    // Chapter.plateBreaks): essay chunks and anchored plates are emitted in
    // one merged sequence; unanchored plates follow the essay, in order.
    const breaks = chapter.plateBreaks;
    if (breaks) {
      let emitted = 0;
      const anchored = chapter.items
        .filter(({ item }) => breaks[item.image_url] !== undefined)
        .sort((a, b) => {
          const d = (breaks[a.item.image_url] ?? 0) - (breaks[b.item.image_url] ?? 0);
          if (d !== 0) return d;
          const order = chapter.plateAnchorOrder ?? [];
          const ia = order.indexOf(a.item.image_url);
          const ib = order.indexOf(b.item.image_url);
          return (ia === -1 ? Number.MAX_SAFE_INTEGER : ia) - (ib === -1 ? Number.MAX_SAFE_INTEGER : ib);
        });
      const anchoredUrls = new Set(anchored.map(({ item }) => item.image_url));
      // Grid groups (see PLATE_GRID_GROUPS): a run of anchored plates
      // that exactly matches a declared group, in order, is emitted as
      // ONE plateGrid page instead of one page per plate.
      const gridGroups = PLATE_GRID_GROUPS[chapter.key.startsWith("series:") ? chapter.key.slice("series:".length) : chapter.key] ?? [];
      for (let ai = 0; ai < anchored.length; ai++) {
        const { item, plate } = anchored[ai];
        const target = Math.min(breaks[item.image_url] ?? 0, essayCount);
        while (emitted < target) {
          pushEssay(chapter, emitted);
          emitted++;
        }
        const group = gridGroups.find((g) => g[0] === item.image_url);
        const members = group ? anchored.slice(ai, ai + group.length) : undefined;
        if (
          group &&
          members &&
          members.length === group.length &&
          members.every((m, i) => m.item.image_url === group[i] && Math.min(breaks[m.item.image_url] ?? 0, essayCount) === target)
        ) {
          specs.push({ kind: "plateGrid", chapter, entries: members });
          ai += group.length - 1;
        } else {
          specs.push({ kind: "plate", chapter, item, plate });
        }
      }
      while (emitted < essayCount) {
        pushEssay(chapter, emitted);
        emitted++;
      }
      const unanchored = chapter.items.filter(({ item }) => !anchoredUrls.has(item.image_url));
      for (let ui = 0; ui < unanchored.length; ui++) {
        const { item, plate } = unanchored[ui];
        if (isJournalPlate(chapter, item)) {
          const run: { item: CatalogItem; plate: number }[] = [];
          while (ui < unanchored.length && isJournalPlate(chapter, unanchored[ui].item)) {
            run.push(unanchored[ui]);
            ui++;
          }
          ui--;
          pushJournalRun(chapter, run);
        } else {
          // The two In the Spirit of the 21st Century stills plates
          // close Negotiated Intelligence (layout settled by her
          // direction, 2026-11-18, in three steps the same evening:
          // the bilingual paragraph set in the quiet setting above
          // the first still; then both stills consolidated onto ONE
          // page; then the duplicate caption dropped — "去掉中间多余
          // 的作品说明，留一个就行"). They no longer stand as a
          // facing pair. The page immediately before them carries a
          // text of its own: the Chinese paragraph that stood above
          // the first still until that day, on the page the parity
          // guard used to leave blank (it now also carries, below the
          // lead text, the English half of the expanded "optimization"
          // paragraph). The first still's page then
          // becomes a standalone quiet page — the Chinese half of
          // that paragraph at its head in the essay setting, the
          // bilingual cover-story paragraph in the quiet setting,
          // and the Further Readings that stood
          // under the diptych set below it — and both stills stack on
          // the facing recto, the wide still above, the diptych
          // below, with a single caption under the diptych only.
          // The lead text page is emitted first; the parity guard
          // then steps in between it and the quiet page only if the
          // quiet page would still not open on a verso.
          const stillsCompanion =
            chapter.key === "series:negotiated" &&
            item.image_url === "/book/negotiated/spirit-21st-century-still.jpg"
              ? unanchored[ui + 1]
              : undefined;
          if (stillsCompanion && stillsCompanion.item.image_url === "/book/negotiated/spirit-21st-century-stills.jpg") {
            specs.push({ kind: "plateLeadText", chapter, html: NI_STILLS_LEAD_TEXT, enHtml: NI_STILLS_PARA_EN });
            if (!nextIsVerso()) specs.push({ kind: "blank" });
            specs.push({ kind: "stillsQuiet", chapter, topHtml: NI_STILLS_PARA_ZH, aboveHtml: item.plateTextAbove ?? "", belowHtml: stillsCompanion.item.plateTextBelow ?? "" });
            specs.push({ kind: "stillsStack", chapter, first: item, second: stillsCompanion.item });
            ui++;
          } else {
            if (
              chapter.key === "series:negotiated" &&
              item.image_url === "/book/negotiated/spirit-21st-century-still.jpg"
            ) {
              specs.push({ kind: "plateLeadText", chapter, html: NI_STILLS_LEAD_TEXT, enHtml: NI_STILLS_PARA_EN });
              if (!nextIsVerso()) specs.push({ kind: "blank" });
            }
            specs.push({ kind: "plate", chapter, item, plate });
          }
        }
      }
    } else {
      // Held-back trailing essay chunks (see Chapter.essayAfterPlate) are
      // emitted right after their marked plate; if that plate is absent they
      // close the plate sequence instead, so no text is ever dropped.
      const holdBack = chapter.essayAfterPlate;
      // The held-back segments, in plate-run order: the multi-passage
      // form (essayAfterPlates) when the chapter sets it, else the
      // single essayAfterPlate segment, else none.
      const holdSegs: { imageUrl: string; trailingChunks: number }[] =
        chapter.essayAfterPlates ??
        (holdBack ? [{ imageUrl: holdBack.imageUrl, trailingChunks: holdBack.trailingChunks }] : []);
      const heldTotal = holdSegs.reduce((n, s) => n + s.trailingChunks, 0);
      // Residuals (her direction, 2026-11-10; placement revised
      // 2026-11-11, twice): the section's review (the chapter essay)
      // no longer stands as pages of its own at all — it is set on
      // the Residuals #1 exhibition-view page, beside the exhibition
      // line (see the plate render case). So for this chapter the
      // essay lead count is zero and no essay specs are emitted in
      // the plate loop either; the teapot plate and Lunch Residuals No.1
      // open the plate run as a facing pair, the catalog plates
      // follow, and the #1 pair (painting, then its exhibition
      // view) closes the section.
      // Update (her direction, 2026-12-03): the chapter has an
      // introduction again — her new series statement stands in the
      // BOOK_SERIES residuals entry and paginates as essay pages at
      // the head of the chapter's run, like its sibling chapters.
      // The Maria Hill review is untouched by this: it stays on the
      // exhibition-view page in full, now read from
      // RESIDUALS_HILL_REVIEW. The plate run's parity guards (the
      // teapot pair, the #1 pair) absorb the added pages, so every
      // named facing pair keeps its sides.
      const leadCount = Math.max(0, essayCount - heldTotal);
      // A lead plate (see Chapter.leadPlate) opens the chapter ahead
      // of its leading essays: emitted here, right behind the
      // chapter's opener spread, it lands on the verso and the first
      // essay page faces it on the recto.
      if (chapter.leadPlate) specs.push({ kind: "plate", chapter, item: chapter.leadPlate, plate: 0 });
      for (let i = 0; i < leadCount; i++) pushEssay(chapter, i);
      // The Thailand watercolor full-bleed spread stands inside Notes
      // from the Road AFTER the chapter's essay pages and before its
      // plate run (her direction, 2026-11-10 — correcting the same-day
      // placement directly behind the opener spread: the essay comes
      // first, then the spread). It fills the long-open travel-spread
      // slot (board todo #70); the chapter's own plates stay one to a
      // page — the spread is a separate full-bleed piece, on the
      // Pre-iPhone Era pattern. The essay ends on a recto, so the
      // spread starts on a verso by construction; the blank guard
      // keeps that invariant if the chapter's head ever changes.
      if (chapter.key === "road") {
        if (!nextIsVerso()) specs.push({ kind: "blank" });
        specs.push({ kind: "bleed", half: "left", chapter, item: ROAD_THAILAND_SPREAD_PLATE });
        specs.push({ kind: "bleed", half: "right", chapter, item: ROAD_THAILAND_SPREAD_PLATE });
      }
      // The Pre-iPhone Era full-bleed spread no longer stands here:
      // it moved to just before this chapter's opener spread, as the
      // last spread of Part 4 (her direction, 2026-11-10; see the
      // bleed push ahead of the opener in this loop).
      // Held-back emission state: the index of the next segment to emit
      // and the essay-chunk cursor where that segment starts.
      let heldSegIdx = 0;
      let heldCursor = leadCount;
      // Set by the road chapter's New York / Hawaii pair guard in the
      // plate loop below: true when a blank had to step in ahead of
      // the New York plate to keep the pair facing, in which case a
      // compensating blank steps in behind Hawaii.
      let roadPairGuard = false;
      // That compensating blank itself, when one steps in (the
      // interleave in the plate loop keeps the reference). The
      // Lofoten / Beijing pair guard below may cancel the two pair
      // guards' blanks against each other — see the guard itself.
      let roadPairComp: PageSpec | null = null;
      // The road chapter's Lofoten / Beijing pair guard (in the
      // plate loop below) deliberately has no flag here: unlike the
      // New York pair, it is NOT paired with a compensating blank
      // behind Beijing — see the guard itself for why.
      const emitHeldBack = () => {
        const seg = holdSegs[heldSegIdx];
        if (!seg) return;
        for (let i = heldCursor; i < heldCursor + seg.trailingChunks; i++) pushEssay(chapter, i);
        heldCursor += seg.trailingChunks;
        heldSegIdx++;
      };
      // Emit the next held-back segment when the plate just emitted is
      // its marked plate.
      const emitHeldBackAfter = (imageUrl: string) => {
        if (holdSegs[heldSegIdx] && holdSegs[heldSegIdx].imageUrl === imageUrl) emitHeldBack();
      };
      if (chapter.key === "shop") {
        // Objects chapter only: small works share a page, up to four to
        // a grid, each with its own caption (her grouping rule,
        // 2026-11-07). Everything else keeps a page of its own, and
        // every other chapter stays one work per page.
        let group: { item: CatalogItem; plate: number }[] = [];
        const flushGroup = () => {
          if (group.length >= 2) specs.push({ kind: "plateGrid", chapter, entries: group });
          else if (group.length === 1) specs.push({ kind: "plate", chapter, item: group[0].item, plate: group[0].plate });
          group = [];
        };
        for (const { item, plate } of chapter.items) {
          if (item.title === chapter.titleEn || smallObject(item)) {
            group.push({ item, plate });
            if (group.length === 4) flushGroup();
          } else {
            flushGroup();
            specs.push({ kind: "plate", chapter, item, plate });
          }
          if (holdSegs[heldSegIdx] && item.image_url === holdSegs[heldSegIdx].imageUrl) {
            flushGroup();
            emitHeldBack();
          }
        }
        flushGroup();
      } else {
        // Residuals plate order (her directions, 2026-11-10, revised
        // 2026-11-11, latest revision last): the book-only teapot
        // plate and Lunch Residuals No.1 — a facing pair, teapot on the
        // verso, #26 on the recto, standing next to each other as
        // she asked — stand between facsimile pp. 6 and 7 (the front
        // pages split around the pair: pp. 3 and 6 ahead of it, pp.
        // 7–10 emitted immediately behind #26, inside this loop);
        // then the catalog plates run in their order; and the
        // Residuals #1 pair — the painting, then its exhibition
        // view, facing each other as one spread (the exhibition page
        // carries the review; the chapter's introduction pages stand
        // at the head of the run since 2026-12-03 — see the lead
        // count above) — closes the section. (Earlier revisions: #1 and
        // #26 together closed the section behind the review and the
        // teapot stood in the main run; then #1 stood immediately
        // before the review pages; then the teapot/#26 pair closed
        // the section behind the #1 pair; then she moved the pair to
        // the front of the section, behind all six front pages —
        // 「提到这章节前面位置」, 2026-11-11 — until the same evening
        // she moved it four pages earlier still, into the front
        // pages — 「再提前4页」.) Every other chapter keeps its item
        // order untouched.
        const plateSeq = chapter.key === "residuals"
          ? (() => {
              const byImage = (u: string) => chapter.items.find(({ item }) => item.image_url.includes(u));
              const first = byImage("/watercolors/01/main.jpg");
              const exhibition = chapter.items.find(({ item }) => item.image_url.includes("residuals-01-exhibition"));
              const last = byImage("/watercolors/54/main.jpg");
              // The Breakfast Inventory plate (watercolors/61) is
              // likewise lifted out of this run: it stands in the
              // facing spread immediately in front of the Still
              // Things title spread (see the stillthings head in
              // paginate below; her direction, 2026-11-17).
              const mid = chapter.items.filter(({ item }) => !item.image_url.includes("/watercolors/01/main.jpg") && !item.image_url.includes("/watercolors/54/main.jpg") && !item.image_url.includes("residuals-01-exhibition") && !item.image_url.includes("/watercolors/61/main.jpg"));
              // mid ends with the appended book-only teapot plate;
              // the teapot and #26 lead the run as a pair (standing
              // between the facsimile front pages, split around them),
              // then the catalog plates, and the #1 pair closes the
              // section.
              // Her direction (2026-11-16): five plates stand
              // consecutively behind Residuals #5 as one run — the
              // breakfast inventory piece, Oil, Vinegar, Soup, the
              // fermented tofu, Hot Pot Aftermath and the Lanzhou
              // Lamian, in that order — pulled out of the catalog
              // order by picture and sequenced explicitly here.
              // Her direction (2026-11-17): the first four of those
              // plates leave the book (their printInCatalog is now
              // false; the works stay in the catalog and the shop —
              // the real Oil, Vinegar, Soup and Hot Pot Aftermath
              // live on the facsimile pages). Only the Lanzhou
              // Lamian remains, holding the group's slot behind
              // Residuals #5, directly ahead of the #1 pair.
              // (Same day, later: the breakfast inventory plate —
              // the first of the four — returns to the book, not
              // here but in the facing spread in front of the Still
              // Things title spread; see the stillthings head in
              // paginate and the mid filter below.)
              const groupUrls = [
                "/watercolors/08/main.jpg",
              ];
              const group = groupUrls
                .map((u) => mid.find(({ item }) => item.image_url.includes(u)))
                .filter((p): p is (typeof mid)[number] => !!p);
              const restMid = mid.filter((p) => !group.includes(p));
              return [...restMid.slice(-1), ...(last ? [last] : []), ...restMid.slice(0, -1), ...group, ...(first ? [first] : []), ...(exhibition ? [exhibition] : [])];
            })()
          : chapter.key === "stillthings"
            // Still Things #8 is lifted out of this chapter's own
            // plate run: it stands in the facing spread immediately
            // in front of the chapter's title spread (see the
            // stillthings head in paginate below; her direction,
            // 2026-11-17), so the work prints exactly once.
            ? chapter.items.filter(({ item }) => !item.image_url.includes("/watercolors/14/main.jpg"))
            : chapter.items;
        for (let ii = 0; ii < plateSeq.length; ii++) {
          const { item, plate } = plateSeq[ii];
          if (chapter.key === "residuals" && item.image_url.includes("residuals-teapot-bw")) {
            // Her direction (2026-11-11): the teapot plate and
            // Lunch Residuals No.1 stand as one facing spread at the head
            // of the plate run, the teapot on the verso and #26 on
            // the recto. If the run would land the teapot on a
            // recto, a blank page steps in first (the same parity
            // guard the #1 pair uses below).
            if (!nextIsVerso()) specs.push({ kind: "blank" });
          }
          if (chapter.key === "stillthings" && item.image_url.includes("/watercolors/43/main.jpg")) {
            // Her direction (2026-11-16): the Still Things #13
            // facsimile page (canva p. 14 — the Ultraman figure
            // facing the golden Thai statue) and this plate, Still
            // Things #14 (the bust with the ice-cream cone on its
            // face), are a named facing pair: the facsimile page on
            // the verso, the plate on the recto. The facsimile page
            // therefore stands here, immediately ahead of the plate,
            // instead of in the chapter's head cluster; if the run
            // would land it on a recto, a blank page steps in first
            // (the same parity guard the named pairs use), so the
            // two stay facing under future pagination drift.
            if (!nextIsVerso()) specs.push({ kind: "blank" });
            specs.push({ kind: "canva", page: 14 });
          }
          if (chapter.key === "residuals" && item.image_url.includes("/watercolors/01/main.jpg") && !item.image_url.includes("residuals-01-exhibition")) {
            // Her direction (2026-11-11): the painting and its
            // exhibition view face each other as one spread, the
            // painting on the verso. If the run would land the
            // painting on a recto, a blank page steps in first (the
            // same parity guard the bleed spreads use).
            if (!nextIsVerso()) specs.push({ kind: "blank" });
          }
          if (chapter.key === "road" && item.image_url.includes("/watercolors/55/main.jpg")) {
            // Her standing rule (2026-11-11): a pair she has named
            // as facing pages stays facing — if the parity does not
            // fall that way on its own, blank pages step in rather
            // than leaving the pair back to back. The New York
            // plate (the pigeon) and the book-only Hawaii plate
            // behind it are such a pair: New York on the verso,
            // Hawaii on the recto, with New York's work info
            // standing on the Hawaii page under the "LEFT · 左图"
            // label (see the plate render case). If the run would
            // land New York on a recto, a blank page steps in first
            // (the same parity guard the bleed spreads use); a
            // matching blank then steps in behind Hawaii (in the
            // interleave below), so every page after the pair keeps
            // the side it had.
            roadPairGuard = !nextIsVerso();
            if (roadPairGuard) specs.push({ kind: "blank" });
          }
          if (chapter.key === "road" && item.image_url.includes("/watercolors/56/main.jpg")) {
            // Her direction (2026-11-14): the Lofoten plate and the
            // Beijing plate behind it are a named pair under the
            // same standing rule — Lofoten on the verso, Beijing on
            // the recto, facing each other as one spread at the end
            // of the chapter. If the run would land Lofoten on a
            // recto, a blank page steps in first (the same parity
            // guard as the New York / Hawaii pair above).
            //
            // Unlike the New York pair, NO compensating blank steps
            // in behind Beijing. Beijing is the chapter's last plate
            // and the Spirit chapter opener follows it; the opener
            // aligns itself to a verso, so with the guard blank alone
            // the opener lands on exactly the verso it stood on
            // before this guard existed, and every page after the
            // pair keeps its side with no compensation needed. A
            // compensating blank here would sit on that verso and
            // push the opener's own alignment blank in behind it —
            // the two blanks would face each other as a fully blank
            // spread in front of the Spirit chapter, which she
            // flagged and had removed the same day (2026-11-14).
            if (!nextIsVerso()) {
              // When both pair guards have fired, the New York
              // pair's compensating blank (standing immediately in
              // front, behind Hawaii) and this guard's blank would
              // face each other as a fully blank spread between
              // Hawaii and Lofoten — she flagged that spread too
              // and had it deleted (2026-11-14). The two blanks
              // cancel instead: with the compensating blank lifted
              // back out, Lofoten falls on the verso by itself
              // (Hawaii stands on a recto), so no guard blank is
              // needed either — and every page behind the pair
              // keeps the side it had, since the two blanks together
              // only ever moved folios, never sides. If the page in
              // front is anything else, the guard blank steps in
              // as usual and both pairs stay protected.
              if (roadPairComp && specs[specs.length - 1] === roadPairComp) {
                specs.pop();
                roadPairComp = null;
              }
              if (!nextIsVerso()) specs.push({ kind: "blank" });
            }
          }
          if (chapter.key === "remains" && item.image_url === "/remains/01/main.jpg") {
            // Her direction (2026-11-11): Remains No. 1 becomes a
            // full-bleed spread, on the same verso guard as the other
            // designed spreads. It is the one bleed spread that does
            // not cover: the picture prints whole (fit), flush with
            // the spread's left edge, because the cover crop slices
            // the title line baked into the picture — see the bleed
            // render case and .bk-bleed-flush in catalog-book.css.
            if (!nextIsVerso()) specs.push({ kind: "blank" });
            specs.push({ kind: "bleed", half: "left", chapter, item });
            specs.push({ kind: "bleed", half: "right", chapter, item });
          } else if (chapter.key === "road" && item.image_url.includes("/watercolors/47/")) {
            // Her directions (2026-11-10): road plates convert
            // from single plate pages into full-bleed spreads in
            // their current positions in the run, reusing the
            // Pre-iPhone Era bleed mechanism. Only #4 (the San
            // Cristóbal car painting; "做成跨页，删掉单页") is
            // left standing as a spread: its work info stands on
            // its spread in white at the bottom-right, with no
            // title (the chapter's no-titles rule) — see the
            // bleed render case. (Two other conversions stood
            // here. #2, the San Cristóbal breakfast, the spread
            // printed with no work info at all, until 2026-11-11,
            // when she deleted that spread from the book; the
            // painting stays at the what-remains spread. See the
            // road chapter assembly note. And #13, the capuchin
            // monkeys, Manuel Antonio, Costa Rica, was a trial
            // conversion the same day ("试试"); her direction
            // 2026-11-11 reversed it — "这张不要做跨页，要做成
            // 一个单页" + "黑色底" — so #13 stands as an ordinary
            // single plate page again, on the black ground
            // recorded in pageBackgrounds.ts.)
            if (!nextIsVerso()) specs.push({ kind: "blank" });
            specs.push({ kind: "bleed", half: "left", chapter, item });
            specs.push({ kind: "bleed", half: "right", chapter, item });
          } else if (isJournalPlate(chapter, item)) {
            const run: { item: CatalogItem; plate: number }[] = [];
            while (ii < plateSeq.length && isJournalPlate(chapter, plateSeq[ii].item)) {
              run.push(plateSeq[ii]);
              ii++;
            }
            ii--;
            pushJournalRun(chapter, run);
          } else {
            // Her direction (2026-12-02): the Remains No. 1 bleed
            // spread prints no caption on the picture; its caption
            // stands at the head of the next page — the No. 2 plate
            // page — in the book's ordinary caption setting. The
            // No. 2 spec therefore carries the No. 1 record as its
            // lead caption item (see the plate render).
            const leadCaptionItem =
              chapter.key === "remains" && item.image_url === "/remains/02/main.jpg"
                ? plateSeq.find((p) => p.item.image_url === "/remains/01/main.jpg")?.item
                : undefined;
            specs.push({ kind: "plate", chapter, item, plate, ...(leadCaptionItem ? { leadCaptionItem } : {}) });
          }
          if (chapter.key === "residuals" && item.image_url.includes("/watercolors/54/main.jpg")) {
            // Her direction (2026-11-11, later the same evening —
            // 「再提前4页」): facsimile pp. 7–10 stand immediately
            // behind the teapot/#26 pair, so the pair sits inside the
            // front matter, between pp. 6 and 7 (the head pages stand
            // behind the opener — see the emission above).
            for (const p of CANVA_FRONT_TAIL_PAGES) specs.push({ kind: "canva", page: p });
          }
          if (chapter.key === "road" && item.image_url.includes("/watercolors/55/main.jpg")) {
            // Her principle for this chapter (2026-11-10): plates from
            // the same country stand together, consecutively （相同国家
            // 的图放在一起，连着）. The book-only Hawaii plate
            // (ROAD_EXTRA_PLATES in seriesPlates.ts — not in the
            // watercolor catalog, so it never surfaces in the shop)
            // therefore stands immediately after #10 (New York City),
            // so the two United States plates are neighbours. Until
            // this direction it was appended at the chapter's end,
            // behind Norway and China, splitting the USA plates.
            for (const extra of ROAD_EXTRA_PLATES) specs.push({ kind: "plate", chapter, item: extra, plate: 0 });
            // The compensating blank for the pair guard above:
            // when a blank stepped in ahead of New York, one steps
            // in behind Hawaii too, so the plates after the pair
            // (Lofoten, Beijing, and everything behind them) keep
            // the sides they had. The pushed page is remembered in
            // roadPairComp: the Lofoten pair guard above may yet
            // cancel it against its own blank (see there).
            if (roadPairGuard) {
              const comp: PageSpec = { kind: "blank" };
              specs.push(comp);
              roadPairComp = comp;
            }
          }
          emitHeldBackAfter(item.image_url);
        }
      }
      // Any segment whose marked plate never stood in the run closes
      // the plate sequence instead, so no text is ever dropped.
      while (heldSegIdx < holdSegs.length) emitHeldBack();
    }
    // Facsimile chapters close their own sections (see the placement
    // note at the facsimile block above): the printed book's Still
    // Things chapter ends the Still Things run, so no page of the
    // section stands apart. (The facsimile Residuals chapter moved to
    // the head of Still Things with pp. 11–12 — see above.)
    if (chapter.key === "stillthings") {
      for (const p of CANVA_STILLTHINGS_PAGES) specs.push({ kind: "canva", page: p });
    }
    // (The road chapter's book-only Hawaii plate is no longer emitted
    // here at the chapter's end: it now stands inside the plate run,
    // immediately after Notes from the Road #10 — see the interleave in
    // the plate loop above; same-country plates stand together.)
    // The Spirit chapter's bridge sentence closes the chapter on its own
    // quiet page (her direction, 2026-11-09): taken out of the essay body
    // (see the spirit essay assembly below) and set alone after the
    // chapter's last plate, before the part's exhibition pages — the
    // same motto treatment as the chapter's opening quiet page (the
    // text is SPIRIT_BRIDGE_TEXT).
    if (chapter.key === "spirit") {
      specs.push({ kind: "motto", chapter, text: SPIRIT_BRIDGE_TEXT, keySuffix: "bridge" });
      // The chapter's research sources close it (draft page, 2026-12-01):
      // one line per background text, transcribed from the credit lines
      // in spiritBackgrounds.ts — see SPIRIT_SOURCES.
      specs.push({ kind: "spirit-sources", chapter });
    }
    // Exhibition & award credits close the part, not the section (her
    // direction, 2026-11-08): when the next chapter belongs to another
    // part — or the book's chapters run out — the part's consolidated
    // list is emitted here, grouped by section. Chapters outside the
    // five parts (the closing interview) keep their own closing page.
    const sectionPart = SECTION_PART[chapter.key];
    if (sectionPart) {
      const nextChapter = chapters[chapterIdx + 1];
      const nextPart = nextChapter ? SECTION_PART[nextChapter.key] : undefined;
      if (nextPart !== sectionPart) {
        // Collage as Method closes Part 1 (her direction, 2026-11-09):
        // the 2018 Untitled (Collage) plate and the method essay stand
        // together after the part's last chapter, before its credits.
        if (sectionPart === 1) {
          const collageChapter: Chapter = { key: "collage", number: 0, title: "Collage as Method 作为方法的拼贴", titleEn: "Collage as Method", titleZh: "作为方法的拼贴", descriptionHtml: "", items: [], years: "2018" };
          specs.push({ kind: "plate", chapter: collageChapter, item: REMAINS_ORIGIN_PLATES[0], plate: 0 });
          specs.push({ kind: "collage", chunk: 0 });
          // The Aristotle elaboration (approved by her, 2026-12-01)
          // stands on its own page inside the essay, after the method
          // text and before the research question.
          specs.push({ kind: "collage", chunk: 1 });
          // The method essay's research question stands on its own page
          // right after it (draft, 2026-12-01).
          specs.push({ kind: "collage", chunk: 2 });
        }
        const chunks = partExhibitionChunks(sectionPart);
        for (let i = 0; i < chunks.length; i++) specs.push({ kind: "part-exhibitions", part: sectionPart, chunk: i });
      }
    } else if (EXHIBITIONS[chapter.key]?.length) {
      specs.push({ kind: "exhibitions", chapter });
    }
  }

  // The reverse index closes the book's text: after the last chapter,
  // before the closing page (her direction, 2026-11-05). It runs to more
  // than one page — air first, density never (her word the same day) —
  // with the breaks falling between groups, never inside one.
  for (let chunk = 0; chunk < REVERSE_INDEX_CHUNKS.length; chunk++) {
    specs.push({ kind: "reverse-index", chunk });
  }

  // The shop's motif index closes the book (her direction,
  // 2026-12-09): after the reverse index, before the closing spread,
  // the motifs stand as an index of their own, each with a small
  // picture. (A full-page screenshot of the Motifs view stood here
  // first the same day; she replaced it with the index form.) The
  // closing spread's parity guard below keeps that pair facing.
  for (let chunk = 0; chunk < MOTIF_INDEX_CHUNKS.length; chunk++) {
    specs.push({ kind: "motif-index", chunk });
  }

  // The closing spread (draft, 2026-12-01): after the reverse index,
  // before the back cover — the research question and its three
  // dialogues on the verso, the references on the recto. A blank guard
  // keeps the pair on one spread when the index ends on a recto.
  if ((specs.length + 1) % 2 !== 0) specs.push({ kind: "blank" });
  specs.push({ kind: "closing", half: "left" });
  specs.push({ kind: "closing", half: "right" });

  // The book ends at its last content page: the closing imprint page and the
  // trailing signature padding are both deleted (her direction, 2026-11-09),
  // so the total is no longer padded to a multiple of 4.

  return specs.map((spec, i) => ({ spec, number: i + 1 }));
}

// ── Shared pieces ─────────────────────────────────────────────────────────────
function Crosshair() {
  return (
    <svg width="11" height="11" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1" />
      <line x1="8" y1="0.5" x2="8" y2="3.5" stroke="currentColor" strokeWidth="1" />
      <line x1="8" y1="12.5" x2="8" y2="15.5" stroke="currentColor" strokeWidth="1" />
      <line x1="0.5" y1="8" x2="3.5" y2="8" stroke="currentColor" strokeWidth="1" />
      <line x1="12.5" y1="8" x2="15.5" y2="8" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

/** <img> that falls back to `fallback` (e.g. a work's main.jpg) and then hides itself if both fail. */
function BookImage({ src, fallback, alt = "", className, style }: { src: string; fallback?: string; alt?: string; className?: string; style?: CSSProperties }) {
  const [current, setCurrent] = useState(src);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setCurrent(src);
    setFailed(false);
  }, [src]);
  if (failed || !current) return null;
  return (
    <img
      src={current}
      alt={alt}
      className={className}
      style={style}
      loading="eager"
      decoding="sync"
      onError={() => (fallback && current !== fallback ? setCurrent(fallback) : setFailed(true))}
    />
  );
}

/** One staged picture edit (edit mode): a size change and/or a swapped-in
 * replacement for a picture already in the book, keyed by the picture's
 * own src — stable across pagination shifts, unlike page numbers. It
 * applies everywhere that src is rendered as a framed picture (plates,
 * object grids, facsimile pages), travels in the exported book-edits.json
 * as imageEdits, and persists in this browser like the background-image
 * drafts. */
export interface ImgEdit {
  scale?: number;
  /** Offset of the picture from its default centred position, in
   * percent of its frame (x: of the frame's width, y: of its height). */
  dx?: number;
  dy?: number;
  /** The picture fills its whole page edge to edge (object-fit cover). */
  full?: boolean;
  /** Full-bleed crop position (object-position, percent 0–100): which
   * part of the picture shows inside the page when it is cropped.
   * Adjusted by dragging the picture while it is full bleed. */
  pos?: { x: number; y: number };
  src?: string;
}

/** Live geometry of one rendered picture, registered by EdBookImage so
 * the panel can resize around the picture's centre: the default
 * contain-fitted rect as fractions of its frame. */
const imgGeom = new Map<string, { fx: number; fy: number }>();

/** A framed book picture with the picture-edit tool applied (her
 * direction, 2026-11-08; interaction reworked the same day after her
 * trial: the first version resized around the picture's centre from a
 * handle parked at the frame's corner, so the picture seemed to move
 * while it resized — "跟 Canva 似的" is the bar). Direct manipulation,
 * Canva-style: the selection hugs the picture's own visible rect (the
 * contain-fitted area), dragging a corner resizes with the OPPOSITE
 * corner pinned, dragging the picture itself moves it, and the panel
 * adds a one-click full bleed (the picture covers its whole page).
 * Geometry lives in the edit as scale + offset from the default
 * centred rect, in percent of the frame; outside edit mode the staged
 * edit simply renders, so toggling edit mode off previews the result. */
function EdBookImage({ ctx, src, fallback, alt = "", className, style }: { ctx: BookContext; src: string; fallback?: string; alt?: string; className?: string; style?: CSSProperties }) {
  const edit = ctx.imgEditFor(src);
  const displaySrc = edit?.src ?? src;
  const scale = edit?.scale && edit.scale > 0 ? edit.scale : 1;
  const dx = edit?.dx ?? 0;
  const dy = edit?.dy ?? 0;
  const full = !!edit?.full;
  const selected = ctx.editMode && ctx.imgSel === src;
  const wrapRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef<HTMLSpanElement>(null);
  const dragRef = useRef<{
    pointerId: number;
    mode: "move" | "nw" | "ne" | "sw" | "se";
    start: { x: number; y: number };
    fr: { width: number; height: number };
    base: { scale: number; dx: number; dy: number };
    baseRect: { x: number; y: number; w: number; h: number };
    fullAtStart: boolean;
    startPos: { x: number; y: number };
    pagePx: { w: number; h: number } | null;
  } | null>(null);
  const [aspect, setAspect] = useState(0);
  const [frameAspect, setFrameAspect] = useState(0);
  const [pageRel, setPageRel] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [pageEl, setPageEl] = useState<Element | null>(null);

  // The picture's natural aspect, via a probe on the same URL.
  useEffect(() => {
    let live = true;
    const probe = new Image();
    probe.onload = () => {
      if (live && probe.naturalHeight > 0) setAspect(probe.naturalWidth / probe.naturalHeight);
    };
    probe.src = displaySrc;
    return () => {
      live = false;
    };
  }, [displaySrc]);

  // Frame aspect + the page's rect relative to the frame (for full
  // bleed). Measured through the always-mounted anchor span after
  // every render: the overlay itself only exists in edit mode, and a
  // mount-only measurement through it left the geometry dead when edit
  // mode was switched on after the page had mounted — the picture
  // looked selected but never responded to drags (her report,
  // 2026-11-08). A ResizeObserver on the frame covers zoom/resize
  // changes that do not re-render.
  useEffect(() => {
    const frame = anchorRef.current?.parentElement;
    if (!frame) return;
    const measured = { fa: 0, rel: null as null | { x: number; y: number; w: number; h: number }, el: null as Element | null };
    const measure = () => {
      const fr = frame.getBoundingClientRect();
      if (fr.width > 0 && fr.height > 0) {
        const fa = fr.width / fr.height;
        if (Math.abs(fa - measured.fa) > 0.0005) {
          measured.fa = fa;
          setFrameAspect(fa);
        }
        const page = frame.closest('[id^="bk-page-"]');
        if (page) {
          if (measured.el !== page) {
            measured.el = page;
            setPageEl(page);
          }
          const pr = page.getBoundingClientRect();
          const rel = { x: ((pr.left - fr.left) / fr.width) * 100, y: ((pr.top - fr.top) / fr.height) * 100, w: (pr.width / fr.width) * 100, h: (pr.height / fr.height) * 100 };
          const prev = measured.rel;
          if (!prev || Math.abs(prev.x - rel.x) > 0.01 || Math.abs(prev.y - rel.y) > 0.01 || Math.abs(prev.w - rel.w) > 0.01 || Math.abs(prev.h - rel.h) > 0.01) {
            measured.rel = rel;
            setPageRel(rel);
          }
          // Caption hug (her direction, 2026-11-15): on a standard
          // plate page the picture is centred in a page-height
          // frame and the caption stands after the frame, so a
          // picture shorter than its frame left the caption pinned
          // to the page bottom across a wide empty gap. Publish
          // the empty strip under the picture — the part of the
          // frame below the picture's own rect, edits included —
          // as --cap-lift on the page element; .bk-caption spends
          // it as a translateY and stands the standard margin
          // under the picture. Full-bleed pictures (their caption
          // rides on the picture) and non-plate frames publish
          // nothing; a picture that fills its frame publishes ~0
          // and its page stands exactly as before.
          let liftPx = 0;
          if (frame.classList.contains("bk-plate-frame") && !full && aspect > 0) {
            const fyM = aspect > fa ? fa / aspect : 1;
            const rectYM = (1 - fyM) * 50 + dy + ((fyM * (1 - scale)) / 2) * 100;
            const rectHM = fyM * scale * 100;
            const gapFrac = 1 - (rectYM + rectHM) / 100;
            if (gapFrac > 0.001) liftPx = gapFrac * frame.offsetHeight;
          }
          const pageEl2 = page as HTMLElement;
          if (liftPx > 0) pageEl2.style.setProperty("--cap-lift", `${liftPx.toFixed(1)}px`);
          else pageEl2.style.removeProperty("--cap-lift");
        }
      }
    };
    measure();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    ro?.observe(frame);
    return () => {
      ro?.disconnect();
      if (measured.el) (measured.el as HTMLElement).style.removeProperty("--cap-lift");
    };
  });

  // Default contain-fitted rect as fractions of the frame.
  const ready = aspect > 0 && frameAspect > 0;
  const fx = ready ? (aspect > frameAspect ? 1 : aspect / frameAspect) : 1;
  const fy = ready ? (aspect > frameAspect ? frameAspect / aspect : 1) : 1;
  if (ready) imgGeom.set(src, { fx, fy });
  // The picture's current rect, in percent of the frame.
  const rect = full && pageRel
    ? pageRel
    : {
        x: (1 - fx) * 50 + dx + ((fx * (1 - scale)) / 2) * 100,
        y: (1 - fy) * 50 + dy + ((fy * (1 - scale)) / 2) * 100,
        w: fx * scale * 100,
        h: fy * scale * 100,
      };
  const imgStyle: CSSProperties = ready
    ? {
        left: `${rect.x}%`,
        top: `${rect.y}%`,
        width: `${rect.w}%`,
        height: `${rect.h}%`,
        objectFit: full ? "cover" : "contain",
        ...(full ? { objectPosition: `${edit?.pos?.x ?? 50}% ${edit?.pos?.y ?? 50}%` } : {}),
      }
    : {};
  const showFullPortal = full && ready && !!pageEl;
  const merged: CSSProperties = showFullPortal ? { ...style, ...imgStyle, visibility: "hidden" } : { ...style, ...imgStyle };

  type Pt = { x: number; y: number };
  /** Canva-standard direct manipulation (v3, 2026-11-08): one press
   * both selects and starts the drag, the pressed element captures
   * the pointer so mouse, touch and pen all track the same way, and
   * touch scrolling is disabled on the tool so a phone drag moves the
   * picture instead of the page. */
  const onDragStart = (e: React.PointerEvent, mode: "move" | "nw" | "ne" | "sw" | "se") => {
    e.preventDefault();
    e.stopPropagation();
    ctx.selectImg(src);
    const frame = anchorRef.current?.parentElement;
    const fr = frame?.getBoundingClientRect();
    if (!fr || fr.width === 0) return;
    try {
      (e.currentTarget as Element).setPointerCapture(e.pointerId);
    } catch {
      /* capture is a progressive enhancement; window tracking below still applies */
    }
    const startRect = { ...rect };
    // Leaving full bleed by dragging: continue from the page rect as
    // plain geometry (its size becomes the new scale baseline).
    const exitFull = full
      ? (() => {
          const s = Math.max(0.1, startRect.w / (fx * 100));
          return {
            scale: s,
            dx: startRect.x - (1 - fx) * 50 - ((fx * (1 - s)) / 2) * 100,
            dy: startRect.y - (1 - fy) * 50 - ((fy * (1 - s)) / 2) * 100,
          };
        })()
      : null;
    const base = exitFull ?? { scale, dx, dy };
    const baseRect = exitFull
      ? { x: startRect.x, y: startRect.y, w: fx * base.scale * 100, h: fy * base.scale * 100 }
      : startRect;
    const prNow = pageEl?.getBoundingClientRect();
    dragRef.current = { pointerId: e.pointerId, mode, start: { x: e.clientX, y: e.clientY }, fr: { width: fr.width, height: fr.height }, base, baseRect, fullAtStart: full, startPos: { x: edit?.pos?.x ?? 50, y: edit?.pos?.y ?? 50 }, pagePx: prNow && prNow.width > 0 ? { w: prNow.width, h: prNow.height } : null };
  };
  const onDragMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d || e.pointerId !== d.pointerId) return;
    e.preventDefault();
    let ddx = ((e.clientX - d.start.x) / d.fr.width) * 100;
    let ddy = ((e.clientY - d.start.y) / d.fr.height) * 100;
    const cur = ctx.imgEditFor(src) ?? {};
    if (d.mode === "move" && d.fullAtStart && (d.pagePx || pageRel)) {
      // Full bleed: dragging slides the crop window over the picture
      // (Canva's fill-position drag) instead of moving the frame.
      const pageWpx = d.pagePx ? d.pagePx.w : (pageRel!.w / 100) * d.fr.width;
      const pageHpx = d.pagePx ? d.pagePx.h : (pageRel!.h / 100) * d.fr.height;
      if (pageWpx > 0 && pageHpx > 0 && aspect > 0) {
        const pageAspect = pageWpx / pageHpx;
        const overX = aspect > pageAspect ? pageHpx * aspect - pageWpx : 0;
        const overY = aspect < pageAspect ? pageWpx / aspect - pageHpx : 0;
        const px = e.clientX - d.start.x;
        const py = e.clientY - d.start.y;
        const nx = overX > 0 ? Math.min(100, Math.max(0, d.startPos.x - (px / overX) * 100)) : d.startPos.x;
        const ny = overY > 0 ? Math.min(100, Math.max(0, d.startPos.y - (py / overY) * 100)) : d.startPos.y;
        ctx.setImgEdit(src, { ...cur, full: true, pos: { x: Math.round(nx * 10) / 10, y: Math.round(ny * 10) / 10 } });
      }
      return;
    }
    // The picture lives on ONE page of a spread: it may bleed to its
    // page's edges but never onto the neighbouring page — past the
    // page edge its handles physically cannot exist (the neighbour
    // page owns those pixels), so movement and growth stop at the
    // page bounds, exactly like a print trim (v5, 2026-11-08).
    if (d.mode === "move") {
      if (pageRel) {
        ddx = Math.min(Math.max(ddx, pageRel.x - d.baseRect.x), pageRel.x + pageRel.w - (d.baseRect.x + d.baseRect.w));
        ddy = Math.min(Math.max(ddy, pageRel.y - d.baseRect.y), pageRel.y + pageRel.h - (d.baseRect.y + d.baseRect.h));
      }
      ctx.setImgEdit(src, { ...cur, full: false, scale: d.base.scale, dx: d.base.dx + ddx, dy: d.base.dy + ddy });
      return;
    }
    // Corner drag: the opposite corner of the rect stays pinned.
    const mode = d.mode;
    const anchor: Pt =
      mode === "se"
        ? { x: d.baseRect.x, y: d.baseRect.y }
        : mode === "nw"
          ? { x: d.baseRect.x + d.baseRect.w, y: d.baseRect.y + d.baseRect.h }
          : mode === "ne"
            ? { x: d.baseRect.x, y: d.baseRect.y + d.baseRect.h }
            : { x: d.baseRect.x + d.baseRect.w, y: d.baseRect.y };
    const corner0: Pt =
      mode === "se"
        ? { x: d.baseRect.x + d.baseRect.w, y: d.baseRect.y + d.baseRect.h }
        : mode === "nw"
          ? { x: d.baseRect.x, y: d.baseRect.y }
          : mode === "ne"
            ? { x: d.baseRect.x + d.baseRect.w, y: d.baseRect.y }
            : { x: d.baseRect.x, y: d.baseRect.y + d.baseRect.h };
    const now: Pt = { x: corner0.x + ddx, y: corner0.y + ddy };
    const d0 = Math.hypot(corner0.x - anchor.x, corner0.y - anchor.y) || 1;
    const d1 = Math.hypot(now.x - anchor.x, now.y - anchor.y);
    let s = Math.min(4, Math.max(0.1, d.base.scale * (d1 / d0)));
    if (pageRel) {
      // Growth stops when the dragged corner reaches the page edge:
      // cap the scale by the room left from the pinned corner to the
      // page bounds, on whichever axis runs out first.
      const availW = mode === "se" || mode === "ne" ? pageRel.x + pageRel.w - anchor.x : anchor.x - pageRel.x;
      const availH = mode === "se" || mode === "sw" ? pageRel.y + pageRel.h - anchor.y : anchor.y - pageRel.y;
      s = Math.min(s, availW / (fx * 100), availH / (fy * 100));
    }
    const w = fx * s * 100;
    const h = fy * s * 100;
    const nx = mode === "se" || mode === "ne" ? anchor.x : anchor.x - w;
    const ny = mode === "se" || mode === "sw" ? anchor.y : anchor.y - h;
    ctx.setImgEdit(src, {
      ...cur,
      full: false,
      scale: Math.round(s * 1000) / 1000,
      dx: nx - (1 - fx) * 50 - ((fx * (1 - s)) / 2) * 100,
      dy: ny - (1 - fy) * 50 - ((fy * (1 - s)) / 2) * 100,
    });
  };
  const onDragEnd = (e: React.PointerEvent) => {
    if (dragRef.current && e.pointerId === dragRef.current.pointerId) dragRef.current = null;
  };
  const dragHandlers = { onPointerMove: onDragMove, onPointerUp: onDragEnd, onPointerCancel: onDragEnd };

  const corners = [
    { k: "nw", cls: "bk-imgedit-h-nw", cursor: "nwse-resize" },
    { k: "ne", cls: "bk-imgedit-h-ne", cursor: "nesw-resize" },
    { k: "sw", cls: "bk-imgedit-h-sw", cursor: "nesw-resize" },
    { k: "se", cls: "bk-imgedit-h-se", cursor: "nwse-resize" },
  ] as const;

  return (
    <>
      <span ref={anchorRef} className="bk-imgedit-anchor" aria-hidden="true" />
      <BookImage src={displaySrc} fallback={edit?.src ? undefined : fallback} alt={alt} className={className} style={merged} />
      {showFullPortal &&
        pageEl &&
        createPortal(
          <img
            src={displaySrc}
            alt={alt}
            draggable={false}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: `${edit?.pos?.x ?? 50}% ${edit?.pos?.y ?? 50}%`,
              pointerEvents: ctx.editMode ? "auto" : "none",
              touchAction: "none",
            }}
            onPointerDown={ctx.editMode ? (e) => onDragStart(e, "move") : undefined}
            {...(ctx.editMode ? dragHandlers : {})}
          />,
          pageEl,
        )}
      {ctx.editMode &&
        (() => {
          // The selection layer renders into the PAGE, not the frame:
          // pages clip at their edges (overflow hidden), and a frame-
          // level layer lost its corner handles whenever the picture
          // was dragged partly past the frame (her Canva-standard
          // retest, 2026-11-08). Page-relative geometry keeps every
          // handle on the page and grabbable.
          const inPage = !!(pageEl && pageRel && ready);
          const oStyle: CSSProperties | undefined = !ready
            ? undefined
            : inPage && pageRel
              ? {
                  left: `${((rect.x - pageRel.x) / pageRel.w) * 100}%`,
                  top: `${((rect.y - pageRel.y) / pageRel.h) * 100}%`,
                  width: `${(rect.w / pageRel.w) * 100}%`,
                  height: `${(rect.h / pageRel.h) * 100}%`,
                  right: "auto",
                  bottom: "auto",
                }
              : { left: `${rect.x}%`, top: `${rect.y}%`, width: `${rect.w}%`, height: `${rect.h}%`, right: "auto", bottom: "auto" };
          const node = (
            <div
              ref={wrapRef}
              className={`bk-imgedit-overlay ${selected ? "bk-imgedit-on" : ""}`}
              style={oStyle}
              onClick={(e) => {
                e.stopPropagation();
                ctx.selectImg(src);
              }}
              onPointerDown={(e) => onDragStart(e, "move")}
              {...dragHandlers}
            >
              {selected &&
                corners.map((cn) => (
                  <div
                    key={cn.k}
                    className={`bk-imgedit-handle ${cn.cls}`}
                    style={{ cursor: cn.cursor }}
                    onPointerDown={(e) => onDragStart(e, cn.k)}
                    {...dragHandlers}
                    title="拖动改大小 Drag to resize"
                  />
                ))}
            </div>
          );
          return inPage && pageEl ? createPortal(node, pageEl) : node;
        })()}
    </>
  );
}

/** Inline ground for an eyedropper-picked hex background (see PageBgValue):
 * the colour itself as the paper, plus the text variables of whichever
 * preset (white / black) its luminance sits closer to, so type stays
 * legible on any picked colour. Named kinds keep the .bk-bg-* classes. */
function hexBgStyle(hex: string): CSSProperties {
  const rgb = hexToRgb(hex);
  const lum = rgb ? (0.2126 * rgb.r + 0.7152 * rgb.g + 0.0722 * rgb.b) / 255 : 1;
  const dark = lum < 0.5;
  return {
    background: hex,
    "--paper": hex,
    "--text": dark ? "#f0e9da" : "#111111",
    "--muted": dark ? "#a79c86" : "#767066",
    "--rule": dark ? "#3a352a" : "#ddd8ce",
  } as CSSProperties;
}

function Page({ side, tone = "paper", className = "", id, bg, ctl, style, children }: { side: Side; tone?: "paper" | "ink" | "accent"; className?: string; id?: string; bg?: PageBgValue; ctl?: ReactNode; style?: CSSProperties; children?: ReactNode }) {
  const hex = isHexPageBg(bg) ? bg : undefined;
  return (
    <section id={id} style={hex ? { ...hexBgStyle(hex), ...style } : style} className={`bk-page bk-${side} bk-tone-${tone} ${bg && !hex ? `bk-bg-${bg}` : ""} ${className}`}>
      {ctl}
      {children}
    </section>
  );
}

/** Stable identity for a page, used by per-page background overrides (src/lib/pageBackgrounds.ts). */
function pageKeyOf(spec: PageSpec): string | null {
  switch (spec.kind) {
    case "blank":
      return null;
    case "preface":
      return `preface:${spec.chunk}`;
    case "painting-intro":
      return `painting:${spec.chunk}`;
    case "essay":
      return `essay:${spec.chapter.key}:${spec.chunk}`;
    case "chapterPreface":
      return `chapterPreface:${spec.chapter.key}`;
    case "plateLeadText":
      return `plateLeadText:${spec.chapter.key}`;
    case "stillsQuiet":
      return `stillsQuiet:${spec.chapter.key}`;
    case "stillsStack":
      return `stillsStack:${spec.chapter.key}`;
    case "exhibitions":
      return `exhibitions:${spec.chapter.key}`;
    case "part-exhibitions":
      return `part-exhibitions:${spec.part}:${spec.chunk}`;
    case "opener":
      // A chapter's separate title spread (the road chapter's, added
      // 2026-11-10) keys apart from the chapter's own opening spread,
      // so the painting spread's background images and per-page
      // grounds stay attached to the painting spread alone.
      return spec.titleSpread
        ? `opener:${spec.chapter.key}:title:${spec.half}`
        : `opener:${spec.chapter.key}:${spec.half}`;
    case "aphorism":
      return `aphorism:${spec.aphorism.id}:${spec.half}`;
    case "motto":
      return `motto:${spec.chapter.key}${spec.keySuffix ? `:${spec.keySuffix}` : ""}`;
    case "plate":
      // Stable by work, not by sequence number (her exports, 2026-11-08:
      // backgrounds keyed to plate numbers silently retargeted other
      // works whenever the chapter order changed — Remains moving first
      // in Part 1 would have repainted six other pages). The image path
      // is unique per work and survives any reorder.
      return `plate:${spec.item.image_url}`;
    case "plateSpread":
      return `plateSpread:${spec.chapter.key}:${spec.entries[0]?.item.image_url ?? ""}:${spec.half}`;
    case "bleed":
      return `bleed:${spec.chapter.key}:${spec.half}`;
    case "meaningless":
      return `meaningless:${spec.half}`;
    case "about":
      return `about:${spec.chunk}`;
    case "collage":
      return `collage:${spec.chunk}`;
    case "spirit-sources":
      return `spirit-sources:${spec.chapter.key}`;
    case "motif-index":
      return `motif-index:${spec.chunk}`;
    case "closing":
      return `closing:${spec.half}`;
    case "reverse-index":
      return `reverse-index:${spec.chunk}`;
    case "canva":
      return `canva:${spec.page}`;
    case "timeline":
      return `timeline:${spec.half}`;
    default:
      return spec.kind;
  }
}

const BG_OPTIONS: [PageBgKind | "global", string][] = [
  ["global", "全局"],
  ["white", "白"],
  ["cream", "米"],
  ["black", "黑"],
  ["pink", "粉"],
];

function PageBgCtl({ current, onPick, onEyedrop }: { current?: PageBgValue; onPick: (kind: PageBgValue | "global") => void; onEyedrop: () => void }) {
  const hex = isHexPageBg(current) ? current : undefined;
  return (
    <div className="bk-pagebg-ctl" data-noprint>
      {BG_OPTIONS.map(([kind, label]) => (
        <button
          key={kind}
          type="button"
          className={`bk-pagebg-btn ${(current ?? "global") === kind ? "bk-pagebg-on" : ""}`}
          onClick={() => onPick(kind)}
        >
          {label}
        </button>
      ))}
      {hex && <span className="bk-pagebg-swatch" style={{ background: hex }} title={hex} />}
      <button type="button" className="bk-pagebg-btn" onClick={onEyedrop}>
        取色
      </button>
    </div>
  );
}

/** Which spread the background-image panel edits: the two page keys of the
 * open spread (either may be null — blank pages carry no key of their own). */
export interface BgImagePanelInfo {
  leftKey: string | null;
  rightKey: string | null;
  leftNumber: number;
  rightNumber: number | null;
}

function PageBgImgCtl({ marked, onOpen }: { marked: boolean; onOpen: () => void }) {
  return (
    <div className="bk-pagebgimg-ctl" data-noprint>
      <button type="button" className={`bk-pagebg-btn ${marked ? "bk-pagebg-on" : ""}`} onClick={onOpen}>
        背景图 Bg img
      </button>
    </div>
  );
}

type BgImgScope = "spread" | "left" | "right";

/** Background-image picker (edit mode): pick a picture from the book itself,
 * paste a URL, or upload a local file (downscaled, stored as a data URL),
 * then choose where it goes — the whole spread, the left page or the right
 * page — and Apply. Clear removes the chosen scope's image again, back to
 * the page's paper ground. Staged like every other editor change: it only
 * persists via Save edits / Make PR in the toolbar. */
/** Picture-edit panel (edit mode): opens when a framed picture is
 * clicked. The size can also be set by dragging the picture's corner
 * handle directly; this panel mirrors it with a slider, swaps the
 * picture for a file from the computer, and resets both. Changes apply
 * immediately and auto-save to this browser's draft. */
function ImgEditPanel({
  src,
  title,
  edit,
  sent,
  onScale,
  onFull,
  onReplace,
  onReset,
  onClose,
  lang,
}: {
  src: string;
  title: string;
  edit: ImgEdit | undefined;
  sent?: boolean;
  onScale: (scale: number) => void;
  onFull: (on: boolean) => void;
  onReplace: (dataUrl: string) => void;
  onReset: () => void;
  onClose: () => void;
  lang: "en" | "zh";
}) {
  const zh = lang === "zh";
  const scale = edit?.scale && edit.scale > 0 ? edit.scale : 1;
  const onFile = (f: File | undefined) => {
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      // Keep the original unless it is very large; past ~2400px a
      // downscale keeps the export file manageable at print size.
      const img = new Image();
      img.onload = () => {
        if (Math.max(img.width, img.height) <= 2400 && f.size <= 10 * 1024 * 1024) {
          onReplace(dataUrl);
          return;
        }
        const k = 2400 / Math.max(img.width, img.height);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * k);
        canvas.height = Math.round(img.height * k);
        canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
        onReplace(canvas.toDataURL("image/jpeg", 0.9));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(f);
  };
  return (
    <div data-noprint className="bk-editor-panel bk-imgedit-panel">
      <div className="bk-editor-head">
        <span className="sans-label">{zh ? "图片" : "Picture"} {title || src}{sent && edit ? <span className="bk-sent-chip">已发送 Sent</span> : null}</span>
        <span className="bk-editor-hint">{edit?.full ? (zh ? "满版中：拖动图片调整取景位置；拖角退出满版改大小" : "Full bleed: drag the picture to reposition the crop; drag a corner to leave full bleed and resize") : zh ? "拖图片四个角改大小（对角不动）、拖图片本身移动；改动自动存到本机草稿" : "Drag a corner to resize (opposite corner stays), drag the picture to move — changes save to this browser automatically"}</span>
      </div>
      <div className="bk-imgedit-row">
        <span>{zh ? "大小" : "Size"}</span>
        <input type="range" min={20} max={300} step={1} value={Math.round(scale * 100)} onChange={(e) => onScale(Number(e.target.value) / 100)} />
        <span className="bk-imgedit-pct">
          <input type="number" min={20} max={300} step={1} value={Math.round(scale * 100)} onChange={(e) => { const v = Number(e.target.value); if (Number.isFinite(v) && v >= 20 && v <= 300) onScale(v / 100); }} />%
        </span>
        {edit?.src && <span className="bk-imgedit-swapped">{zh ? "已换成本地图片" : "Swapped image"}</span>}
      </div>
      <div className="bk-editor-actions">
        <button type="button" className={edit?.full ? "bk-pagebg-btn bk-pagebg-on" : "bk-pagebg-btn"} onClick={() => onFull(!edit?.full)}>
          {zh ? (edit?.full ? "取消满版" : "满版（铺满整页）") : edit?.full ? "Un-full-bleed" : "Full bleed"}
        </button>
        <label className="bk-pagebg-btn bk-bgimg-upload">
          {zh ? "从电脑换一张图片" : "Replace from computer"}
          <input type="file" accept="image/*" hidden onChange={(e) => onFile(e.target.files?.[0])} />
        </label>
        <button type="button" disabled={!edit} onClick={onReset}>
          {zh ? "恢复原图和大小" : "Reset picture"}
        </button>
        <button type="button" onClick={onClose}>
          {zh ? "完成" : "Done"}
        </button>
      </div>
    </div>
  );
}

function BgImagePanel({
  info,
  images,
  current,
  onApply,
  onClear,
  onClose,
  lang,
}: {
  info: BgImagePanelInfo;
  images: { src: string; title: string }[];
  current: { spread?: PageBgImage; left?: PageBgImage; right?: PageBgImage };
  onApply: (scope: BgImgScope, src: string) => void;
  onClear: (scope: BgImgScope) => void;
  onClose: () => void;
  lang: "en" | "zh";
}) {
  const zh = lang === "zh";
  const [scope, setScope] = useState<BgImgScope>("spread");
  // The preselected image is DERIVED from the live `current` of the chosen
  // scope until the editor explicitly picks another one. (A useState copy
  // of `current` went stale: after Clear it still highlighted — and would
  // re-Apply — the image that had just been removed, so the panel and the
  // page disagreed about whether a background existed.)
  const [picked, setPicked] = useState<string | null>(null);
  const [url, setUrl] = useState("");
  const currentForScope = scope === "spread" ? current.spread : scope === "left" ? current.left : current.right;
  const src = picked ?? currentForScope?.src ?? "";
  const onFile = (f: File | undefined) => {
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, 1600 / Math.max(img.width, img.height));
        if (scale >= 1) {
          setPicked(dataUrl);
          return;
        }
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
        setPicked(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(f);
  };
  const scopeBtn = (k: BgImgScope, label: string, disabled: boolean) => (
    <button key={k} type="button" disabled={disabled} className={`bk-pagebg-btn ${scope === k ? "bk-pagebg-on" : ""}`} onClick={() => setScope(k)}>
      {label}
    </button>
  );
  return (
    <div data-noprint className="bk-editor-panel bk-bgimg-panel">
      <div className="bk-editor-head">
        <span className="sans-label">
          {zh ? "背景图" : "Background image"} p.{info.leftNumber}
          {info.rightNumber ? `–${info.rightNumber}` : ""}
        </span>
        <span className="bk-editor-hint">
          {zh ? "选图、选范围、点「应用」；背景图改动会自动存到本机草稿" : "Pick an image, choose a scope, Apply — background changes save to this browser automatically"}
        </span>
      </div>
      <div className="bk-bgimg-scopes">
        {scopeBtn("spread", zh ? "整个跨页" : "Whole spread", false)}
        {scopeBtn("left", zh ? `左半页 p.${info.leftNumber}` : `Left page p.${info.leftNumber}`, !info.leftKey)}
        {scopeBtn("right", info.rightNumber ? (zh ? `右半页 p.${info.rightNumber}` : `Right page p.${info.rightNumber}`) : zh ? "右半页" : "Right page", !info.rightKey)}
        <span className="bk-bgimg-current">{currentForScope ? (zh ? "这个范围已设背景图" : "This scope has a background") : zh ? "这个范围暂无背景图" : "No background on this scope"}</span>
      </div>
      <div className="bk-bgimg-grid">
        {images.map((im) => (
          <button key={im.src} type="button" title={im.title} className={`bk-bgimg-thumb ${src === im.src ? "bk-bgimg-thumb-on" : ""}`} onClick={() => setPicked(im.src)}>
            <img src={im.src} alt={im.title} loading="lazy" />
          </button>
        ))}
      </div>
      <div className="bk-bgimg-custom">
        <input type="text" placeholder={zh ? "或粘贴图片链接…" : "Or paste an image URL…"} value={url} onChange={(e) => setUrl(e.target.value)} />
        <button type="button" className="bk-pagebg-btn" onClick={() => url.trim() && setPicked(url.trim())}>
          {zh ? "用这个链接" : "Use URL"}
        </button>
        <label className="bk-pagebg-btn bk-bgimg-upload">
          {zh ? "上传本地图片" : "Upload image"}
          <input type="file" accept="image/*" hidden onChange={(e) => onFile(e.target.files?.[0])} />
        </label>
        {src && <img className="bk-bgimg-preview" src={src} alt="" />}
      </div>
      <div className="bk-editor-actions">
        <button type="button" disabled={!src} onClick={() => onApply(scope, src)}>
          {zh ? "应用" : "Apply"}
        </button>
        <button
          type="button"
          disabled={!currentForScope}
          onClick={() => {
            setPicked(null);
            onClear(scope);
          }}
        >
          {zh ? "清除这个范围的背景" : "Clear this scope"}
        </button>
        <button type="button" onClick={onClose}>
          {zh ? "关闭" : "Close"}
        </button>
      </div>
    </div>
  );
}

/** Which spread the eyedropper acts on, and which side's 取色 button opened
 * it — that side is the panel's preselected apply scope. */
export interface EyedropInfo extends BgImagePanelInfo {
  fromSide: "left" | "right";
}

interface EyeDropperResult {
  sRGBHex: string;
}
interface EyeDropperInstance {
  open: () => Promise<EyeDropperResult>;
}
type EyeDropperCtor = new () => EyeDropperInstance;

/** The native EyeDropper (Chrome / Edge): a magnifier that picks any pixel
 * in the window. Undefined in other browsers — the page component's
 * startEyedrop falls back to in-page canvas sampling there. */
function nativeEyeDropper(): EyeDropperCtor | undefined {
  return (window as unknown as { EyeDropper?: EyeDropperCtor }).EyeDropper;
}

type SampleResult = { hex: string } | { blocked: true } | null;

/** One offscreen canvas per <img>, drawn once at natural size and reused
 * across hover moves, so fallback sampling stays cheap. A cross-origin
 * image taints its canvas: the draw succeeds but the pixel read throws,
 * and sampleImagePixel reports that as "blocked" instead of guessing. */
const sampleCanvasCache = new WeakMap<HTMLImageElement, HTMLCanvasElement | null>();

function sampleImagePixel(img: HTMLImageElement, clientX: number, clientY: number): string | "blocked" | null {
  let canvas = sampleCanvasCache.get(img);
  if (canvas === undefined) {
    canvas = null;
    try {
      const c = document.createElement("canvas");
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const g = c.getContext("2d", { willReadFrequently: true });
      if (g) {
        g.drawImage(img, 0, 0);
        canvas = c;
      }
    } catch {
      canvas = null;
    }
    sampleCanvasCache.set(img, canvas);
  }
  if (!canvas) return null;
  const rect = img.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return null;
  // The viewer scales pages with CSS zoom; the rendered rect already
  // carries that scale, so the rect → natural-size ratio cancels it out.
  const px = Math.floor(((clientX - rect.left) / rect.width) * img.naturalWidth);
  const py = Math.floor(((clientY - rect.top) / rect.height) * img.naturalHeight);
  if (px < 0 || py < 0 || px >= img.naturalWidth || py >= img.naturalHeight) return null;
  try {
    const g = canvas.getContext("2d", { willReadFrequently: true });
    if (!g) return null;
    const d = g.getImageData(px, py, 1, 1).data;
    return d[3] === 0 ? null : rgbToHex(d[0], d[1], d[2]);
  } catch {
    return "blocked";
  }
}

/** A computed "rgb(a)" background → hex, or null when fully transparent. */
function cssColorToHex(css: string): string | null {
  const m = /rgba?\(([^)]+)\)/.exec(css);
  if (!m) return null;
  const parts = m[1].split(",").map((s) => parseFloat(s));
  if (parts.length < 3) return null;
  const alpha = parts.length > 3 ? parts[3] : 1;
  if (!alpha) return null;
  return rgbToHex(parts[0], parts[1], parts[2]);
}

/** The colour under a viewport point, for the fallback eyedropper: walk the
 * paint stack top-down — an image pixel where the point is over a picture
 * (canvas sampling), otherwise the first non-transparent computed
 * background, which on bare paper is the page's ground colour. */
function sampleColorAtPoint(clientX: number, clientY: number): SampleResult {
  for (const el of document.elementsFromPoint(clientX, clientY)) {
    if (el instanceof HTMLImageElement && el.naturalWidth > 0) {
      const r = sampleImagePixel(el, clientX, clientY);
      if (r === "blocked") return { blocked: true };
      if (r) return { hex: r };
      continue;
    }
    const hex = cssColorToHex(window.getComputedStyle(el).backgroundColor);
    if (hex) return { hex };
  }
  return null;
}

/** Eyedropper result (edit mode): the sampled colour as a swatch + hex, and
 * where it goes — the page whose 取色 button was pressed (preselected), the
 * other page, or the whole spread (both page keys written together). Apply
 * goes through setPageBg exactly like a preset pick, so the export carries
 * the hex in pageBg; like every editor change it only persists via Save
 * edits / Make PR in the toolbar. */
function EyedropPanel({
  info,
  color,
  onApply,
  onPickAgain,
  onClose,
  lang,
}: {
  info: EyedropInfo;
  color: string;
  onApply: (scope: BgImgScope, hex: string) => void;
  onPickAgain: () => void;
  onClose: () => void;
  lang: "en" | "zh";
}) {
  const zh = lang === "zh";
  const [scope, setScope] = useState<BgImgScope>(info.fromSide);
  const scopeBtn = (k: BgImgScope, label: string, disabled: boolean) => (
    <button key={k} type="button" disabled={disabled} className={`bk-pagebg-btn ${scope === k ? "bk-pagebg-on" : ""}`} onClick={() => setScope(k)}>
      {label}
    </button>
  );
  return (
    <div data-noprint className="bk-editor-panel bk-eyedrop-panel">
      <div className="bk-editor-head">
        <span className="sans-label">
          {zh ? "取色" : "Eyedropper"} p.{info.leftNumber}
          {info.rightNumber ? `–${info.rightNumber}` : ""}
        </span>
        <span className="bk-editor-hint">{zh ? "选范围、点「应用」设为背景色，再点工具栏「保存内容修改」存好" : "Choose a scope, Apply as the background — then Save edits in the toolbar"}</span>
      </div>
      <div className="bk-eyedrop-row">
        <span className="bk-eyedrop-swatch" style={{ background: color }} />
        <input className="bk-eyedrop-hex" readOnly value={color} aria-label="hex" onFocus={(e) => e.target.select()} />
      </div>
      <div className="bk-bgimg-scopes">
        {scopeBtn("spread", zh ? "整个跨页" : "Whole spread", false)}
        {scopeBtn("left", zh ? `左半页 p.${info.leftNumber}` : `Left page p.${info.leftNumber}`, !info.leftKey)}
        {scopeBtn("right", info.rightNumber ? (zh ? `右半页 p.${info.rightNumber}` : `Right page p.${info.rightNumber}`) : zh ? "右半页" : "Right page", !info.rightKey)}
      </div>
      <div className="bk-editor-actions">
        <button type="button" onClick={() => onApply(scope, color)}>
          {zh ? "应用" : "Apply"}
        </button>
        <button type="button" onClick={onPickAgain}>
          {zh ? "重新取色" : "Pick again"}
        </button>
        <button type="button" onClick={onClose}>
          {zh ? "关闭" : "Close"}
        </button>
      </div>
    </div>
  );
}


function Folio({ number, tag, lang = "both", tagEn, tagZh }: { number: number; tag?: string; lang?: CapLang; tagEn?: string; tagZh?: string }) {
  // Running footer, split by page at her correction (2026-11-18): a
  // verso carries the book title only — the bilingual title "Remains
  // 遗迹", as the cover prints it — and a recto the chapter name only,
  // the half of the old tag after its " | ". Never both on one page
  // (左页只写书名，右页只写章节名). PR #356 first split the tag across
  // every page; she corrected it the same evening. Side follows the
  // folio number, the same parity that sides the page itself. The
  // folio number keeps its outer corner; the CSS keeps the one text
  // clear of it. Both texts keep their wording. In a single-language
  // view the tag follows the view (her bug report, 2026-11-19): the
  // verso prints the book title in that language alone, and the
  // recto takes the chapter name's own-language stretch whole, the
  // way the reverse index's pointers do; a chapter name carrying no
  // Chinese (Paintings 2019–2026, ART.EMPATH.IO) stands in every
  // view. The bilingual tag is never touched.
  const cut = tag ? tag.indexOf(" | ") : -1;
  const head = tag ? (cut >= 0 ? tag.slice(0, cut) : tag) : undefined;
  const tail = tag && cut >= 0 ? tag.slice(cut + 3) : undefined;
  const verso = number % 2 === 0;
  const enStretch = (s: string) => {
    const i = s.search(/[\u4e00-\u9fff]/);
    return i < 0 ? s : s.slice(0, i).replace(/[\s·]+$/, "");
  };
  const zhStretch = (s: string) => s.match(/[\u4e00-\u9fff][\s\S]*$/)?.[0] ?? s;
  const versoText = head && (lang === "en" ? enStretch(head) : lang === "zh" ? "遗迹" : `${head} 遗迹`);
  // A call site that knows its chapter name's two recorded halves
  // passes them (tagEn/tagZh) and the single-language views print
  // the record exactly — a Chinese name may itself open with Latin
  // or digits (IMMEMORY：对抗遗忘的档案, 21世纪精神), which a stretch
  // cut at the first Chinese character would clip. The stretch
  // split above is the fallback for a name with no recorded halves.
  const rectoText = tail && (lang === "en" ? tagEn ?? enStretch(tail) : lang === "zh" ? tagZh ?? zhStretch(tail) : tail);
  return (
    <>
      {verso
        ? versoText && <div className="bk-folio-tag bk-folio-tag-l">{versoText}</div>
        : rectoText && <div className="bk-folio-tag bk-folio-tag-r">{rectoText}</div>}
      <div className="bk-folio">
        {pad2(number)} <Crosshair />
      </div>
    </>
  );
}

/**
 * The layered collage from the /catalogs tiles: a back image (top right) sits behind the
 * title block, a front image (top left) rests on top of it, both feathered out at the bottom.
 */
function Collage({ front, back, title, titleSize, above, below }: { front?: CatalogItem; back?: CatalogItem; title: ReactNode; titleSize: string; above?: ReactNode; below?: ReactNode }) {
  return (
    <div className="bk-collage">
      {back && (
        <div className="bk-collage-back">
          <BookImage src={back.image_url} fallback={back.fallback_image_url} alt={back.title} />
        </div>
      )}
      <div className="bk-collage-titleblock">
        {above}
        <h2 className="bk-collage-title shop-title gloria-title" style={{ fontSize: titleSize }}>
          {title}
        </h2>
        {below}
      </div>
      {front && (
        <div className="bk-collage-front">
          <BookImage src={front.image_url} fallback={front.fallback_image_url} alt={front.title} />
        </div>
      )}
    </div>
  );
}

// ── Covers ────────────────────────────────────────────────────────────────────
export interface BookContext {
  t: Translations;
  lang: "en" | "zh";
  capLang: CapLang;
  chapters: Chapter[];
  years: string;
  coverFront?: CatalogItem;
  coverBack?: CatalogItem;
  prefaceChunks: { paras: ParaItem[] }[];
  prefaceChunkLangs: ("en" | "zh")[];
  essayChunks: Record<string, EssayChunk[]>;
  essayChunkLangs: Record<string, ("en" | "zh")[]>;
  editMode: boolean;
  fieldTexts: Record<string, string>;
  openEditor: (edit: string, label: string, current: string) => void;
  pageBgFor: (key: string | null) => PageBgValue | undefined;
  setPageBg: (key: string, kind: PageBgValue | "global") => void;
  bgImgFor: (key: string | null) => PageBgImage | undefined;
  setBgImg: (key: string, value: PageBgImage | null) => void;
  openBgImagePanel: (info: BgImagePanelInfo) => void;
  imgEditFor: (src: string) => ImgEdit | undefined;
  setImgEdit: (src: string, edit: ImgEdit | null) => void;
  imgSel: string | null;
  selectImg: (src: string | null) => void;
  startEyedrop: (info: EyedropInfo) => void;
  paintingChunks: { paras: ParaItem[] }[];
}

export function FrontCoverFace({ ctx }: { ctx: BookContext }) {
  // Final cover (her direction, 2026-10-18): a full rust-brown field, the David
  // still life from the Still Things section whole at the centre, and cream serif lettering walking the four edges, Chun across the
  // top, Wang down the right side, Remains up the left side. The Chinese title
  // 遗迹 stands at the lower right (removed 2026-10-18 at her call, restored
  // 2026-11-05 when she settled 遗迹 as the book's Chinese name and directed
  // it back onto the cover).
  const still = ctx.chapters.find((c) => c.key === "stillthings");
  // The cover piece is pinned by image, not by title: the plain title
  // "Still Things" is shared by more than one plate in the section. It
  // was originally settled with the Still Things #14 plate
  // (watercolors/43); on 2026-10-24 she asked to try the portrait
  // plate that joined the section in 2026 (watercolors/48) as the
  // cover centre instead. The 48 file is a different, tighter
  // photograph of the same painting and did not match the #14 plate
  // image, so on 2026-11-18 she directed the cover back to the work's
  // own plate image (watercolors/43). The piece is found in the
  // watercolor catalog rather than in the chapter.
  const catalogArt = getCombinedCatalogSections("", "en")
    .find((s) => s.key === "watercolor")
    ?.items.find((item) => item.image_url.includes("/watercolors/43/"));
  const art = catalogArt ?? still?.items[0]?.item ?? ctx.coverFront;
  return (
    <div className="bk-face bk-face-front bk-face-rust">
      <span className="bk-cover-word bk-cover-top">Chun</span>
      <span className="bk-cover-word bk-cover-right">Wang</span>
      <span className="bk-cover-word bk-cover-left">Remains</span>
      <span className="bk-cover-word bk-cover-zh">遗迹</span>
      {art && (
        <div className="bk-cover-art">
          <BookImage src={art.image_url} fallback={art.fallback_image_url} alt="Still Things" />
        </div>
      )}
    </div>
  );
}


export function BackCoverFace() {
  // Back cover, after the Nauman-style reference she chose (2026-10-18): text
  // high on the page, a large quiet field below, and a blank white barcode
  // box at lower right (the ISBN is still to come). The studio imprint line
  // that sat at lower left is deleted (her direction, 2026-11-09).
  // Layout mock (2026-11-10, local only, awaiting her approval): two columns,
  // English left / Chinese right, the English following the Chinese structure
  // （英文按照中文来） — blurb first (image sentences, then materials/theme),
  // then the author bio under a small heading in each language. The blurb no
  // longer carries the identity sentence; that role moved to the bio block.
  // Bio = the canonical text confirmed 2026-12-07 (the same words as
  // artistBio.ts, links stripped), with the birth year the book's bios
  // carry. The two blurb paragraphs above it are the back cover's own.
  return (
    <div className="bk-face bk-face-back">
      <div className="bk-back-body bk-back-cols">
        <div className="bk-back-col">
          <p className="bk-back-blurb">
            Ancient figurines clock back in for video meetings. After the show, the red velvet seats sit empty in the dark, waiting for the next one. Search histories, pandemic testimony, and fleeting performances are gathered before they can disappear.
          </p>
          <p className="bk-back-blurb">
            The materials change from series to series. The habit underneath them does not. The theme of this book is what remains, and its method is the archive, assembled slowly, in print, the older technology of staying.
          </p>
          <div className="bk-back-bio">
            <h3 className="bk-back-bio-head">About the Author</h3>
            <p className="bk-back-blurb">
              Chun Wang (b. 1991) is a multidisciplinary artist, technologist, and curator based in New York City, working across painting, photography, art objects, archives, and web-based projects. Her practice focuses on the entanglement of technology, power structures, and lived experience, exploring how individuals perceive, record, and negotiate systemic forces. Through Chun Wang Studio SHOP, she also turns her art into slightly useful objects for everyday life.
            </p>
            <p className="bk-back-blurb">
              She is the curator and developer of Negotiated Intelligence: Unearthing Power Dynamics in Human-AI Co-Creation, an official pavilion of the 2025-2026 Wrong Biennale and a Silver Award winner in the Arts &amp; Culture Websites category at the 21st Annual w3 Awards, and IMMEMORY: On COVID-19, an Official Nominee for Best Cultural Website at the 2021 Webby Awards. Her curatorial work consistently centers on individuals in the midst of the upheavals of their time, tracing how they comprehend, absorb, and transform the disruption around them. She was previously Lead Creative Technologist and Strategy Researcher at Harvard University's CAMLab.
            </p>
            <p className="bk-back-blurb">
              Her work has been exhibited internationally at venues including the United Nations Headquarters in New York, the San Francisco Museum of Modern Art, the Anderson Collection at Stanford University, PH21 Gallery in Budapest, and the CAVE immersive lab at Harvard University, and has received international recognition including the IPA International Photography Awards, London International Creative Competition, Siena International Photo Awards, International Color Awards, and Moscow International Foto Awards. Her work has also been featured in print, including Artsin Square's 5x7 Photobook (Vol. 1, 2025; Vol. 2, 2026) and the Passepartout Photo Prize Catalogue.
            </p>
          </div>
        </div>
        <div className="bk-back-col">
          <p className="bk-back-blurb">
            古代陶俑重新上岗，去开视频会议。散场之后，红丝绒座椅在暗处空着，等下一场。搜索记录、疫情证言、转瞬即逝的表演，都在消失之前被收了进来。
          </p>
          <p className="bk-back-blurb">
            材料从一个系列到下一个系列一直在变。材料之下的习惯不变。这本书问的是：什么留得下来？她的方法是档案。用印刷慢慢装订成书，一种更古老的存留技术。
          </p>
          <div className="bk-back-bio">
            <h3 className="bk-back-bio-head">关于作者</h3>
            <p className="bk-back-blurb">
              王淳 Chun Wang（1991年生）是现居纽约的多学科艺术家、工程师与策展人，创作涵盖绘画、摄影、艺术物件、档案和网络项目。她的创作主要关注技术、权力结构与日常生活经验的交织，探讨个体如何在系统性力量中感知、记录与协商。她也通过 Chun Wang Studio SHOP，把艺术做成日常生活中有点用的小物件。
            </p>
            <p className="bk-back-blurb">
              她是《Negotiated Intelligence: Unearthing Power Dynamics in Human-AI Co-Creation》（2025–2026 The Wrong 双年展的官方单元，并获第 21 届 w3 Awards 艺术与文化类网站银奖）与《IMMEMORY: On COVID-19》的策展人兼开发者，后者获得2021年 Webby Awards 最佳文化网站官方提名。她的策展工作始终以时代的动荡中的个体为核心，记录他们理解、吸纳并转化外部冲击的历程。她曾任哈佛大学文理学院 CAMLab首席创意技术专家与战略研究员。
            </p>
            <p className="bk-back-blurb">
              她的作品曾在国际范围内展出，展出机构包括联合国纽约总部、旧金山现代艺术博物馆、斯坦福大学安德森收藏馆（Anderson Collection at Stanford University）、布达佩斯 PH21 摄影画廊、哈佛大学 CAVE 沉浸式实验室等，并获得多项国际荣誉，包括IPA国际摄影奖、伦敦国际创意大赛、锡耶纳国际摄影奖、国际彩色摄影奖及莫斯科国际摄影奖等。她的作品亦收录于多部出版物，包括 Artsin Square《5x7 Photobook》（第一辑，2025；第二辑，2026）与《Passepartout Photo Prize Catalogue》等。
            </p>
          </div>
        </div>
      </div>
      <div className="bk-back-foot">
        <div className="bk-back-barcode" aria-hidden="true" />
      </div>
    </div>
  );
}


export function SpineFace({ ctx, width }: { ctx: BookContext; width: number }) {
  // Below ~1/4 in most printers won't allow spine text.
  if (width < 0.25) return <div className="bk-spine" />;
  return (
    <div className="bk-spine">
      <div className="bk-spine-text">
        <span className="shop-title gloria-title">Chun Wang 王淳</span>
        <span className="bk-spine-dot">·</span>
        <span className="shop-title gloria-title">{translations.en.catalogBook.title} {"遗迹"}</span>
      </div>
    </div>
  );
}

// ── Interior pages ────────────────────────────────────────────────────────────
// ── Works Timeline (front matter, folio 6) ───────────────────────────
// A full-bleed map of the 18 series over 2017–2026 (data:
// lib/bookTimeline.ts), drawn in the contents map's visual language —
// the five parts as clusters, each series a dotted route between
// station dots on a shared year grid, rust numerals, the dotted
// route running on from each part head. It began as a spread over
// folios 6–7 in the bilingual and English views; she preferred the
// Chinese view's compact single page (2026-12-02), so every view now
// carries the one-page form on folio 6 — the bilingual page sets
// each series name on one line, English and Chinese together, and
// folio 7 behind it is a guard blank again. Like the contents rows,
// a series name opens its chapter.
function TimelineView({ half, lang, pages }: { half: "left" | "right" | "single"; lang: CapLang; pages: InteriorPage[] }) {
  const first = TIMELINE_YEARS.first;
  const span = TIMELINE_YEARS.last - first + 1;
  const years = Array.from({ length: span }, (_, i) => first + i);
  const startOf = (key: string) => pages.find((p) => "chapter" in p.spec && p.spec.chapter.key === key)?.number;
  const go = (key: string) => {
    const n = startOf(key);
    if (n) document.getElementById(`bk-page-${n}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const partNums = half === "left" ? [1, 2] : half === "right" ? [3, 4, 5] : [1, 2, 3, 4, 5];
  // The single-page bilingual form sets each series name on one
  // line — English and Chinese together, the book's bilingual
  // caption convention — where the spread stacked them.
  const oneLine = half === "single" && lang === "both";
  const rangeText = (s: TimelineSeries) => {
    const base = s.start === s.end ? `${s.start}` : `${s.start} – ${s.end}`;
    return s.ongoing ? `${base}${lang === "zh" ? " 进行中" : " ongoing"}` : base;
  };
  const row = (s: TimelineSeries) => (
    <div className="bk-tl-row" key={s.en}>
      <button type="button" className="bk-tl-name" onClick={() => go(s.chapterKey)}>
        {oneLine ? (
          <span className="bk-tl-name-line">
            <span className="bk-tl-en-inline">{s.en}</span>
            {s.zh && s.zh !== s.en && <span className="bk-tl-zh-inline">{s.zh}</span>}
          </span>
        ) : (
          <>
            {lang !== "zh" && <span className="bk-tl-en">{s.en}</span>}
            {lang === "zh" ? (
              <span className="bk-tl-zh bk-tl-zh-main">{s.zh ?? s.en}</span>
            ) : (
              lang === "both" && s.zh && <span className="bk-tl-zh">{s.zh}</span>
            )}
          </>
        )}
        <span className="bk-tl-years">{rangeText(s)}</span>
      </button>
      <div className="bk-tl-plot">
        <div
          className="bk-tl-bar"
          style={{ left: `${((s.start - first) / span) * 100}%`, width: `${((s.end - s.start + 1) / span) * 100}%` }}
        >
          <span className="bk-tl-dot bk-tl-dot-a" />
          {!s.ongoing && <span className="bk-tl-dot bk-tl-dot-b" />}
        </div>
      </div>
    </div>
  );
  return (
    <div className={`bk-tl-panel bk-tl-${half} bk-tl-lang-${lang}`}>
      {half === "right" ? (
        <div className="bk-tl-kicker bk-tl-kicker-blank" aria-hidden="true">&nbsp;</div>
      ) : (
        <div className="bk-tl-kicker">
          {lang === "en" ? "Works Timeline" : lang === "zh" ? "作品时间线" : "Works Timeline 作品时间线"}
        </div>
      )}
      <div className="bk-tl-axis" aria-hidden="true">
        <div className="bk-tl-axis-spacer" />
        <div className="bk-tl-axis-years">
          {years.map((y) => (
            <span key={y}>{y}</span>
          ))}
        </div>
      </div>
      <div className="bk-tl-field">
        <div className="bk-tl-grid" aria-hidden="true">
          {years.map((y, i) => (
            <span className="bk-tl-line" key={y} style={{ left: `${(i / span) * 100}%` }} />
          ))}
          <span className="bk-tl-line" style={{ left: "100%" }} />
        </div>
        {partNums.map((pn) => {
          const part = TIMELINE_PARTS[pn - 1];
          return (
            <div className="bk-tl-cluster" key={pn}>
              <div className="bk-tl-head">
                <span className="bk-tl-num">{pn}</span>
                <span className="bk-tl-ptitles">
                  {lang !== "zh" && <span className="bk-tl-pen">{part.en}</span>}
                  {lang !== "en" && <span className="bk-tl-pzh">{part.zh}</span>}
                </span>
                <span className="bk-tl-route" aria-hidden="true" />
              </div>
              {TIMELINE_SERIES.filter((s) => s.part === pn).map(row)}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function InteriorPageView({ page, ctx, pages }: { page: InteriorPage; ctx: BookContext; pages: InteriorPage[] }) {
  const { spec, number } = page;
  const { t, chapters, years } = ctx;
  const b = t.catalogBook;
  const side: Side = number % 2 === 0 ? "verso" : "recto";
  const pageId = `bk-page-${number}`;
  const pageKey = pageKeyOf(spec);
  const bg = ctx.pageBgFor(pageKey);
  // Background image (editor, 2026-11-08): a "page"-scope entry covers this
  // page alone; a "spread"-scope entry stored on either page of the spread
  // runs one image across both pages — rendered as the same shifted
  // full-spread canvas the bleed spreads use, so the picture stays
  // continuous over the gutter. The layer sits behind the page content and
  // the printed ground returns when the entry is cleared.
  const partnerPage = pages.find((p) => p.number === (side === "verso" ? number + 1 : number - 1));
  const partnerKey = partnerPage ? pageKeyOf(partnerPage.spec) : null;
  const ownBgImg = ctx.bgImgFor(pageKey);
  const partnerBgImg = ctx.bgImgFor(partnerKey);
  const spreadBgImg = ownBgImg?.scope === "spread" ? ownBgImg : partnerBgImg?.scope === "spread" ? partnerBgImg : undefined;
  const bgImg = ownBgImg?.scope === "page" ? ownBgImg : spreadBgImg;
  const bgImgLayer = bgImg ? (
    <div className={bgImg.scope === "spread" ? "bk-spread-canvas bk-bgimg-layer" : "bk-bgimg-layer"} aria-hidden="true">
      <img src={bgImg.src} alt="" />
    </div>
  ) : null;
  const bgImgCls = bgImg
    ? ` bk-has-bgimg${bgImg.scope === "spread" ? (side === "verso" ? " bk-bgimg-anchor-left" : " bk-bgimg-anchor-right") : ""}`
    : "";
  const spreadInfo: BgImagePanelInfo = {
    leftKey: side === "verso" ? pageKey : partnerKey,
    rightKey: side === "verso" ? partnerKey : pageKey,
    leftNumber: side === "verso" ? number : number - 1,
    rightNumber: partnerPage ? partnerPage.number : null,
  };
  const ctl =
    ctx.editMode && pageKey ? (
      <PageBgCtl
        current={bg}
        onPick={(kind) => ctx.setPageBg(pageKey, kind)}
        onEyedrop={() => ctx.startEyedrop({ ...spreadInfo, fromSide: side === "verso" ? "left" : "right" })}
      />
    ) : null;
  const bgImgCtl =
    ctx.editMode && (pageKey || partnerKey) ? <PageBgImgCtl marked={!!bgImg} onOpen={() => ctx.openBgImagePanel(spreadInfo)} /> : null;
  const ctlAll = (
    <>
      {ctl}
      {bgImgCtl}
    </>
  );

  switch (spec.kind) {
    case "title":
      return (
        <Page id={pageId} side={side} bg={bg} ctl={ctlAll} className={`bk-title-page${bgImgCls}`}>{bgImgLayer}
          <div className="bk-title-body">
            {ctx.capLang !== "zh" && (
              <h1 className="bk-title-main shop-title gloria-title" style={{ fontSize: displaySize(translations.en.catalogBook.title, 6.8, 1.35) }}>
                {translations.en.catalogBook.title}
              </h1>
            )}
            {ctx.capLang !== "en" && <div className="bk-title-zh">遗迹</div>}
            <div className="bk-rule" />
            <div className="bk-title-meta">
              <span>{years}</span>
            </div>
            <div className="bk-title-decade">
              {ctx.capLang === "en"
                ? "A Ten-Year Anthology, 2017–2026"
                : ctx.capLang === "zh"
                  ? "十年选集 2017–2026"
                  : "十年选集 2017–2026 A Ten-Year Anthology, 2017–2026"}
            </div>
          </div>
        </Page>
      );

    case "clay-figure":
      return (
        <Page id={pageId} side={side} bg={bg} ctl={ctlAll} className={`bk-clay-figure-page${bgImgCls}`}>{bgImgLayer}
          <div className="bk-clay-figure-body">
            <img src={REMAINS_CLAY_FIGURE.image} alt="Remains clay figure" />
            {ctx.capLang !== "en" && <p>{REMAINS_CLAY_FIGURE.zh}</p>}
            {ctx.capLang !== "zh" && <p>{REMAINS_CLAY_FIGURE.en}</p>}
          </div>
        </Page>
      );

    case "colophon": {
      const year = new Date().getFullYear();
      return (
        <Page id={pageId} side={side} bg={bg} ctl={ctlAll} className={`bk-colophon${bgImgCls}`}>{bgImgLayer}
          <div className="bk-colophon-body">
            <p className="bk-colophon-title shop-title">
              {ctx.capLang === "en"
                ? translations.en.catalogBook.title
                : ctx.capLang === "zh"
                  ? "遗迹"
                  : `${translations.en.catalogBook.title} 遗迹`}
            </p>
            {ctx.capLang !== "zh" && <p>© {year} Chun Wang. {translations.en.catalogBook.rights}</p>}
            {ctx.capLang !== "en" && <p>© {year} 王淳。{translations.zh.catalogBook.rights}</p>}
            <p>
              {ctx.capLang === "en"
                ? `${translations.en.catalogBook.publisher}, ${translations.en.catalogBook.city}`
                : ctx.capLang === "zh"
                  ? `${translations.zh.catalogBook.publisher}，${translations.zh.catalogBook.city}`
                  : `${translations.en.catalogBook.publisher}, ${translations.en.catalogBook.city} ${translations.zh.catalogBook.publisher}，${translations.zh.catalogBook.city}`}
              <br />
              {SITE_URL.replace(/^https?:\/\/|\/$/g, "")} {SHOP_URL.replace(/^https?:\/\/|\/$/g, "")}
            </p>
            <p>
              {ctx.capLang === "en"
                ? `${translations.en.catalogBook.edition}, ${year}`
                : ctx.capLang === "zh"
                  ? `${translations.zh.catalogBook.edition}，${year}`
                  : `${translations.en.catalogBook.edition}, ${year} ${translations.zh.catalogBook.edition}，${year}`}
            </p>
          </div>
        </Page>
      );
    }

    case "contents": {
      const startOf = (pred: (s: PageSpec) => boolean) => pages.find((p) => pred(p.spec))?.number ?? 0;
      type TocRow = { num: string; titleEn: string; titleZh?: string; sub: string; page: number; part?: string; inPart?: boolean };
      const chapterRow = (c: Chapter): TocRow => ({
        num: c.number > 0 ? pad2(c.number) : "",
        titleEn: c.titleEn ?? c.title,
        titleZh: c.titleZh,
        sub: c.years,
        page: startOf((s) => "chapter" in s && s.chapter.key === c.key),
      });
      // The contents shows the book's five parts as header rows with their
      // sections nested beneath them (her direction, 2026-11-05: the flat
      // list did not show how the parts and the sections relate). Part
      // headers carry an arabic numeral, and every title prints English
      // and Chinese on separate lines. A section whose Chinese title
      // repeats its part's title is not listed again (the part header
      // already names it), and the collage unit is not listed at all:
      // the contents stays clean, the body text is untouched.
      const PART_OF: Record<string, number> = {
        spirit: 1, remains: 1, residuals: 1, stillthings: 1, road: 1,
        innerwilderness: 2, deathvalley: 2, sahara: 2, highlands: 2, theater: 2, photography: 2,
        "series:unfinished": 3, "series:google": 3, "series:feedscanner": 3, "series:artempath": 3,
        "series:immemory": 4, "series:cavedance": 4, "series:negotiated": 4,
        shop: 5,
      };
      const PART_NUMERAL = ["1", "2", "3", "4", "5"];
      const PART_HEAD_KEY: Record<number, string> = { 2: "innerwilderness", 3: "series:unfinishedpart", 4: "series:triptych", 5: "shop" };
      const partTitlePair = (p: number): { en: string; zh?: string } => {
        if (p === 1) return { en: translations.en.catalogBook.paintingIntro, zh: translations.zh.catalogBook.paintingIntro };
        const head = chapters.find((c) => c.key === PART_HEAD_KEY[p]);
        return { en: head?.titleEn ?? head?.title ?? "", zh: head?.titleZh };
      };
      const partPage = (p: number): number => {
        if (p === 1) return startOf((s) => s.kind === "opener" && "chapter" in s && s.chapter.key === "part:afterimages") || startOf((s) => s.kind === "painting-intro");
        const headPage = startOf((s) => "chapter" in s && s.chapter.key === PART_HEAD_KEY[p]);
        if (headPage > 0) return headPage;
        // A part head that prints no page of its own (the Unfinished
        // Archive divider chapter, retired 2026-11-08) opens at its
        // first section's first page instead of printing folio 0.
        const first = chapters.find((c) => PART_OF[c.key] === p);
        return first ? startOf((s) => "chapter" in s && s.chapter.key === first.key) : 0;
      };
      const rows: TocRow[] = [
        { num: "", titleEn: translations.en.catalogBook.preface, titleZh: translations.zh.catalogBook.preface, sub: "", page: startOf((s) => s.kind === "preface") },
        { num: "", titleEn: translations.en.catalogBook.aboutArtist, titleZh: translations.zh.catalogBook.aboutArtist, sub: "", page: startOf((s) => s.kind === "about") },
      ];
      const headed = new Set<number>();
      const pushPart = (p: number) => {
        if (headed.has(p)) return;
        headed.add(p);
        const t = partTitlePair(p);
        rows.push({ num: "", titleEn: t.en, titleZh: t.zh, sub: "", page: partPage(p), part: PART_NUMERAL[p - 1] });
      };
      for (const c of chapters) {
        if (c.key === "series:triptych") { pushPart(4); continue; }
        if (c.key === "series:unfinishedpart") { pushPart(3); continue; }
        const p = PART_OF[c.key];
        if (p) {
          pushPart(p);
          const pz = partTitlePair(p).zh;
          if (pz && c.titleZh && (c.titleZh === pz || c.titleZh.startsWith(pz + "：") || c.titleZh.startsWith(pz + ":"))) continue;
        }
        rows.push({ ...chapterRow(c), inPart: p ? true : undefined });
      }
      rows.push({ num: pad2(Math.max(...chapters.map((c) => c.number)) + 1), titleEn: "An Index of What Remains", titleZh: "反向索引", sub: "", page: startOf((s) => s.kind === "reverse-index") });
      // The contents as a map, not a list (her direction, 2026-11-05,
      // from the design mock she approved): one spread, the five parts
      // as clusters scattered down the two pages, each led by its
      // arabic numeral in rust, English and Chinese on separate lines
      // at the same size in the part heads, repeated titles and the
      // collage unit left out. The layout is a vertical flow with the
      // clusters spaced apart, so nothing can overlap; the dotted
      // route segments are flow elements between clusters, never a
      // background under text. Front matter and the closing rows
      // (interview, index) sit small at the corners.
      type TocCluster = { part?: TocRow; rows: TocRow[] };
      const front: TocRow[] = [];
      const tail: TocRow[] = [];
      const clusters: TocCluster[] = [];
      let cur: TocCluster | null = null;
      for (const r of rows) {
        if (r.part) {
          cur = { part: r, rows: [] };
          clusters.push(cur);
        } else if (r.inPart && cur) {
          cur.rows.push(r);
        } else if (clusters.length === 0) {
          front.push(r);
        } else {
          tail.push(r);
        }
      }
      const go = (page: number) => document.getElementById(`bk-page-${page}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
      const renderSmall = (r: TocRow) => (
        <div key={r.titleEn} className="bk-tocmap-small" onClick={() => go(r.page)}>
          <span className="bk-tocmap-sec-no">{r.num}</span>
          {ctx.capLang !== "zh" && <span className="bk-tocmap-small-en">{r.titleEn}</span>}
          {r.titleZh && ctx.capLang !== "en" && <span className="bk-tocmap-small-zh">{r.titleZh}</span>}
          <span className="bk-tocmap-pg">{pad2(r.page)}</span>
        </div>
      );
      const renderSection = (r: TocRow) => (
        <div key={r.titleEn} className="bk-tocmap-sec" onClick={() => go(r.page)}>
          <span className="bk-tocmap-sec-no">{r.num}</span>
          <span className="bk-tocmap-sec-titles">
            <span className="bk-tocmap-sec-en">{ctx.capLang !== "zh" ? r.titleEn : ""}<span className="bk-tocmap-pg">{pad2(r.page)}</span></span>
            {r.titleZh && ctx.capLang !== "en" && <span className="bk-tocmap-sec-zh">{r.titleZh}</span>}
          </span>
        </div>
      );
      const renderCluster = (cl: TocCluster | undefined, cls: string) => {
        if (!cl?.part) return null;
        const head = cl.part;
        return (
          <div className={`bk-tocmap-cluster ${cls}`}>
            <div className="bk-tocmap-head" onClick={() => go(head.page)}>
              <span className="bk-tocmap-num">{head.part}</span>
              <span className="bk-tocmap-head-titles">
                {ctx.capLang !== "zh" && <span className="bk-tocmap-pen">{head.titleEn}</span>}
                {head.titleZh && ctx.capLang !== "en" && <span className="bk-tocmap-pzh">{head.titleZh}</span>}
                <span className="bk-tocmap-ppage">P. {head.page}</span>
              </span>
            </div>
            {cl.rows.length > 0 && (
              <div className={`bk-tocmap-secs${cl.rows.length > 4 ? " bk-tocmap-secs-2col" : ""}`}>{cl.rows.map(renderSection)}</div>
            )}
          </div>
        );
      };
      return (
        <Page id={pageId} side={side} bg={bg} ctl={ctlAll} className={bgImgCls}>{bgImgLayer}
          <div className={`bk-tocmap bk-tocmap-${spec.chunk === 0 ? "left" : "right"}`}>
            {spec.chunk === 0 ? (
              <>
                <div>
                  <div className="bk-tocmap-kicker">
                    {ctx.capLang === "en"
                      ? translations.en.catalogBook.contents
                      : ctx.capLang === "zh"
                        ? translations.zh.catalogBook.contents
                        : `${translations.en.catalogBook.contents} ${translations.zh.catalogBook.contents}`}
                  </div>
                  <div className="bk-tocmap-front">{front.map(renderSmall)}</div>
                </div>
                {renderCluster(clusters[0], "bk-tocmap-p1")}
                <div className="bk-tocmap-route" />
                {renderCluster(clusters[1], "bk-tocmap-p2")}
              </>
            ) : (
              <>
                {renderCluster(clusters[2], "bk-tocmap-p3")}
                <div className="bk-tocmap-route" />
                {renderCluster(clusters[3], "bk-tocmap-p4")}
                <div className="bk-tocmap-route" />
                {renderCluster(clusters[4], "bk-tocmap-p5")}
                <div className="bk-tocmap-tail">{tail.map(renderSmall)}</div>
              </>
            )}
          </div>
        </Page>
      );
    }

    case "preface": {
      const paras = ctx.prefaceChunks[spec.chunk]?.paras ?? [];
      const long = paras.map((p) => p.text).join("").length > 1400;
      // The single English preface page sets in the widened measure
      // (her direction, 2026-12-02: the whole English preface on one
      // page, type size and leading unchanged). The chunk is the
      // English one exactly when none of its paragraphs is Chinese.
      const widePreface = paras.length > 0 && paras.every((p) => !hasCjk(p.text));
      // The head stands on the view's first preface page: chunk 0 in
      // the bilingual view, the first chunk of the selected language
      // in a single-language view.
      const firstPrefaceChunk = ctx.capLang === "both" ? 0 : ctx.prefaceChunkLangs.indexOf(ctx.capLang);
      return (
        <Page id={pageId} side={side} bg={bg} ctl={ctlAll} className={bgImgCls}>{bgImgLayer}
          <div className="bk-essay">
            {spec.chunk === firstPrefaceChunk && (
              <div className="bk-essay-head">
                <h2 className="bk-section-title shop-title gloria-title">{stackedPair(translations.en.catalogBook.preface, translations.zh.catalogBook.preface, ctx.capLang)}</h2>
              </div>
            )}
            <div className={`bk-essay-text description-html ${long ? "bk-essay-long" : ""} ${widePreface ? "bk-preface-wide" : ""}`}>
              {paras.map((p, i) => (
                <p
                  key={i}
                  className={ctx.editMode ? "bk-editable" : undefined}
                  onDoubleClick={ctx.editMode ? () => ctx.openEditor(p.edit, `${b.preface} ${spec.chunk + 1}-${i + 1}`, p.text) : undefined}
                >
                  {p.text}
                </p>
              ))}
            </div>
          </div>
          <Folio number={number} tag={`${b.title} | ${translations.en.catalogBook.preface} ${translations.zh.catalogBook.preface}`} lang={ctx.capLang} tagEn={translations.en.catalogBook.preface} tagZh={translations.zh.catalogBook.preface} />
        </Page>
      );
    }

    case "painting-intro": {
      const paras = ctx.paintingChunks[spec.chunk]?.paras ?? [];
      const long = paras.map((p) => p.text).join("").length > 1400;
      return (
        <Page id={pageId} side={side} bg={bg} ctl={ctlAll} className={bgImgCls}>{bgImgLayer}
          <div className="bk-essay">
            <div className={`bk-essay-text description-html ${long ? "bk-essay-long" : ""}`}>
              {paras.map((p, i) => (
                <p
                  key={i}
                  className={ctx.editMode ? "bk-editable" : undefined}
                  onDoubleClick={ctx.editMode ? () => ctx.openEditor(p.edit, `${b.paintingIntro} ${spec.chunk + 1}-${i + 1}`, p.text) : undefined}
                >
                  {p.text}
                </p>
              ))}
            </div>
          </div>
          <Folio number={number} tag={`${b.title} | ${translations.en.catalogBook.paintingIntro} ${translations.zh.catalogBook.paintingIntro}`} lang={ctx.capLang} tagEn={translations.en.catalogBook.paintingIntro} tagZh={translations.zh.catalogBook.paintingIntro} />
        </Page>
      );
    }

    case "opener": {
      const { chapter, half } = spec;
      // The chapter's only opening (her direction, 2026-10-18): a black
      // spread with white type throughout. The big handwritten title runs
      // across the bottom; the chapter's epigraph, where its own book text
      // carries one, sits small in the upper field. Text only: no artwork
      // appears before the section itself.
      // A titleSpread page (the road chapter's new title spread) is a
      // plain section opener: the bilingual title only — it never
      // carries the chapter's epigraph, which stays where it was (on
      // the road chapter, that is the painting spread right after).
      const titleSpread = !!spec.titleSpread;
      const epigraph = titleSpread ? undefined : CHAPTER_EPIGRAPH[chapter.key];
      const partOpener = !!(chapter.partIntro || chapter.partHead);
      // The big opener numeral belongs to the five parts only, and it
      // is the PART number (her direction, 2026-11-09, superseding the
      // chapter-number scope): Part 1's synthetic head, then the head
      // chapters of Parts 2–5 — the same heads PART_HEAD_KEY resolves
      // for the contents. Section openers carry no number in any form.
      const PART_NUMBER: Record<string, number> = {
        "part:afterimages": 1,
        innerwilderness: 2,
        "series:unfinishedpart": 3,
        "series:triptych": 4,
        shop: 5,
      };
      const partNumber = partOpener ? PART_NUMBER[chapter.key] : undefined;
      // The Notes from the Road opener is a full-bleed pair of paintings
      // (the editor's per-page background images — see
      // pageBackgroundImages.ts). Her direction (2026-11-09): the giant
      // title comes off this spread — it shows only the artwork. Her
      // corrections the same day: not a credit per painting and no work
      // titles — the spread carries ONE credit block (year-and-medium
      // line plus the Sugamo production-note line) at the LEFT page's
      // bottom-left corner; the right page carries no credit. Values
      // from the watercolor catalog record (/watercolors/18 — both
      // paintings are 2025 watercolors on paper, so one line covers
      // the spread). The section long had no title page (her call
      // then); her direction of 2026-11-10 puts a separate title
      // spread in front of this one — the titleSpread opener specs in
      // paginate — and this spread still shows only the artwork.
      const roadWork = chapter.key === "road" && half === "left" && !titleSpread
        ? watercolors.find((w) => w.id === "18")
        : undefined;
      const titleEn = chapter.titleEn ?? chapter.title;
      // Two lines across the ~16 in spread at most — but a title's
      // longest word cannot wrap, so the size must ALSO fit that word
      // on one line across the spread. The old formula spent the whole
      // two-line budget on any title: the one-word ART.EMPATH.IO ran
      // off the spread's right edge, and INNER WILDERNESS's second word
      // overflowed the same way (her screenshot, 2026-11-10). Titles
      // that already fit keep their exact old size: the longest-word
      // constraint binds only where the old size overflowed.
      const titleWords = titleEn.trim().split(/\s+/);
      const longestWord = Math.max(4, ...titleWords.map((w) => w.length));
      const titleSize = displaySize(
        titleEn,
        Math.min(2 * 15.5, (15.5 * Math.max(titleEn.length, 4)) / longestWord),
        partOpener ? 2.6 : 1.9,
      );
      return (
        <Page id={pageId} side={side} bg={bg} ctl={ctlAll} className={`bk-opener bk-opener-${half}${partOpener ? " bk-opener-part" : ""}${bgImgCls}`}>{bgImgLayer}
          <div className="bk-spread-canvas">
            {/* Her direction (2026-11-11): the facsimile's Still Things
                collage (canva p. 11) stands on this title spread as its
                main visual, and the standalone facsimile page is
                deleted. The graphic's own baked-in "Still Things" is
                the spread's only English title — the printed title
                below keeps the Chinese line alone, so the section title
                never appears twice on the spread. The "II." numeral is
                painted out of the image file itself, at her direction
                the same day. The pages' ground takes the graphic's own
                ground colour (see pageBackgrounds.ts) so the square
                blends into the black spread without a visible edge. */}
            {chapter.key === "stillthings" && (
              <img className="bk-opener-art" src="/book/canva-paintings/p11.jpg" alt="" />
            )}
            {epigraph && epigraph.en && (
              <p className="bk-opener-epigraph">
                {ctx.capLang !== "zh" && epigraph.en}
                {ctx.capLang !== "en" && <span className="bk-opener-epigraph-zh">{epigraph.zh}</span>}
              </p>
            )}
            {chapter.key === "part:afterimages" && (
              <div className="bk-opener-intro">
                {(ctx.paintingChunks[0]?.paras ?? [])
                  .filter((p) => ctx.capLang === "both" || hasCjk(p.text) === (ctx.capLang === "zh"))
                  .map((p, i) => (
                    <p key={i}>{p.text}</p>
                  ))}
              </div>
            )}
            {/* The Residuals opener carries the old printed edition's
                chapter graphic (facsimile p. 3, its "I." removed from
                the image) centred on the spread as its main visual
                (her direction, 2026-11-11 — the Still Things treatment
                applied to Residuals): the graphic's own "Residuals" is
                the spread's only English title, so the typeset title
                below keeps just the Chinese line; the epigraph stands
                as before, and the image's internal split falls on the
                gutter. The standalone p. 3 page is deleted (see
                CANVA_KEPT_PAGES above). */}
            {chapter.key === "residuals" && (
              <img className="bk-opener-graphic-img" src="/book/canva-paintings/p03.jpg" alt="" />
            )}
            {(chapter.key !== "road" || titleSpread) && (
            <Collage
              title={chapter.key === "residuals" ? (ctx.capLang !== "en" && <span className="bk-title-zh-line">{chapter.titleZh}</span>) : chapter.key === "stillthings" ? (ctx.capLang === "en" ? "" : (chapter.titleZh ?? chapter.title)) : stackedTitle(chapter, ctx.capLang)}
              titleSize={titleSize}
              above={
                <>
                  {/* Part number as a large plain-sans display numeral,
                      its own block above the title, on the five part
                      openers only (her direction, 2026-11-09) — styled
                      by .bk-opener-num. Section openers show no number
                      in any form: no big numeral, no small box. */}
                  {partNumber !== undefined && <div className="bk-opener-num">{pad2(partNumber)}</div>}
                  <div className="bk-collage-row">
                    <span className="bk-opener-label" />
                    <span>{chapter.years}</span>
                  </div>
                </>
              }
            />
            )}
          </div>
          {roadWork && (
            <div className="bk-opener-credit bk-opener-credit-left">
              <div className="bk-caption-meta">{capParts([{ lang: "both", text: roadWork.year }, { lang: "en", text: roadWork.medium }, { lang: "zh", text: roadWork.mediumZh }] as CapPart[], ctx.capLang).join(" ")}</div>
              {/* Production note for this spread, her wording (2026-11-09):
                  painted at a residence in Sugamo, Tokyo, during a Japan
                  trip. (It was first mis-filed to the Japanese Pottery
                  caption; she ruled it belongs here, on the Road opener.)
                  Wording updated at her direction, 2026-11-17: the
                  residence is a temporary one — ZH 「临时住所」, and the
                  EN follows the ZH ("a temporary residence"). */}
              <div className="bk-caption-meta">{capParts([{ lang: "en", text: "Painted during a trip to Japan, at a temporary residence in Sugamo, Tokyo" }, { lang: "zh", text: "绘于位于东京巢鸭的临时住所" }] as CapPart[], ctx.capLang).join(" ")}</div>
            </div>
          )}
        </Page>
      );
    }

    case "aphorism": {
      const a = spec.aphorism;
      // Redesigned spread (her direction, 2026-11-06): the two languages no
      // longer sit together over the gutter. English stands alone on the
      // left page, huge ink-black serif anchored low-left — the spread's
      // protagonist; Chinese stands alone on the right page, kept small
      // like a footnote, vertical when it is a short question, anchored
      // top-right. Plain white ground (the rust-and-cream full ground was
      // retired the same day: the cover, title page and part pages already
      // use it too much) — the only rust on the page is the question mark.
      // Quiet aphorisms (her direction, 2026-11-09) leave the poster
      // tiers below: the whole sentence, both languages stacked, is set
      // small on the spread's left page in the motto-page treatment
      // (.bk-quiet); the right page stays empty.
      if (a.quiet) {
        return (
          <Page id={pageId} side={side} bg={bg} ctl={ctlAll} className={`bk-aphorism bk-aphorism-${spec.half} bk-aph-${a.id} bk-aphorism-quiet${bgImgCls}`}>{bgImgLayer}
            {spec.half === "left" && (
              <div className="bk-quiet">
                <div className="bk-quiet-rule" />
                {a.en && ctx.capLang !== "zh" && <p className="bk-quiet-p">{a.en}</p>}
                {a.zh && ctx.capLang !== "en" && <p className="bk-quiet-p">{a.zh}</p>}
              </div>
            )}
          </Page>
        );
      }
      // Size tiers keep the longer sentences and the one paragraph-length
      // text readable on one page.
      const enTier = a.long ? "para" : (a.en ?? "").length <= 24 ? "huge" : "big";
      const zhLen = (a.zh ?? "").length;
      const zhTier = a.long ? "para" : zhLen <= 8 ? "huge-v" : zhLen <= 30 ? "huge" : "big";
      // Each language has its own page: English only ever on the left,
      // Chinese only ever on the right. A spread with neither line
      // (what-remains) leaves both pages to the painting; its right page
      // still carries the painting's work credit, rendered below
      // independently of any zh line.
      return (
        <Page id={pageId} side={side} bg={bg} ctl={ctlAll} className={`bk-aphorism bk-aphorism-${spec.half} bk-aph-${a.id}${a.long ? " bk-aphorism-long" : ""}${bgImgCls}`}>{bgImgLayer}
          {spec.half === "left" ? (
            a.en && ctx.capLang !== "zh" ? (
              <p className={`bk-aphorism-en bk-aphorism-en-${enTier}`}>{withRustQ(a.en)}</p>
            ) : null
          ) : (
            <>
              {a.zh && ctx.capLang !== "en" && (
                <p className={`bk-aphorism-zh bk-aphorism-zh-${zhTier}`}>{withRustQ(a.zh)}</p>
              )}
              {a.id === "what-remains" && (
                <div className="bk-aphorism-workinfo">
                  {/* This credit prints the work's own title by design,
                      so it takes the shared three-line blocks; its
                      place line stays a place line under them. */}
                  <WorkCapLines
                    blocks={[
                      { lang: "en", title: "San Cristóbal de las Casas, Mexico", meta: "Watercolor on paper, 2026" },
                      { lang: "zh", title: "圣克里斯托瓦尔-德拉斯卡萨斯，墨西哥", meta: "纸本水彩 2026年" },
                    ]}
                    capLang={ctx.capLang}
                    joinKey="aphorism:what-remains"
                  />
                  <div className="bk-caption-meta">{capParts([{ lang: "en", text: "San Cristóbal de las Casas, Chiapas, Mexico" }, { lang: "zh", text: "墨西哥，恰帕斯州，圣克里斯托瓦尔-德拉斯卡萨斯" }] as CapPart[], ctx.capLang).join(" ")}</div>
                </div>
              )}
            </>
          )}
        </Page>
      );
    }

    case "essay": {
      const { chapter } = spec;
      const chunk = ctx.essayChunks[chapter.key]?.[spec.chunk];
      const items = chunk?.items ?? [];
      // Her direction, 2026-11-18: the road chapter's Chinese intro page
      // (the chapter's first Chinese essay chunk) sets its text
      // left-aligned, explicitly — see .bk-essay-left in the stylesheet.
      const firstZhChunk =
        chapter.key === "road" ? (ctx.essayChunks[chapter.key] ?? []).findIndex((c) => c.lang === "zh") : -1;
      const alignLeft = firstZhChunk >= 0 && spec.chunk === firstZhChunk;
      // The chapter head stands on the view's first essay page: chunk
      // 0 in the bilingual view, the first chunk of the selected
      // language in a single-language view.
      const firstEssayChunk =
        ctx.capLang === "both" ? 0 : (ctx.essayChunks[chapter.key] ?? []).findIndex((c) => c.lang === ctx.capLang);
      return (
        <Page id={pageId} side={side} bg={bg} ctl={ctlAll} className={bgImgCls}>{bgImgLayer}
          <div className="bk-essay">
            {spec.chunk === firstEssayChunk && !chapter.partIntro && !chapter.partHead && chapter.key !== "stillthings" && (
              <div className="bk-essay-head">
                {chapter.number > 0 && <span className="bk-num-box">{pad2(chapter.number)}</span>}
                <h2 className="bk-section-title shop-title">{stackedTitle(chapter, ctx.capLang)}</h2>
                <div className="bk-essay-meta sans-label">{chapter.years}</div>
              </div>
            )}
            <div className={`bk-essay-text description-html ${items.reduce((n, it) => n + plainText(it.html).length, 0) > 450 ? "bk-essay-cols" : ""}${alignLeft ? " bk-essay-left" : ""}`}>
              {items.map((it, i) => (
                <p
                  key={i}
                  className={ctx.editMode ? "bk-editable" : undefined}
                  onDoubleClick={
                    ctx.editMode
                      ? () => ctx.openEditor(it.edit, `${chapter.title} ${chunk?.lang === "zh" ? "中文" : "EN"}`, ctx.fieldTexts[it.edit] ?? plainText(it.html))
                      : undefined
                  }
                  dangerouslySetInnerHTML={{ __html: it.html.replace(/^<p[^>]*>/, "").replace(/<\/p>$/, "") }}
                />
              ))}
            </div>
          </div>
          <Folio number={number} tag={`${b.title} | ${chapter.title}`} lang={ctx.capLang} tagEn={chapter.titleEn ?? chapter.title} tagZh={chapter.titleZh} />
        </Page>
      );
    }

    case "chapterPreface": {
      // Negotiated Intelligence's preface page (her direction,
      // 2026-11-18): set exactly like an essay page — same measure,
      // same text styles — but with no essay head: the page carries
      // only its 前言 subhead and her paragraph. Chinese only.
      const { chapter } = spec;
      return (
        <Page id={pageId} side={side} bg={bg} ctl={ctlAll} className={bgImgCls}>{bgImgLayer}
          {/* Chinese only: in the English view the page stands blank. */}
          {ctx.capLang !== "en" && (
            <div className="bk-essay">
              <div className="bk-essay-text description-html">
                <p><strong>{NI_PREFACE.head}</strong></p>
                <p>{NI_PREFACE.body}</p>
              </div>
            </div>
          )}
          <Folio number={number} tag={`${b.title} | ${chapter.title}`} lang={ctx.capLang} tagEn={chapter.titleEn ?? chapter.title} tagZh={chapter.titleZh} />
        </Page>
      );
    }

    case "plateLeadText": {
      // The text page immediately before the NI stills pair (her
      // direction, 2026-11-18, later): set exactly like an essay
      // page — same measure, same text styles — carrying the
      // paragraph that stood above the pair's verso still until
      // today. The page takes the slot the pair's parity guard
      // used to leave blank, so its folio is a recto and the
      // running footer shows the chapter name, per the book's
      // per-side footer rule.
      const { chapter } = spec;
      return (
        <Page id={pageId} side={side} bg={bg} ctl={ctlAll} className={bgImgCls}>{bgImgLayer}
          {/* The lead text is Chinese only (NI_STILLS_LEAD_TEXT).
              Below it stands the English half of the expanded
              "optimization" paragraph whose Chinese half opens the
              facing verso (her split, 2026-11-20: both languages on
              the verso overflowed it). Each view shows only its own
              language: the English view carries the English paragraph
              alone, the Chinese view the lead text alone. */}
          {(() => {
            const leadHtml = [
              ctx.capLang !== "en" ? spec.html : "",
              ctx.capLang !== "zh" && spec.enHtml ? spec.enHtml : "",
            ].filter(Boolean).join("");
            return leadHtml ? (
              <div className="bk-essay">
                <div className="bk-essay-text description-html" dangerouslySetInnerHTML={{ __html: leadHtml }} />
              </div>
            ) : null;
          })()}
          <Folio number={number} tag={`${b.title} | ${chapter.title}`} lang={ctx.capLang} tagEn={chapter.titleEn ?? chapter.title} tagZh={chapter.titleZh} />
        </Page>
      );
    }

    case "stillsQuiet": {
      // The stills' verso as a standalone quiet page (her direction,
      // 2026-11-18): the bilingual cover-story paragraph in the
      // .bk-quiet setting, and the diptych's Further Readings set
      // below it in the essay setting. At its head stands the Chinese
      // half of the expanded "optimization" paragraph in the essay
      // setting (her direction, 2026-11-20; the English half stands
      // on the lead page before it, because both languages together
      // overflowed this page). In the English view the head stands
      // empty and the quiet block keeps its full drop. This page alone drops the
      // quiet setting's short rule (her direction, 2026-11-19, on the
      // #374 preview — she circled the line and had it removed); the
      // .bk-quiet-norule class folds the rule's height into the drop
      // so the text keeps its place. Other quiet pages keep the rule.
      // The quote itself stands in italic with more air above and
      // below it (her direction, 2026-11-20; the .bk-quiet-quote
      // styles), measured so the readings stay clear of the folio.
      const { chapter } = spec;
      return (
        <Page id={pageId} side={side} bg={bg} ctl={ctlAll} className={bgImgCls}>{bgImgLayer}
          {spec.topHtml && ctx.capLang !== "en" && (
            <div className="bk-essay-text description-html bk-facing-top" dangerouslySetInnerHTML={{ __html: htmlParasByLang(spec.topHtml, ctx.capLang) }} />
          )}
          <div className={spec.topHtml && ctx.capLang !== "en" ? "bk-quiet bk-quiet-norule bk-quiet-after-top bk-quiet-quote" : "bk-quiet bk-quiet-norule bk-quiet-quote"}>
            <div className="bk-quiet-html" dangerouslySetInnerHTML={{ __html: htmlParasByLang(spec.aboveHtml, ctx.capLang) }} />
          </div>
          <div className="bk-essay-text description-html bk-quiet-readings" dangerouslySetInnerHTML={{ __html: readingsHeadByLang(spec.belowHtml, ctx.capLang) }} />
          <Folio number={number} tag={`${b.title} | ${chapter.title}`} lang={ctx.capLang} tagEn={chapter.titleEn ?? chapter.title} tagZh={chapter.titleZh} />
        </Page>
      );
    }

    case "stillsStack": {
      // Both NI stills on one page (her direction, 2026-11-18): the
      // wide still above, the diptych below, and ONE caption, under
      // the diptych only. The caption that stood between the two
      // pictures is not rendered.
      const { chapter, first, second } = spec;
      return (
        <Page id={pageId} side={side} bg={bg} ctl={ctlAll} className={`bk-plate-page${bgImgCls}`}>{bgImgLayer}
          <div className="bk-stills-stack">
            <div className="bk-stills-fig" style={{ aspectRatio: "1080 / 610" }}>
              <EdBookImage ctx={ctx} src={first.image_url} fallback={first.fallback_image_url} alt={first.title} />
            </div>
            <div className="bk-stills-fig" style={{ aspectRatio: "1374 / 1084" }}>
              <EdBookImage ctx={ctx} src={second.image_url} fallback={second.fallback_image_url} alt={second.title} />
            </div>
            <div className="bk-caption">
              <div className="bk-caption-body">
                <WorkCapLines blocks={workCapBlocks(second)} capLang={ctx.capLang} joinKey={second.image_url} />
              </div>
            </div>
          </div>
          <Folio number={number} tag={`${b.title} | ${chapter.title}`} lang={ctx.capLang} tagEn={chapter.titleEn ?? chapter.title} tagZh={chapter.titleZh} />
        </Page>
      );
    }

    case "plate": {
      const { item, chapter } = spec;
      // Her direction (2026-11-11): the Residuals #1 exhibition view
      // (the installation photo) is a composite page: the photo sits
      // smaller, and under it stand the exhibition line and the
      // chapter's review excerpt in full (EN block, then ZH block) —
      // the review's own pages are gone. The work's title and meta
      // lines do NOT repeat here; they stand on the facing painting
      // page, which in turn no longer prints the exhibition line
      // under the painting (the line lives here, emphasised).
      // The review text is read from RESIDUALS_HILL_REVIEW
      // (bookSeries.ts), not from the BOOK_SERIES entry: since
      // 2026-12-03 that entry carries her own series statement,
      // which stands as the chapter's introduction pages; the review
      // keeps printing here, word for word as before.
      const isResidualsExhibition = chapter.key === "residuals" && item.image_url.includes("residuals-01-exhibition");
      if (isResidualsExhibition) {
        const paras = (txt?: string) => (txt ?? "").split("\n\n").map((p) => p.trim()).filter(Boolean);
        const reviewBlock = (txt: string | undefined, lang: "en" | "zh") => {
          const ps = paras(txt);
          if (!ps.length) return null;
          return (
            <div className={`bk-exhibition-review-lang bk-exhibition-review-${lang}`}>
              {ps.map((p, i) => (
                <p key={i} className={i === ps.length - 1 ? "bk-review-source" : undefined} dangerouslySetInnerHTML={{ __html: p }} />
              ))}
            </div>
          );
        };
        return (
          <Page id={pageId} side={side} bg={bg} ctl={ctlAll} className={`bk-plate-page bk-plate-exhibition${bgImgCls}`}>{bgImgLayer}
            <div className="bk-plate-frame bk-exhibition-frame">
              <EdBookImage ctx={ctx} src={item.image_url} fallback={item.fallback_image_url} alt={item.title} />
            </div>
            {item.description && <div className="bk-exhibition-info">{plainText(item.description)}</div>}
            <div className="bk-exhibition-review">
              {ctx.capLang !== "zh" && reviewBlock(RESIDUALS_HILL_REVIEW.en, "en")}
              {ctx.capLang !== "en" && reviewBlock(RESIDUALS_HILL_REVIEW.zh, "zh")}
            </div>
            <Folio number={number} tag={`${b.title} | ${chapter.title}`} lang={ctx.capLang} tagEn={chapter.titleEn ?? chapter.title} tagZh={chapter.titleZh} />
          </Page>
        );
      }
      // Her direction (2026-11-11): in the road chapter, the New York
      // plate's work info (Notes from the Road #10, the pigeon) leaves
      // its own page and stands on the facing Hawaii page instead,
      // below Hawaii's own caption. The New York page itself then
      // prints no work info at all. The info text moves verbatim — the
      // same caption composition, fed from the New York plate's own
      // record (read off the facing page's spec) — and neither image
      // nor page ground changes. The moved block is headed by a small
      // bilingual label, "LEFT · 左图", naming it as the left page's
      // work (her direction, 2026-11-11: no arrow — a professional
      // label instead of the "←" marker first tried).
      const isRoadNewYork = chapter.key === "road" && item.image_url.includes("/watercolors/55/");
      // Her direction (2026-11-15): a plate whose landed picture
      // edit is full-bleed (imageEdits.ts) prints its picture over
      // the whole sheet — the caption under the frame is covered
      // with it, and the work would stand with no information at
      // all. Such plates carry their caption ON the picture, at
      // the sheet's bottom-left (see .bk-plate-overlay-caption in
      // catalog-book.css). The road chapter's New York plate is
      // the one exception: its picture is full-bleed too, but its
      // work info stands on the facing Hawaii page by design
      // (below), so it takes no overlay.
      const fullBleedPlate = !!ctx.imgEditFor(item.image_url)?.full;
      // Her direction (2026-11-16): two captions move to the sheet's
      // bottom-right corner, right-aligned under the corner rule —
      // the Still Things #8 overlay caption (it stood bottom-left),
      // and the Breakfast Inventory #2 plate's caption under its
      // frame. No other plate's caption moves.
      // Her direction (2026-12-06): the facing Residuals pair — the
      // Half a Cake plate and the Residuals #5 plate — now stands
      // full-bleed, and their overlay captions move to the sheet's
      // bottom-right corner as a pair, in the dark ink (both
      // captions land on pale paper; see .bk-overlay-caption-dark
      // in catalog-book.css).
      const overlayCaptionCls = item.image_url.includes("/watercolors/14/main.jpg")
        ? "bk-plate-overlay-caption bk-overlay-caption-right"
        : item.image_url.includes("/book/road/road-hawaii-2026.jpg")
          ? "bk-plate-overlay-caption bk-overlay-caption-white"
          : item.image_url.includes("/watercolors/24/main.jpg") || item.image_url.includes("/watercolors/05/main.jpg")
            ? "bk-plate-overlay-caption bk-overlay-caption-right bk-overlay-caption-dark"
            : "bk-plate-overlay-caption";
      const frameCaptionCls = item.image_url.includes("/watercolors/61/main.jpg")
        ? "bk-caption bk-caption-right"
        : "bk-caption";
      const partnerItem = partnerPage?.spec.kind === "plate" ? partnerPage.spec.item : null;
      const facingItem =
        chapter.key === "road" &&
        item.image_url === "/book/road/road-hawaii-2026.jpg" &&
        partnerItem &&
        partnerItem.image_url.includes("/watercolors/55/")
          ? partnerItem
          : null;
      const captionBody = (capItem: CatalogItem, facing: boolean) => {
        // Caption language (her direction, 2026-11-15): the title,
        // meta and description render in the toolbar's selected
        // caption language; "both" is the standing composition.
        // Every work caption prints through the shared three-line
        // blocks (see workCapBlocks), whatever facts the record
        // carries — a missing field omits only its own line.
        const isRoad = chapter.key === "road";
        // Notes from the Road plates print no catalog work titles
        // (her direction, 2026-11-10; the works keep their titles
        // in the catalog data and the shop). Instead the place IS
        // the title (her direction, 2026-11-15, third pass): it
        // leaves the description and takes the caption's first
        // line under the title rules, and the dimensions and
        // medium-with-year lines follow as on every other plate.
        const place = isRoad ? capPlaceOf(capItem) : null;
        const blocks = workCapBlocks(capItem, place ? { en: place.en, zh: place.zh } : undefined);
        const capDescRaw = isRoad
          ? place?.restHtml
            ? capDesc(place.restHtml, ctx.capLang)
            : ""
          : capItem.description
            ? capDesc(capItem.description, ctx.capLang)
            : "";
        const capDescHtml =
          ctx.capLang === "both" && !CAP_DESC_JOIN_EXCLUDE.has(capItem.image_url) ? pairDescHtml(capDescRaw) : capDescRaw;
        return (
        <div className={facing ? "bk-caption-body bk-caption-facing" : "bk-caption-body"}>
          {facing && <div className="bk-caption-facing-label">{ctx.capLang === "en" ? "LEFT" : ctx.capLang === "zh" ? "左图" : "LEFT 左图"}</div>}
          <WorkCapLines blocks={blocks} capLang={ctx.capLang} joinKey={capItem.image_url} />
          {/* The Residuals #1 painting page prints no exhibition line:
              the line stands, emphasised, on its facing exhibition
              page instead (her direction, 2026-11-11). */}
          {capDescHtml && !(chapter.key === "residuals" && capItem.image_url.includes("/watercolors/01/")) && <div className="bk-caption-desc description-html" dangerouslySetInnerHTML={{ __html: capDescHtml }} />}
        </div>
        );
      };
      return (
        <Page id={pageId} side={side} bg={bg} ctl={ctlAll} className={`bk-plate-page${bgImgCls}`}>{bgImgLayer}
          {/* A plate may carry body text above its picture (the NI
              stills' verso paragraph, her direction 2026-11-18): it
              stands outside the caption, and the frame flexes to the
              space left. Later the same day she set its typesetting:
              not the essay setting but the book's quiet-page setting
              (.bk-quiet — the Spirit motto page's small serif set,
              line-height opened to 2, right-aligned in a narrow
              measure, a short rule above), the picture below it
              untouched: a quiet page that carries a picture. */}
          {/* The block stands only when the view's language keeps
              some of its text: a single-language text (the Remains
              No. 3 plate's English note) leaves no empty ruled block
              behind in the other single-language view, whose page
              keeps its unaltered form. Bilingual texts filter to a
              non-empty result in every view, as before. */}
          {item.plateTextAbove && htmlParasByLang(item.plateTextAbove, ctx.capLang) && (
            <div className="bk-quiet bk-quiet-plate">
              <div className="bk-quiet-rule" />
              <div className="bk-quiet-html" dangerouslySetInnerHTML={{ __html: htmlParasByLang(item.plateTextAbove, ctx.capLang) }} />
            </div>
          )}
          {/* A plate page may open with the previous plate's caption
              (her direction, 2026-12-02: the Remains No. 1 bleed
              spread prints no caption on the picture, so its caption
              — the work's own words, then the medium line — stands
              here, at the head of the No. 2 plate page, in the book's
              ordinary caption setting; No. 2's own caption stands
              under its picture as usual). */}
          {spec.leadCaptionItem && (
            <div className="bk-caption bk-caption-lead">
              {captionBody(spec.leadCaptionItem, false)}
            </div>
          )}
          <div className="bk-plate-frame">
            <EdBookImage ctx={ctx} src={item.image_url} fallback={item.fallback_image_url} alt={item.title} />
          </div>
          {!isRoadNewYork && !fullBleedPlate && (
            <div className={frameCaptionCls}>
              {captionBody(item, false)}
              {facingItem && captionBody(facingItem, true)}
            </div>
          )}
          {!isRoadNewYork && fullBleedPlate && (
            <div className={overlayCaptionCls}>
              {captionBody(item, false)}
            </div>
          )}
          {/* And body text below the caption (the NI diptych's
              reading list, same direction): essay setting again,
              the caption itself untouched above it. */}
          {item.plateTextBelow && (
            <div className="bk-essay-text description-html" dangerouslySetInnerHTML={{ __html: readingsHeadByLang(item.plateTextBelow, ctx.capLang) }} />
          )}
          {/* Bilingual body text below the caption in the exhibition
              setting (her direction, 2026-11-23, for the Remains
              No. 3 plate): the picture stands at the head of the
              page, the caption under it, and the text under the
              caption — the Breakfast Residuals exhibition page's
              composition, its review blocks' own typesetting.
              English block, then Chinese block; a single-language
              view keeps only its own block. */}
          {item.plateBelowText && (
            <div className="bk-plate-belowtext">
              {ctx.capLang !== "zh" && (
                <div className="bk-plate-belowtext-en" dangerouslySetInnerHTML={{ __html: htmlParasByLang(item.plateBelowText, "en") }} />
              )}
              {ctx.capLang !== "en" && (
                <div className="bk-plate-belowtext-zh" dangerouslySetInnerHTML={{ __html: htmlParasByLang(item.plateBelowText, "zh") }} />
              )}
            </div>
          )}
          <Folio number={number} tag={`${b.title} | ${chapter.title}`} lang={ctx.capLang} tagEn={chapter.titleEn ?? chapter.title} tagZh={chapter.titleZh} />
        </Page>
      );
    }

    case "plateGrid": {
      const { chapter, entries } = spec;
      return (
        <Page id={pageId} side={side} bg={bg} ctl={ctlAll} className={`bk-plate-page${bgImgCls}`}>{bgImgLayer}
          <div className={`bk-plate-grid bk-grid-${entries.length}`}>
            {entries.map(({ item }) => (
              <div className="bk-grid-cell" key={item.image_url}>
                <div className="bk-grid-frame">
                  <EdBookImage ctx={ctx} src={item.image_url} fallback={item.fallback_image_url} alt={item.title} />
                </div>
                {!PLATE_GRID_NO_CAPTION.has(item.image_url) && (
                  <div className="bk-grid-caption">
                    <WorkCapLines blocks={workCapBlocks(item)} capLang={ctx.capLang} joinKey={item.image_url} />
                  </div>
                )}
              </div>
            ))}
          </div>
          <Folio number={number} tag={`${b.title} | ${chapter.title}`} lang={ctx.capLang} tagEn={chapter.titleEn ?? chapter.title} tagZh={chapter.titleZh} />
        </Page>
      );
    }

    case "plateSpread": {
      // One continuous dense grid field across the whole spread (the
      // opener/bleed canvas trick): each half renders the same canvas,
      // shifted, so the journal handnotes pack both pages edge to edge.
      // Cells carry only the small title + meta caption — the plates'
      // shared boilerplate description is not repeated here.
      const { chapter, entries } = spec;
      return (
        <Page id={pageId} side={side} bg={bg} ctl={ctlAll} className={`bk-plate-spread bk-plate-spread-${spec.half}${bgImgCls}`}>{bgImgLayer}
          <div className="bk-spread-canvas">
            <div className="bk-journal-grid">
              {entries.map(({ item }) => (
                <div className="bk-journal-cell" key={item.image_url}>
                  <div className="bk-journal-frame">
                    <EdBookImage ctx={ctx} src={item.image_url} fallback={item.fallback_image_url} alt={item.title} />
                  </div>
                  <div className="bk-journal-caption">
                    <WorkCapLines blocks={workCapBlocks(item)} capLang={ctx.capLang} joinKey={item.image_url} />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <Folio number={number} tag={`${b.title} | ${chapter.title}`} lang={ctx.capLang} tagEn={chapter.titleEn ?? chapter.title} tagZh={chapter.titleZh} />
        </Page>
      );
    }

    case "bleed": {
      const { item } = spec;
      // The road chapter's bleed spreads carry their work info in
      // white at a bottom corner, no background box and no work
      // title (the chapter's no-titles rule, her directions
      // 2026-11-10) — the bottom-left of the LEFT page; the car
      // spread (#4) instead stands at the bottom-right (see
      // carSpread below).
      // Two treatments share that placement: the Thailand spread
      // prints its place and medium lines at the house caption size
      // (bk-bleed-caption-bl); the converted plate spreads (Notes
      // from the Road #13, her trial conversion, and #4) step the
      // type up (bk-bleed-caption-road). On both, the place now
      // leads as the caption's title line (her direction,
      // 2026-11-15, third pass) and the meta line follows. Other
      // bleed spreads (Pre-iPhone Era) print the shared three-line
      // work caption on their right page.
      const thailand = item.image_url === ROAD_THAILAND_SPREAD_PLATE.image_url;
      const roadSpread = spec.chapter.key === "road" && !thailand;
      // Her direction (2026-11-10, later the same evening): of the
      // converted road spreads, the car plate's (#4, San Cristóbal)
      // work info stands at the spread's BOTTOM-RIGHT corner — on
      // the right page — instead of the bottom-left. (The monkey
      // spread used the bottom-left treatment until her 2026-11-11
      // direction returned #13 to a single black page; it no longer
      // reaches this render case.)
      const carSpread = item.image_url.includes("/watercolors/47/");
      // Her direction (2026-11-11): the Remains No. 1 spread prints
      // its picture whole — fit, flush with the spread's left edge —
      // where every other bleed spread covers. It printed its full
      // caption on the right page until 2026-12-02, when she moved
      // the caption off the picture onto the next page (see
      // .bk-bleed-flush in catalog-book.css and the leadCaptionItem
      // mechanism).
      const flushSpread = item.image_url === "/remains/01/main.jpg";
      const spreadMeta = capParts(capMetaParts(item, { zhInBoth: true, dimInBoth: true }), ctx.capLang).join(" ");
      // Road spreads (her direction, 2026-11-15, third pass): the
      // place is the title, so it leads the corner caption under
      // the title rules and the meta line follows. In the Chinese
      // view the meta line is composed from the Chinese record so
      // its year survives (the standing fragment join dropped it).
      const roadPlace = roadSpread ? capPlaceOf(item) : null;
      const roadMeta = ctx.capLang === "zh" ? [capZhMetaOf(item), compactDimOf(item)].filter(Boolean).join(" ") : spreadMeta;
      // The Thailand spread's composed lines fuse place and
      // medium in one line each; the place half now takes the
      // title line, the medium half stays as the meta line.
      const thaiSegEn = (item.metaLine ?? "").split(" · ");
      const thaiSegZh = (item.metaZh ?? "").split(" · ");
      // Bilingual pairing (her direction, 2026-11-15, fourth
      // pass): the corner captions' English and Chinese title
      // lines pair on one line, as in JoinedCapLines; the road
      // spreads' meta line is already one composed line in every
      // view, so only its title lines pair. The paired road meta
      // carries bk-cap-joined so the stepped-size rule in
      // catalog-book.css keeps the bilingual size it has today.
      const roadJoined = ctx.capLang === "both" && !CAP_JOIN_EXCLUDE.has(item.image_url);
      const roadCapInner = roadJoined ? (
        <>
          {(roadPlace?.en || roadPlace?.zh) && (
            <div className="bk-caption-title product-title bk-cap-line">
              {roadPlace?.en && <span className="bk-cap-en"><em>{roadPlace.en}</em></span>}
              {roadPlace?.en && roadPlace?.zh && " "}
              {roadPlace?.zh && <span className="bk-cap-zh">{`《${roadPlace.zh}》`}</span>}
            </div>
          )}
          {roadMeta && <div className="bk-caption-meta bk-cap-joined">{roadMeta}</div>}
          {roadPlace?.restHtml && <div className="bk-caption-meta" dangerouslySetInnerHTML={{ __html: capDesc(roadPlace.restHtml, ctx.capLang) }} />}
        </>
      ) : (
        <>
          {roadPlace?.en && ctx.capLang !== "zh" && <div className="bk-caption-title product-title"><em>{roadPlace.en}</em></div>}
          {roadPlace?.zh && ctx.capLang !== "en" && <div className="bk-caption-title product-title">{`《${roadPlace.zh}》`}</div>}
          {roadMeta && <div className="bk-caption-meta">{roadMeta}</div>}
          {roadPlace?.restHtml && <div className="bk-caption-meta" dangerouslySetInnerHTML={{ __html: capDesc(roadPlace.restHtml, ctx.capLang) }} />}
        </>
      );
      return (
        <Page id={pageId} side={side} bg={bg} ctl={ctlAll} className={`bk-bleed bk-bleed-${spec.half}${flushSpread ? " bk-bleed-flush" : ""}${bgImgCls}`}>{bgImgLayer}
          <div className="bk-spread-canvas">
            <BookImage src={item.image_url} fallback={item.fallback_image_url} alt={item.title} className="bk-bleed-img" />
            {thailand && spec.half === "left" && (
              <div className="bk-bleed-caption bk-bleed-caption-bl">
                {ctx.capLang === "both" && !CAP_JOIN_EXCLUDE.has(item.image_url) ? (
                  <>
                    {(thaiSegEn[0] || thaiSegZh[0]) && (
                      <div className="bk-caption-title product-title bk-cap-line">
                        {thaiSegEn[0] && <span className="bk-cap-en"><em>{thaiSegEn[0]}</em></span>}
                        {thaiSegEn[0] && thaiSegZh[0] && " "}
                        {thaiSegZh[0] && <span className="bk-cap-zh">{`《${thaiSegZh[0]}》`}</span>}
                      </div>
                    )}
                    {(thaiSegEn.length > 1 || thaiSegZh.length > 1) && (
                      <div className="bk-caption-meta bk-cap-line">
                        {thaiSegEn.length > 1 && <span className="bk-cap-en">{thaiSegEn.slice(1).join(" ")}</span>}
                        {thaiSegEn.length > 1 && thaiSegZh.length > 1 && " "}
                        {thaiSegZh.length > 1 && <span className="bk-cap-zh">{thaiSegZh.slice(1).join(" ")}</span>}
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    {ctx.capLang !== "zh" && thaiSegEn[0] && <div className="bk-caption-title product-title"><em>{thaiSegEn[0]}</em></div>}
                    {ctx.capLang !== "en" && thaiSegZh[0] && <div className="bk-caption-title product-title">{`《${thaiSegZh[0]}》`}</div>}
                    {ctx.capLang !== "zh" && thaiSegEn.length > 1 && <div className="bk-caption-meta">{thaiSegEn.slice(1).join(" ")}</div>}
                    {ctx.capLang !== "en" && thaiSegZh.length > 1 && <div className="bk-caption-meta">{thaiSegZh.slice(1).join(" ")}</div>}
                  </>
                )}
              </div>
            )}
            {roadSpread && !carSpread && spec.half === "left" && (
              <div className="bk-bleed-caption bk-bleed-caption-road">
                {roadCapInner}
              </div>
            )}
            {roadSpread && carSpread && spec.half === "right" && (
              <div className="bk-bleed-caption bk-bleed-caption-road bk-bleed-caption-road-br">
                {roadCapInner}
              </div>
            )}
            {/* The flush spread prints no caption on the picture
                (her direction, 2026-12-02): its caption stands at
                the head of the next page — see the leadCaptionItem
                mechanism in paginate and the plate render. */}
            {!thailand && !roadSpread && !flushSpread && spec.half === "right" && (
              <div className="bk-bleed-caption">
                <WorkCapLines blocks={workCapBlocks(item)} capLang={ctx.capLang} joinKey={item.image_url} />
              </div>
            )}
          </div>
        </Page>
      );
    }

    case "meaningless": {
      // The Meaningless Work spread (her direction, 2026-11-23,
      // standing immediately behind the Still Things opener
      // spread): the verso carries her watercolor of the two jars
      // lettered "Meaningless Work Box 1 / 2", contained on the
      // pale ground of her composed artwork; the recto carries
      // Walter De Maria's March 1960 score text exactly as she set
      // it in that artwork — the score is the artwork's inscribed
      // text, so it stands in English in every view, like a
      // facsimile. Only the credit line at the verso's foot is
      // typeset, and it follows the view's language: English in
      // the English view, Chinese in the Chinese view, the pair
      // in the bilingual view. The two pictures are crops of her
      // composite, unaltered apart from the crop.
      const chapter = spec.chapter;
      const creditEn = "Watercolor by Chun Wang, 2026; words by Walter De Maria, 1960";
      const creditZh = "水彩：王淳，2026年；文字：沃尔特·德·玛利亚，1960年";
      return (
        <Page id={pageId} side={side} bg={bg} ctl={ctlAll} className={`bk-meaningless bk-meaningless-${spec.half}${bgImgCls}`}>{bgImgLayer}
          <div className="bk-meaningless-body">
            {spec.half === "left" ? (
              <>
                <img className="bk-meaningless-img bk-meaningless-painting" src="/book/stillthings/meaningless-painting.jpg" alt="Meaningless Work Box 1 and 2 — watercolor by Chun Wang" />
                <div className="bk-meaningless-credit">
                  {ctx.capLang === "zh" ? creditZh : ctx.capLang === "en" ? creditEn : (
                    <>
                      <span>{creditEn}</span>
                      <span>{creditZh}</span>
                    </>
                  )}
                </div>
              </>
            ) : (
              <img className="bk-meaningless-img bk-meaningless-text-img" src="/book/stillthings/meaningless-text.jpg" alt="Boxes for Meaningless Work — Walter De Maria, March 1960" />
            )}
          </div>
          <Folio number={number} tag={`${b.title} | ${chapter.title}`} lang={ctx.capLang} tagEn={chapter.titleEn ?? chapter.title} tagZh={chapter.titleZh} />
        </Page>
      );
    }

    case "about":
      return (
        <Page id={pageId} side={side} bg={bg} ctl={ctlAll} className={bgImgCls}>{bgImgLayer}
          <div className="bk-essay">
            {spec.chunk === 0 && (
              <div className="bk-essay-head">
                <h2 className="bk-section-title shop-title gloria-title">{stackedPair("About the Author", "关于作者", ctx.capLang)}</h2>
              </div>
            )}
            {/* One language per page (English, then Chinese): in a
                single-language view the other language's page stands
                blank. */}
            {(spec.chunk === 0 ? ctx.capLang !== "zh" : ctx.capLang !== "en") && (
              <div className="bk-essay-text bk-about-text description-html" dangerouslySetInnerHTML={{ __html: spec.chunk === 0 ? artistBioHTML("en", { birthYear: true }) : artistBioHTML("zh", { birthYear: true }) }} />
            )}
          </div>
          <Folio number={number} tag={`${b.title} | ${translations.en.catalogBook.aboutArtist} ${translations.zh.catalogBook.aboutArtist}`} lang={ctx.capLang} tagEn={translations.en.catalogBook.aboutArtist} tagZh={translations.zh.catalogBook.aboutArtist} />
        </Page>
      );

    case "collage":
      return (
        <Page id={pageId} side={side} bg={bg} ctl={ctlAll} className={bgImgCls}>{bgImgLayer}
          <div className="bk-essay">
            {spec.chunk === 0 && (
              <div className="bk-essay-head">
                <div className="bk-essay-meta sans-label">
                  {ctx.capLang === "en" ? "Collage as Method" : ctx.capLang === "zh" ? "作为方法的拼贴" : "Collage as Method 作为方法的拼贴"}
                </div>
                <h2 className="bk-section-title bk-collage-method-title shop-title gloria-title">{stackedPair("Collage as Method", "作为方法的拼贴", ctx.capLang)}</h2>
              </div>
            )}
            {spec.chunk === 0 ? (
              <div className="bk-essay-text description-html">
                {/* Draft epigraph (2026-12-01, pending her review): the
                    Aristotle line opens the essay; its Chinese
                    translation's edition is undecided. */}
                <div className="bk-collage-epigraph">
                  {ctx.capLang !== "zh" && <p>{COLLAGE_EPIGRAPH.en}</p>}
                  {ctx.capLang !== "en" && <p>{COLLAGE_EPIGRAPH.zh}</p>}
                </div>
                {ctx.capLang !== "zh" && <p>{COLLAGE_METHOD.en}</p>}
                {ctx.capLang !== "en" && <p>{COLLAGE_METHOD.zh}</p>}
              </div>
            ) : spec.chunk === 1 ? (
              <div className="bk-essay-text description-html">
                {/* The Aristotle elaboration (approved by her,
                    2026-12-01): the essay's middle page. */}
                {ctx.capLang !== "zh" && <p>{COLLAGE_ELAB.en}</p>}
                {ctx.capLang !== "en" && <p>{COLLAGE_ELAB.zh}</p>}
              </div>
            ) : (
              <div className="bk-essay-text description-html">
                {/* Draft research question (2026-12-01, pending her
                    review): the essay's closing page. */}
                {ctx.capLang !== "zh" && <p>{COLLAGE_RESEARCH_QUESTION.en}</p>}
                {ctx.capLang !== "en" && <p>{COLLAGE_RESEARCH_QUESTION.zh}</p>}
              </div>
            )}
          </div>
          <Folio number={number} tag={`${b.title} | Collage as Method 作为方法的拼贴`} lang={ctx.capLang} tagEn="Collage as Method" tagZh="作为方法的拼贴" />
        </Page>
      );

    case "exhibitions": {
      const entries = EXHIBITIONS[spec.chapter.key] ?? [];
      return (
        <Page id={pageId} side={side} bg={bg} ctl={ctlAll} className={bgImgCls}>{bgImgLayer}
          <div className="bk-eyebrow">
            {(ctx.capLang === "en"
              ? [spec.chapter.titleEn ?? spec.chapter.title]
              : ctx.capLang === "zh"
                ? [spec.chapter.titleZh]
                : [spec.chapter.titleZh, spec.chapter.titleEn ?? spec.chapter.title]
            ).filter(Boolean).join(" ")}
          </div>
          <div className="bk-exhibitions">
            <h3 className="bk-exhibitions-head shop-title">{stackedPair(CREDITS_TITLE.en, CREDITS_TITLE.zh, ctx.capLang)}</h3>
            <ul>
              {entries.map((e, i) => {
                const en = exhibitionParts(e.en);
                const zh = exhibitionParts(e.zh);
                return (
                  <li key={i}>
                    {ctx.capLang !== "zh" && (
                      <span className="bk-exhibitions-en">
                        {en.year && <strong>{en.year}</strong>}
                        {en.year ? " " : ""}
                        {en.rest}
                      </span>
                    )}
                    {ctx.capLang !== "en" && (
                      <span className="bk-exhibitions-zh">
                        {zh.year && <strong>{zh.year}</strong>}
                        {zh.year ? " " : ""}
                        {zh.rest}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
            {/* Her direction, 2026-11-10: the interview's Online Archives
                block (the Shoutout Atlanta link) is deleted; the credits
                entries above stand alone. */}
          </div>
        </Page>
      );
    }

    case "part-exhibitions": {
      // The part's consolidated exhibition & award credits (her direction,
      // 2026-11-08): the fixed list title heads the first page and the
      // part name rides in the eyebrow as the attribution; under the
      // title the part's sections stand as group heads in book order,
      // each with its entries from EXHIBITIONS, English first and
      // Chinese following, years leading each line — the same setting
      // as the per-section exhibitions pages this replaces.
      const chunks = partExhibitionChunks(spec.part);
      const groups = chunks[spec.chunk] ?? [];
      const PART_HEAD_KEY: Record<number, string> = { 2: "innerwilderness", 3: "series:unfinishedpart", 4: "series:triptych", 5: "shop" };
      const headChapter = spec.part === 1 ? undefined : chapters.find((c) => c.key === PART_HEAD_KEY[spec.part]);
      const partTitle =
        spec.part === 1
          ? { en: translations.en.catalogBook.paintingIntro, zh: translations.zh.catalogBook.paintingIntro }
          : { en: headChapter?.titleEn ?? headChapter?.title ?? "", zh: headChapter?.titleZh };
      const groupTitle = (key: string) => {
        const canon = CANONICAL_SECTION_TITLE[key];
        const ch = chapters.find((c) => c.key === key);
        return stackedPair(canon?.en ?? ch?.titleEn ?? ch?.title ?? key, canon?.zh ?? ch?.titleZh, ctx.capLang);
      };
      /** One-line section name for the website lines: EN 中文, from the
       * same canonical sources as the group heads above; a
       * single-language view keeps only its own language's name. */
      const sectionName = (key: string) => {
        const canon = CANONICAL_SECTION_TITLE[key];
        const ch = chapters.find((c) => c.key === key);
        const en = canon?.en ?? ch?.titleEn ?? ch?.title ?? key;
        const zh = canon?.zh ?? ch?.titleZh;
        if (ctx.capLang === "en") return en;
        if (ctx.capLang === "zh") return zh ?? en;
        return zh ? `${en} ${zh}` : en;
      };
      return (
        <Page id={pageId} side={side} bg={bg} ctl={ctl}>
          <div className="bk-eyebrow">
            {(ctx.capLang === "en" ? [partTitle.en] : ctx.capLang === "zh" ? [partTitle.zh] : [partTitle.zh, partTitle.en]).filter(Boolean).join(" ")}
          </div>
          <div className="bk-exhibitions">
            {spec.chunk === 0 && (
              <h3 className="bk-exhibitions-head shop-title">{stackedPair(CREDITS_TITLE.en, CREDITS_TITLE.zh, ctx.capLang)}</h3>
            )}
            {groups.map((g) => (
              <div className={`bk-exhibitions-group${g.key === "__websites__" ? " bk-exhibitions-websites" : ""}`} key={`${g.key}${g.continued ? "-cont" : ""}`}>
                {g.key === "__websites__" ? (
                  <h4 className="bk-exhibitions-subhead shop-title">
                    {ctx.capLang === "en" ? "Online Archives" : ctx.capLang === "zh" ? "线上查阅" : "线上查阅 Online Archives"}
                  </h4>
                ) : g.key === "__publications__" ? (
                  // The Publications head takes the exhibition group
                  // heads' own setting — the two languages stacked, not
                  // run together on one line — so the column's vertical
                  // rhythm matches the exhibitions column above it
                  // (her note, 2026-12-06: the line spacing read wrong
                  // against the stacked group heads).
                  <h4 className="bk-exhibitions-subhead shop-title">
                    {stackedPair(PUBLICATIONS_TITLE.en, PUBLICATIONS_TITLE.zh, ctx.capLang)}
                  </h4>
                ) : (
                  <h4 className="bk-exhibitions-subhead shop-title">{groupTitle(g.key)}</h4>
                )}
                <ul>
                  {g.entries.map((e, i) => {
                    if (e.url) {
                      return (
                        <li key={i}>
                          <span className="bk-exhibitions-en">
                            {e.nameEn
                              ? ctx.capLang === "en"
                                ? e.nameEn
                                : ctx.capLang === "zh"
                                  ? (e.nameZh ?? e.nameEn)
                                  : (<>{e.nameEn}{e.nameZh ? ` ${e.nameZh}` : ""}</>)
                              : sectionName(e.nameKey ?? "")}: {e.url}
                          </span>
                        </li>
                      );
                    }
                    const en = exhibitionParts(e.en);
                    const zh = exhibitionParts(e.zh);
                    return (
                      <li key={i}>
                        {ctx.capLang !== "zh" && (
                          <span className="bk-exhibitions-en">
                            {en.year && <strong>{en.year}</strong>}
                            {en.year ? " " : ""}
                            {en.rest}
                          </span>
                        )}
                        {ctx.capLang !== "en" && (
                          <span className="bk-exhibitions-zh">
                            {zh.year && <strong>{zh.year}</strong>}
                            {zh.year ? " " : ""}
                            {zh.rest}
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </Page>
      );
    }

    case "canva": {
      const src = `/book/canva-paintings/p${String(spec.page).padStart(2, "0")}.jpg`;
      // Facsimile p. 7 is the blue-and-white bowl painting, watercolors/08
      // in the catalog data; its caption below reads from that record.
      const lamianWork = spec.page === 7 ? watercolors.find((w) => w.id === "8") : undefined;
      // Facsimile p. 6 is the three red-brown blocks, watercolors/07 in
      // the catalog data; its caption below reads from that record.
      const fuyuWork = spec.page === 6 ? watercolors.find((w) => w.id === "7") : undefined;
      // Facsimile p. 8 is the oil, vinegar and soup painting,
      // watercolors/63 in the catalog data; its caption below reads
      // from that record.
      const youcuWork = spec.page === 8 ? watercolors.find((w) => w.id === "63") : undefined;
      // Facsimile p. 9 is the hotpot-leavings painting, watercolors/62
      // in the catalog data; its caption below reads from that record.
      const huoguoWork = spec.page === 9 ? watercolors.find((w) => w.id === "62") : undefined;
      if (CANVA_FULL_BLEED_PAGES.has(spec.page)) {
        // Full bleed like the bleed spreads: the image covers the whole
        // sheet and, as there, no folio is printed over it.
        return (
          <Page id={pageId} side={side} bg={bg} ctl={ctlAll} className={`bk-canva-page bk-canva-bleed-page${bgImgCls}`}>{bgImgLayer}
            <div className="bk-canva-bleed">
              <BookImage src={src} alt={`Paintings 2019–2026 — earlier printed edition, page ${spec.page}`} />
            </div>
          </Page>
        );
      }
      return (
        <Page id={pageId} side={side} bg={bg} ctl={ctlAll} className={`bk-canva-page${bgImgCls}`}>{bgImgLayer}
          <div className="bk-canva-frame">
            <EdBookImage ctx={ctx} src={src} alt={`Paintings 2019–2026 — earlier printed edition, page ${spec.page}`} />
          </div>
          {spec.page === 21 && (
            <div className="bk-caption">
              <div className="bk-caption-body">
                {/* Exception to the chapter's no-titles rule: this page
                    closes the Notes from the Road chapter, but the artist
                    decided Japanese Pottery KEEPS its title (2026-11-10). */}
                <WorkCapLines
                  blocks={[
                    { lang: "en", title: "Japanese Pottery", meta: "Watercolor on paper, 2025" },
                    { lang: "zh", title: "日本陶器", meta: "纸本水彩 2025年" },
                  ]}
                  capLang={ctx.capLang}
                  joinKey="canva:21"
                />
                <div
                  className="bk-caption-desc description-html"
                  dangerouslySetInnerHTML={{
                    __html:
                      ctx.capLang === "both" && !CAP_DESC_JOIN_EXCLUDE.has("canva:21")
                        ? pairDescHtml(capDesc("Japan Folk Crafts Museum, Tokyo.<br />东京，日本民艺馆。", ctx.capLang))
                        : capDesc("Japan Folk Crafts Museum, Tokyo.<br />东京，日本民艺馆。", ctx.capLang),
                  }}
                />
              </div>
            </div>
          )}
          {spec.page === 6 && fuyuWork && (
            <div className="bk-caption">
              <div className="bk-caption-body">
                {/* Third caption exception among the facsimile pages:
                    the artist named this painting 《早餐残留 其二》 and
                    confirmed it as a 2025 work (her word, 2026-11-15) —
                    facsimile pages otherwise print no caption, so the
                    title would never show. The caption reads from the
                    watercolor catalog record (watercolors/07) in the
                    three-line work-caption form of the section's
                    plates; the record carries no dimensions, so no
                    dimensions line prints. */}
                <WorkCapLines
                  blocks={[
                    { lang: "en", title: fuyuWork.title, meta: `${fuyuWork.medium}, ${fuyuWork.year}` },
                    { lang: "zh", title: fuyuWork.titleZh, meta: `${fuyuWork.mediumZh} ${fuyuWork.year}年` },
                  ]}
                  capLang={ctx.capLang}
                  joinKey="canva:6"
                />
              </div>
            </div>
          )}
          {spec.page === 7 && lamianWork && (
            <div className="bk-caption">
              <div className="bk-caption-body">
                {/* Second caption exception among the facsimile pages:
                    the artist named this painting (2026-11-11) — the
                    blue-and-white bowl is 午餐残留 其三 — so its title prints
                    here, read from the watercolor catalog record
                    (watercolors/08), as on the section's plates. */}
                <WorkCapLines
                  blocks={workCapBlocks({
                    title: lamianWork.title,
                    titleZh: lamianWork.titleZh ?? null,
                    metaLine: [lamianWork.year, lamianWork.medium].filter(Boolean).join(" "),
                    year: lamianWork.year,
                    medium: lamianWork.medium,
                    mediumZh: lamianWork.mediumZh ?? null,
                    dimensions: lamianWork.dimensions,
                    dimensionsZh: lamianWork.dimensionsZh ?? null,
                    category: "",
                    image_url: "",
                  })}
                  capLang={ctx.capLang}
                  joinKey="canva:7"
                />
              </div>
            </div>
          )}
          {spec.page === 8 && youcuWork && (
            <div className="bk-caption">
              <div className="bk-caption-body">
                {/* Caption exception among the facsimile pages, in the
                    p. 6 form: the artist identified this page as the
                    real 《油、醋、汤》 (2026-11-17) — the painting the
                    watercolors/63 image was cropped from — so the work's
                    title and info print here, read from that record;
                    the record carries no dimensions, so no dimensions
                    line prints. */}
                <WorkCapLines
                  blocks={[
                    { lang: "en", title: youcuWork.title, meta: `${youcuWork.medium}, ${youcuWork.year}` },
                    { lang: "zh", title: youcuWork.titleZh, meta: `${youcuWork.mediumZh} ${youcuWork.year}年` },
                  ]}
                  capLang={ctx.capLang}
                  joinKey="canva:8"
                />
              </div>
            </div>
          )}
          {spec.page === 9 && huoguoWork && (
            <div className="bk-caption">
              <div className="bk-caption-body">
                {/* Caption exception among the facsimile pages, in the
                    p. 6 form: the artist identified this page as the
                    real 《午餐残留 其二》 (2026-11-17) — the painting the
                    watercolors/62 image was cropped from — so the work's
                    title and info print here, read from that record;
                    the record carries no dimensions, so no dimensions
                    line prints. */}
                <WorkCapLines
                  blocks={[
                    { lang: "en", title: huoguoWork.title, meta: `${huoguoWork.medium}, ${huoguoWork.year}` },
                    { lang: "zh", title: huoguoWork.titleZh, meta: `${huoguoWork.mediumZh} ${huoguoWork.year}年` },
                  ]}
                  capLang={ctx.capLang}
                  joinKey="canva:9"
                />
              </div>
            </div>
          )}
          <Folio number={number} tag={`${b.title} | Paintings 2019–2026`} lang={ctx.capLang} tagEn="Paintings 2019–2026" />
        </Page>
      );
    }

    case "reverse-index": {
      // Set as the sample page she sent back on 2026-11-05 and ordered
      // into the book as-is: an index page proper — big title, the short
      // red rule, group heads whose hairline runs out to the right, and
      // every remainder carried by a dotted leader to the chapter it
      // lives in, right-aligned. (The "quiet text page" setting tried
      // first was rejected: too plain, and not this book.) The index runs
      // to several pages (REVERSE_INDEX_CHUNKS), the title head standing
      // on the first only; the closing footer line the sample carried was
      // struck at her word the same day.
      const splitPointer = (to: string) => {
        const m = to.match(/^([一-鿿]+)\s*(.*)$/);
        return m ? { zh: m[1], en: m[2] } : { zh: "", en: to };
      };
      // Single-language views take the pointer's own-language stretch
      // whole: a Chinese chapter name may itself carry a colon and a
      // second phrase (苏格兰高地：视域的英雄主义), which the bilingual
      // split above divides mid-name. A pointer with no Chinese in it
      // is a proper noun and stands in every view.
      const enPointer = (to: string) => to.replace(/^[\s\S]*[一-鿿]\s*/, "");
      const zhPointer = (to: string) => to.match(/^[\s\S]*[一-鿿]/)?.[0] ?? to;
      const chunkGroups = (REVERSE_INDEX_CHUNKS[spec.chunk] ?? []).map((gi) => REVERSE_INDEX.groups[gi]);
      return (
        <Page id={pageId} side={side} bg={bg} ctl={ctlAll} className={`bk-revindex-page${bgImgCls}`}>{bgImgLayer}
          <div className="bk-revindex">
            {spec.chunk === 0 && (
              <header className="bk-revindex-head">
                {ctx.capLang !== "en" && <h2 className="bk-revindex-title">{REVERSE_INDEX.titleZh}</h2>}
                {ctx.capLang !== "zh" && <div className="bk-revindex-title-en">{REVERSE_INDEX.titleEn}</div>}
                <div className="bk-revindex-rule" />
                {ctx.capLang !== "en" && <p className="bk-revindex-tagline">{REVERSE_INDEX.taglineZh}</p>}
                {ctx.capLang !== "zh" && <p className="bk-revindex-tagline-en">{REVERSE_INDEX.taglineEn}</p>}
              </header>
            )}
            {chunkGroups.map((g) => (
              <section key={g.zh} className="bk-revindex-group">
                <h3 className="bk-revindex-group-name">
                  {ctx.capLang !== "en" && <span className="bk-revindex-group-zh">{g.zh}</span>}
                  {ctx.capLang !== "zh" && <span className="bk-revindex-group-en">{g.en}</span>}
                  <span className="bk-revindex-group-line" />
                </h3>
                {g.entries.map((e) => {
                  const ptr = splitPointer(e.to);
                  return (
                    <div key={e.zh} className="bk-revindex-entry">
                      <p className="bk-revindex-phrase">
                        {ctx.capLang !== "en" && e.zh}
                        {ctx.capLang !== "zh" && <span className="bk-revindex-phrase-en">{e.en}</span>}
                      </p>
                      <span className="bk-revindex-leader" />
                      <p className="bk-revindex-to">
                        {ctx.capLang === "en" ? (
                          <span className="bk-revindex-to-en">{enPointer(e.to)}</span>
                        ) : ctx.capLang === "zh" ? (
                          zhPointer(e.to)
                        ) : (
                          <>
                            {ptr.zh}
                            {ptr.en && <span className="bk-revindex-to-en">{ptr.en}</span>}
                          </>
                        )}
                      </p>
                    </div>
                  );
                })}
              </section>
            ))}
          </div>
          <Folio number={number} tag={`${b.title} | An Index of What Remains 反向索引`} lang={ctx.capLang} tagEn="An Index of What Remains" tagZh="反向索引" />
        </Page>
      );
    }

    case "motif-index": {
      // The shop's motif index (her direction, 2026-12-09): set as an
      // index page in the reverse index's language — the same head on
      // the first page only — with one row per motif: a small picture
      // of its first shown work, the name in both languages, the cross
      // references the shop itself gives, and the work count carried
      // by a dotted leader to the right edge.
      const entries = MOTIF_INDEX_CHUNKS[spec.chunk] ?? [];
      const motifName = (id: string) => motifs.find((m) => m.id === id);
      return (
        <Page id={pageId} side={side} bg={bg} ctl={ctlAll} className={`bk-revindex-page${bgImgCls}`}>{bgImgLayer}
          <div className="bk-revindex">
            {spec.chunk === 0 && (
              <header className="bk-revindex-head">
                {ctx.capLang !== "en" && <h2 className="bk-revindex-title">母题</h2>}
                {ctx.capLang !== "zh" && <div className="bk-revindex-title-en">Motifs</div>}
                <div className="bk-revindex-rule" />
                {ctx.capLang !== "en" && <p className="bk-revindex-tagline">全店作品，按母题归档。</p>}
                {ctx.capLang !== "zh" && <p className="bk-revindex-tagline-en">Every work in the shop, filed by motif.</p>}
              </header>
            )}
            <div className={spec.chunk === 0 ? "bk-motifindex-list" : "bk-motifindex-list bk-motifindex-list-cont"}>
              {entries.map(({ motif, count, thumb }) => (
                <div key={motif.id} className="bk-motifindex-entry">
                  {thumb && <BookImage src={thumb} alt="" className="bk-motifindex-thumb" />}
                  <div className="bk-motifindex-main">
                    <p className="bk-motifindex-name">
                      {ctx.capLang !== "en" && <span className="bk-motifindex-name-zh">{motif.nameZh}</span>}
                      {ctx.capLang !== "zh" && <span className="bk-motifindex-name-en">{motif.nameEn}</span>}
                    </p>
                    {motif.seeAlso.length > 0 && (
                      <p className="bk-motifindex-seealso">
                        {ctx.capLang !== "zh" && <span>See also: {motif.seeAlso.map((id) => motifName(id)?.nameEn ?? id).join(", ")}</span>}
                        {ctx.capLang === "both" && <span className="bk-motifindex-seealso-sep"> </span>}
                        {ctx.capLang !== "en" && <span>参见：{motif.seeAlso.map((id) => motifName(id)?.nameZh ?? id).join("、")}</span>}
                      </p>
                    )}
                  </div>
                  <span className="bk-revindex-leader" />
                  <p className="bk-motifindex-count">
                    {ctx.capLang !== "zh" && <span>{count} works</span>}
                    {ctx.capLang === "both" && <br />}
                    {ctx.capLang !== "en" && <span>{count} 件</span>}
                  </p>
                </div>
              ))}
            </div>
          </div>
          <Folio number={number} tag={`${b.title} | Motifs 母题`} lang={ctx.capLang} tagEn="Motifs" tagZh="母题" />
        </Page>
      );
    }

    case "spirit-sources": {
      // The Spirit chapter's research sources (draft page, 2026-12-01,
      // pending her review): one line per background text, transcribed
      // from the credit lines in spiritBackgrounds.ts. Set as a quiet
      // essay page under a small head; each view shows its own language.
      const { chapter } = spec;
      return (
        <Page id={pageId} side={side} bg={bg} ctl={ctlAll} className={bgImgCls}>{bgImgLayer}
          <div className="bk-essay">
            <div className="bk-essay-head">
              <div className="bk-essay-meta sans-label">
                {ctx.capLang === "en" ? "In the Spirit of the 21st Century" : ctx.capLang === "zh" ? "21世纪精神" : "In the Spirit of the 21st Century 21世纪精神"}
              </div>
              <h2 className="bk-section-title shop-title">{stackedPair("Research Sources", "研究来源", ctx.capLang)}</h2>
            </div>
            <div className="bk-essay-text description-html">
              {SPIRIT_SOURCES.map((s, i) => (
                <p key={i} className="bk-source-line">{ctx.capLang === "zh" ? s.zh : ctx.capLang === "en" ? s.en : <>{s.en}<br />{s.zh}</>}</p>
              ))}
            </div>
          </div>
          <Folio number={number} tag={`${b.title} | ${chapter.title}`} lang={ctx.capLang} tagEn={chapter.titleEn ?? chapter.title} tagZh={chapter.titleZh} />
        </Page>
      );
    }

    case "closing": {
      // The closing spread (draft, 2026-12-01, pending her review):
      // verso — the research question and its three dialogues, Chinese
      // primary with the English a faithful translation below it;
      // recto — the references. Each single-language view shows only
      // its own language.
      const left = spec.half === "left";
      return (
        <Page id={pageId} side={side} bg={bg} ctl={ctlAll} className={bgImgCls}>{bgImgLayer}
          <div className="bk-essay">
            <div className="bk-essay-head">
              <div className="bk-essay-meta sans-label">
                {left
                  ? ctx.capLang === "en" ? "The Research Question" : ctx.capLang === "zh" ? "研究问题" : "The Research Question 研究问题"
                  : ctx.capLang === "en" ? "References" : ctx.capLang === "zh" ? "参考文献" : "References 参考文献"}
              </div>
              <h2 className="bk-section-title shop-title">{left ? stackedPair("The Research Question", "研究问题", ctx.capLang) : stackedPair("References", "参考文献", ctx.capLang)}</h2>
            </div>
            {left ? (
              <div className="bk-essay-text description-html">
                {ctx.capLang !== "en" && <p className="bk-closing-question">{CLOSING_QUESTION.zh}</p>}
                {ctx.capLang !== "en" && CLOSING_DIALOGUE.map((d, i) => <p key={i}>{d.zh}</p>)}
                {ctx.capLang !== "zh" && <p className="bk-closing-question">{CLOSING_QUESTION.en}</p>}
                {ctx.capLang !== "zh" && CLOSING_DIALOGUE.map((d, i) => <p key={i}>{d.en}</p>)}
              </div>
            ) : (
              <div className="bk-essay-text description-html">
                {ctx.capLang !== "en" && CLOSING_REFS.map((r, i) => <p key={i} className="bk-source-line">{r.zh}</p>)}
                {ctx.capLang !== "zh" && CLOSING_REFS.map((r, i) => <p key={i} className="bk-source-line">{r.en}</p>)}
              </div>
            )}
          </div>
          <Folio number={number} tag={`${b.title} | ${left ? "The Research Question 研究问题" : "References 参考文献"}`} lang={ctx.capLang} tagEn={left ? "The Research Question" : "References"} tagZh={left ? "研究问题" : "参考文献"} />
        </Page>
      );
    }

    case "motto": {
      // A quiet page (her direction, 2026-11-09): one text alone on a
      // white page, set small in the treatment of the old book's p. 30 —
      // see the .bk-quiet styles. The Spirit chapter carries two: its
      // former epigraph after the opener (SPIRIT_QUIET_TEXT) and its
      // bridge sentence closing the chapter (SPIRIT_BRIDGE_TEXT).
      const { chapter } = spec;
      // Her direction, 2026-11-13: on the Negotiated Intelligence
      // cover-story page, the Chinese text's final sentence is kept
      // whole on one line (a non-breaking tail), so its closing
      // characters never sit alone on the last line. Typesetting
      // only — the text itself is untouched.
      const enText = spec.text.en;
      const zhText = spec.text.zh;
      const tailCut = chapter.key === "series:negotiated" ? zhText.indexOf("财富的榨取") : -1;
      // Her direction, 2026-11-13 (later the same day): on this page
      // the mission sentence stands on a row by itself in both
      // languages — a break before it and a break after the colon
      // that ends it, so the list it introduces starts on the next
      // row. Typesetting only — the texts themselves are untouched.
      const enRowStart = chapter.key === "series:negotiated" ? enText.indexOf("The shinier") : -1;
      const enRowEndMark = "underneath it:";
      const enRowEnd = enRowStart > 0 ? enText.indexOf(enRowEndMark) : -1;
      const enNode = enRowEnd > enRowStart ? (
        <>{enText.slice(0, enRowStart)}<br />{enText.slice(enRowStart, enRowEnd + enRowEndMark.length)}<br />{enText.slice(enRowEnd + enRowEndMark.length)}</>
      ) : enText;
      const zhRowStart = chapter.key === "series:negotiated" ? zhText.indexOf("使命看上去") : -1;
      const zhRowEndMark = "什么：";
      const zhRowEnd = zhRowStart > 0 ? zhText.indexOf(zhRowEndMark) : -1;
      const zhNode = zhRowEnd > zhRowStart && tailCut > zhRowEnd ? (
        <>{zhText.slice(0, zhRowStart)}<br />{zhText.slice(zhRowStart, zhRowEnd + zhRowEndMark.length)}<br />{zhText.slice(zhRowEnd + zhRowEndMark.length, tailCut)}<span className="bk-nowrap-tail">{zhText.slice(tailCut)}</span></>
      ) : tailCut > 0 ? (<>{zhText.slice(0, tailCut)}<span className="bk-nowrap-tail">{zhText.slice(tailCut)}</span></>) : zhText;
      // Proposal (2026-11-24, PR #405): the black statement-page
      // design she picked out at the Remains statement pages (book
      // pp. 24–25) — a black field (full bleed since the follow-up
      // on PR #406; first set as a rounded-corner panel), the text
      // set large and tight in Aileron ExtraBold, white — tried on the
      // Spirit chapter's two motto pages, the two pages whose single
      // short statements already stand alone. Texts untouched; the NI
      // cover-story motto keeps the quiet setting. The chapter's
      // opening motto has since moved to the front of the book (her
      // direction, later the same day); it keeps this treatment there.
      if (chapter.key === "spirit" || spec.keySuffix === "front") {
        // The copy at the front of the book (keySuffix "front", her
        // direction 2026-11-24) prints no folio: the front-matter
        // pages around it — title, colophon, contents — print none,
        // and a chapter name in its footer would mislabel the book's
        // opening statement as a chapter page. The chapter's own
        // bridge motto keeps its folio as before.
        const frontCopy = spec.keySuffix === "front";
        return (
          <Page id={pageId} side={side} bg={bg} ctl={ctlAll} className={`bk-motto-page bk-motto-stmt${bgImgCls}`}>{bgImgLayer}
            <div className="bk-stmt-panel">
              {ctx.capLang !== "zh" && <p className="bk-stmt-p">{enNode}</p>}
              {ctx.capLang !== "en" && <p className="bk-stmt-p">{zhNode}</p>}
            </div>
            {!frontCopy && <Folio number={number} tag={`${b.title} | ${chapter.title}`} lang={ctx.capLang} tagEn={chapter.titleEn ?? chapter.title} tagZh={chapter.titleZh} />}
          </Page>
        );
      }
      return (
        <Page id={pageId} side={side} bg={bg} ctl={ctlAll} className={`bk-motto-page${bgImgCls}`}>{bgImgLayer}
          <div className="bk-quiet">
            <div className="bk-quiet-rule" />
            {ctx.capLang !== "zh" && <p className="bk-quiet-p">{enNode}</p>}
            {ctx.capLang !== "en" && <p className="bk-quiet-p">{zhNode}</p>}
          </div>
          <Folio number={number} tag={`${b.title} | ${chapter.title}`} lang={ctx.capLang} tagEn={chapter.titleEn ?? chapter.title} tagZh={chapter.titleZh} />
        </Page>
      );
    }

    case "timeline":
      // Front matter: like the title, colophon and contents pages,
      // the timeline prints no folio.
      return (
        <Page id={pageId} side={side} bg={bg} ctl={ctlAll} className={`bk-timeline-page${bgImgCls}`}>{bgImgLayer}
          <TimelineView half={spec.half} lang={ctx.capLang} pages={pages} />
        </Page>
      );

    case "blank":
      return <Page id={pageId} side={side} bg={bg} ctl={ctlAll} />;
  }
}

// ── Page ──────────────────────────────────────────────────────────────────────
type Sheet = { key: string; side: Side; node: ReactNode };

/** Groups sheets into what you see when the book lies open: covers alone, everything else as verso|recto spreads. */
function toSpreads(sheets: Sheet[]): (Sheet | null)[][] {
  const rows: (Sheet | null)[][] = [];
  for (const sheet of sheets) {
    const last = rows[rows.length - 1];
    if (sheet.side === "single") rows.push([sheet]);
    else if (sheet.side === "verso") rows.push([sheet]);
    else if (last && last.length === 1 && last[0]?.side === "verso") last.push(sheet);
    else rows.push([null, sheet]);
  }
  return rows.map((row) => (row.length === 1 && row[0]?.side === "verso" ? [row[0], null] : row));
}

async function waitForAssets(root: HTMLElement) {
  await document.fonts.ready;
  // A few passes: a failed image may swap to its fallback src after the first round settles.
  for (let pass = 0; pass < 3; pass++) {
    const pending = Array.from(root.querySelectorAll("img")).filter((img) => !img.complete);
    if (pending.length === 0) return;
    await Promise.all(
      pending.map(
        (img) =>
          new Promise<void>((resolve) => {
            img.addEventListener("load", () => resolve(), { once: true });
            img.addEventListener("error", () => resolve(), { once: true });
          }),
      ),
    );
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
}


// ── Book model ─────────────────────────────────────────────────────────────
// The book's chapters, page contents and pagination, built once: the book
// page lays the volume out from this model.

function useBookModel(args: {
  editMode: boolean;
  capLang: CapLang;
  textEdits: Record<string, string>;
  pageBgEdits: Record<string, PageBgValue | "global">;
  pageBgFor: BookContext["pageBgFor"];
  setPageBg: BookContext["setPageBg"];
  bgImgEdits: Record<string, PageBgImage | null>;
  bgImgFor: BookContext["bgImgFor"];
  setBgImg: BookContext["setBgImg"];
  openBgImagePanel: BookContext["openBgImagePanel"];
  startEyedrop: BookContext["startEyedrop"];
  openEditor: BookContext["openEditor"];
  imgEdits: Record<string, ImgEdit>;
  imgEditFor: BookContext["imgEditFor"];
  setImgEdit: BookContext["setImgEdit"];
  imgSel: string | null;
  selectImg: BookContext["selectImg"];
}): { ctx: BookContext; pages: InteriorPage[] } {
  const { editMode, capLang, textEdits, pageBgEdits, pageBgFor, setPageBg, bgImgEdits, bgImgFor, setBgImg, openBgImagePanel, startEyedrop, openEditor, imgEdits, imgEditFor, setImgEdit, imgSel, selectImg } = args;
  const t = translations.en;
  const ctx = useMemo<BookContext>(() => {
    let plate = 0;
    // The book is one bilingual edition (print-book rule): English first, Chinese immediately
    // after, everywhere. Nothing in the book waits on the site language toggle.
    const sectionsEn = getCombinedCatalogSections("", "en");
    const sectionsZh = getCombinedCatalogSections("", "zh");
    const descOf = (list: CatalogSection[], key: CatalogSectionKey) => list.find((x) => x.key === key)?.descriptionHtml || "";
    const asParas = (html: string) =>
      html.includes("<p") ? html : html.split(/\n\s*\n/).filter(Boolean).map((p) => `<p>${p.trim()}</p>`).join("");
    const bilingualDesc = (key: CatalogSectionKey) => {
      const en = descOf(sectionsEn, key);
      const zh = descOf(sectionsZh, key);
      return asParas(en && zh && en !== zh ? en + "\n\n" + zh : en || zh);
    };
    const bilingualTitle = (en: string, zh: string) => (en === zh ? en : `${en} ${zh}`);
    const catalogChapters: Chapter[] = getCombinedCatalogSections("", "en")
      .filter((s) => s.items.length > 0)
      .map((s, i) => ({
        key: s.key,
        number: i + 1,
        title: bilingualTitle(s.key === "shop" ? "Slightly Useful Objects" : CHAPTER_TITLE[s.key](translations.en), s.key === "shop" ? "微用之物" : CHAPTER_TITLE[s.key](translations.zh)),
        titleEn: s.key === "shop" ? "Slightly Useful Objects" : CHAPTER_TITLE[s.key](translations.en),
        titleZh: s.key === "shop" ? "微用之物" : CHAPTER_TITLE[s.key](translations.zh),
        partHead: s.key === "shop",
        // Sections without an essay of their own fall back to the copy the site already uses for them.
        descriptionHtml:
          s.key === "remains"
            ? t.catalogBook.remainsEssayBody.map((p) => `<p>${p}</p>`).join("")
            : s.key === "photography"
              ? bilingualDesc("photography") +
                `<p>El Otro, El Mismo</p>` +
                t.catalogBook.elOtroEssayBody.map((p) => `<p>${p}</p>`).join("")
              : bilingualDesc(s.key) ||
                (s.key === "watercolor"
                  ? `<p>${translations.en.watercolorCatalog.noteText}</p><p>${translations.zh.watercolorCatalog.noteText}</p>`
                  : s.key === "shop"
                    ? `<p>${translations.en.hero.description}</p><p>${translations.zh.hero.description}</p>`
                    : ""),
        items: s.items.map((item, ii) => {
          // The Remains plates' book titles (her direction,
          // 2026-12-02): the work's own words, transcribed from the
          // lettering inside the painting, stand in the title
          // line's place — see REMAINS_IMAGE_LINES. The numbered
          // names survive only in the shop's records.
          const imageLine = s.key === "remains" ? REMAINS_IMAGE_LINES[ii] : undefined;
          // No "Untitled" fallback (her rule, 2026-11-10: the book never
          // prints "Untitled" as a work name) — a work without a title
          // keeps its empty title, and the plate renderer opens its
          // caption with the meta line instead.
          // Remains No. 3 (the limousine painting) carries her
          // bilingual text below its picture, under the caption, in
          // the exhibition text setting (her direction, 2026-11-23:
          // first set above the picture in English only, then moved
          // below it and given her own Chinese rendering).
          const plateBelow =
            s.key === "remains" && ii === 2 ? REMAINS_LIMO_TEXT : undefined;
          return {
            item: {
              ...item,
              ...(imageLine ? { title: imageLine.en, titleZh: imageLine.zh, titlePlain: true } : {}),
              ...(plateBelow ? { plateBelowText: plateBelow } : {}),
            },
            plate: ++plate,
          };
        }),
        years: yearRange(s.items.map((item) => item.year)),
      }));
    // Series sections that complete the outline but have no catalog plates yet
    // (Visions in Ceramics, the Screen & Archive and Live chapters),
    // merged with the catalog chapters in the book outline's order.
    const seriesChapters: Chapter[] = BOOK_SERIES.filter((s) => !s.mergedInto).map((s) => ({
      key: `series:${s.id}`,
      number: 0,
      title: !s.titleZh || s.titleEn === s.titleZh ? s.titleEn : `${s.titleEn} ${s.titleZh}`,
      titleEn: s.titleEn,
      titleZh: s.titleZh,
      descriptionHtml: "",
      items: (SERIES_PLATES[s.id] ?? []).map((item) => ({ item, plate: 0 })),
      years: s.years,
      seriesOnly: true,
      partIntro: !!s.partIntro,
      partHead: !!s.partIntro,
    }));
    // The watercolor catalog dissolves into its three named series (her call:
    // no "Visions in Watercolor" umbrella chapter). Plates split from the
    // watercolor catalog by each record's own series field (I / II / IV) —
    // never by title: titles change at her word, and a title-keyed split
    // silently dropped renamed plates (the Lunch / Breakfast Residuals
    // renames of 2026-12-07; her direction the same day: route by a stable
    // key — the record's series field, its id, its picture — so a rename
    // can never drop or displace a plate again). The texts live in
    // BOOK_SERIES.
    const wcChapter = catalogChapters.find((ch) => ch.key === "watercolor");
    const wcSplit = (id: string, titleEn: string, titleZh: string, series: string): Chapter => {
      const items = (wcChapter?.items ?? []).filter(({ item }) => item.series === series);
      return { key: id, number: 0, title: `${titleEn} ${titleZh}`, titleEn, titleZh, descriptionHtml: "", items, years: yearRange(items.map(({ item }) => item.year)), seriesTextId: id };
    };
    const splitChapters: Chapter[] = [
      wcSplit("residuals", "Residuals", "残留", "I"),
      wcSplit("stillthings", "Still Things", "静物", "II"),
      wcSplit("road", "Notes from the Road", "行旅拾记", "IV"),
    ];
    // Her review (2026-11-08): the Forms Before Dissolving exhibition
    // poster plate and the Residuals #2 and #3 plates are deleted from
    // the book (the works stay in the watercolor catalog). The plates
    // open with Residuals #1, then the newly added Lunch Residuals No.1; the
    // rest keep their catalog order. (Order revised 2026-11-09,
    // superseding her 2026-11-04 direction: the chapter's essay IS the
    // Forms Before Dissolving exhibition review of the Breakfast
    // Residuals works, so Residuals #1 leads the plates and stands
    // immediately after its review, with no other work between.
    // Placement revised again 2026-11-11: #1 now stands immediately
    // BEFORE its review — see the pagination notes.)
    const residualsChapter = splitChapters.find((ch) => ch.key === "residuals");
    if (residualsChapter) {
      // Her rename (2026-11-16): the lead plate's title is now
      // "Breakfast Residuals" — the title the old title-prefix split
      // keyed on is gone, so the plate is admitted explicitly, by
      // its picture, in its catalog position ahead of the chapter's
      // other plates. (The split now keys on the record's series
      // field and routes it anyway; this stays as the guarantee of
      // its lead position.) The plate's place in the chapter (lead,
      // closing pair with its exhibition view) is unchanged.
      const breakfastItem = (wcChapter?.items ?? []).find(({ item }) => item.image_url.includes("/watercolors/01/main.jpg"));
      if (breakfastItem && !residualsChapter.items.includes(breakfastItem)) {
        residualsChapter.items = [breakfastItem, ...residualsChapter.items];
      }
      // Her rename (2026-12-07): Residuals #26 is now "Lunch
      // Residuals No.1". The series split above routes it (series I);
      // the explicit admission by picture stays as a guarantee, like
      // the cake and the fermented tofu below. The lead ordering
      // below and the plate sequence (both keyed on the picture)
      // then place it as before, and the facsimile tail pages that
      // stand behind it in the plate loop (canva pp. 8–9) stand
      // again.
      const lunchOnePlate = (wcChapter?.items ?? []).find(({ item }) => item.image_url.includes("/watercolors/54/main.jpg"));
      if (lunchOnePlate && !residualsChapter.items.some(({ item }) => item.image_url.includes("/watercolors/54/main.jpg"))) {
        residualsChapter.items = [...residualsChapter.items, lunchOnePlate];
      }
      // The 2026-11-08 deletion above is keyed by picture, not by the
      // titles the two works carried that day ("Residuals #2" and
      // "Residuals #3" then; both have been renamed since — keying on
      // the title would either resurrect the plates at the next rename
      // or, worse, delete an unrelated work that took the old name).
      // The two pictures are watercolors/02 and watercolors/03; the
      // settled book (verified against the 2026-11-24 build) carries
      // neither work as a catalog plate — the hotpot painting lives on
      // facsimile p. 9, the other in the closing spread in front of
      // the Still Things title spread, on watercolors/61's picture.
      const kept = residualsChapter.items.filter(({ item }) => !item.image_url.includes("/watercolors/02/main.jpg") && !item.image_url.includes("/watercolors/03/main.jpg"));
      const byImage = (u: string) => kept.findIndex(({ item }) => item.image_url.includes(u));
      const lead: typeof kept = [];
      for (const u of ["/watercolors/01/main.jpg", "/watercolors/54/main.jpg"]) {
        const i = byImage(u);
        if (i >= 0) lead.push(kept[i]);
      }
      residualsChapter.items = [...lead, ...kept.filter(({ item }) => !item.image_url.includes("/watercolors/54/main.jpg") && !item.image_url.includes("/watercolors/01/main.jpg"))];
      // Her direction (2026-12-06): Half a Cake （半块蛋糕，
      // watercolors/24) joins the book as a catalog plate. Its
      // English title carries no "Residuals" prefix — the title is
      // her deliberate shop title, renamed from "Residuals #24" the
      // same day — so the old title-prefix split could not route
      // it; the plate is admitted and positioned here by its
      // picture, like the fermented tofu below. In the watercolor
      // catalog the work stands immediately ahead of Residuals #5,
      // so the plate keeps that position in the chapter's run.
      const cakePlate = (wcChapter?.items ?? []).find(({ item }) => item.image_url.includes("/watercolors/24/main.jpg"));
      if (cakePlate && !residualsChapter.items.some(({ item }) => item.image_url.includes("/watercolors/24/main.jpg"))) {
        const fiveIdx = residualsChapter.items.findIndex(({ item }) => item.image_url.includes("/watercolors/05/main.jpg"));
        if (fiveIdx >= 0) residualsChapter.items.splice(fiveIdx, 0, cakePlate);
        else residualsChapter.items = [...residualsChapter.items, cakePlate];
      }
      // Her direction (2026-11-16): Breakfast Residuals No. 2
      // （早餐残留 其二） joins the chapter as a catalog plate, in the
      // consecutive group behind Residuals #5 (see the plate
      // sequence). Its English title carries no "Residuals" prefix —
      // the title is her deliberate shop title and stays — so the
      // old title-prefix split could not route it; the plate is
      // pulled in here by its picture instead. Its facsimile page
      // (canva p. 6) leaves the book in the same pass, so the work
      // prints once. (The record's printInCatalog has been false
      // since 2026-11-17, so the catalog chapter never carries it
      // and this admission stands inert; the work prints in the
      // book exactly once, as the diptych that closes the chapter —
      // see RESIDUALS_TOFU_DIPTYCH in seriesPlates.ts.)
      const tofuPlate = (wcChapter?.items ?? []).find(({ item }) => item.image_url.includes("/watercolors/07/main.jpg"));
      if (tofuPlate && !residualsChapter.items.some(({ item }) => item.image_url.includes("/watercolors/07/main.jpg"))) {
        residualsChapter.items = [...residualsChapter.items, tofuPlate];
      }
      // Her direction (2026-11-10): the untitled black-and-white
      // watercolor still life she sent joins the chapter as a book-only
      // plate (see RESIDUALS_EXTRA_PLATES in seriesPlates.ts). It is
      // appended to the item list here; the chapter's plate sequence
      // (see the pagination notes) pairs it with Lunch Residuals No.1 at the
      // head of the plate run — the pair first closed the section
      // behind the #1 pair, and on 2026-11-11 she moved it to the
      // front of the section.
      residualsChapter.items = [...residualsChapter.items, ...RESIDUALS_EXTRA_PLATES.map((item) => ({ item, plate: 0 }))];
      // Her directions (2026-11-11): the Residuals #1 plate first
      // carried the installation photo she sent that evening INSTEAD
      // of the painting (the same framed painting at an angle, its
      // wall label "Breakfast Residuals, 2026" beside it, kept as the
      // book-only file /book/residuals/residuals-01-exhibition.jpg).
      // Later that evening she split it into TWO facing pages: the
      // painting itself stands on the verso with its work annotation,
      // and the installation photo stands on the recto as the
      // exhibition view — no repeated work annotation there; that
      // page carries the exhibition line and the chapter's review
      // excerpt instead (see the plate render case and the residuals
      // pagination notes). The split is book-only: the catalog work,
      // its shop image and its data stay untouched.
      residualsChapter.items = residualsChapter.items.flatMap((pair) => {
        if (!pair.item.image_url.includes("/watercolors/01/main.jpg")) return [pair];
        const exhibitionPair = {
          ...pair,
          item: {
            ...pair.item,
            image_url: "/book/residuals/residuals-01-exhibition.jpg",
            fallback_image_url: "/book/residuals/residuals-01-exhibition.jpg",
          },
        };
        return [pair, exhibitionPair];
      });
    }
    // Her direction (2026-11-08): the road chapter's plates are grouped
    // by country — Mexico first (the chapter's original run), then
    // Colombia, Thailand, Costa Rica, the United States and Norway;
    // within a country the plates keep their numeric order.
    const roadChapter = splitChapters.find((ch) => ch.key === "road");
    if (roadChapter) {
      // Her direction (2026-11-11): the San Cristóbal breakfast
      // painting (Notes from the Road #2) leaves the chapter. She
      // deleted its full-bleed spread — the version of the painting
      // printed with no work information at all ("不带作品信息
      // 那个"). The painting stays in the book at the what-remains
      // spread, whose right page carries its work credit, and the
      // work stays in the watercolor catalog.
      roadChapter.items = roadChapter.items.filter(({ item }) => !item.image_url.includes("/watercolors/45/main.jpg"));
      // The country order, keyed by picture (the works' catalog
      // numbers stand in the comments; titles are never a routing
      // key — her direction, 2026-12-07): Mexico #3, #4, #9, #14,
      // then #5, #8 (Colombia), #6, #7, #12 (Thailand), #13 (Costa
      // Rica), #10 (United States), #11 (Norway), #15 (China).
      const ROAD_COUNTRY_ORDER = [
        "/watercolors/46/main.jpg", "/watercolors/47/main.jpg", "/watercolors/53/main.jpg", "/watercolors/59/main.jpg",
        "/watercolors/49/main.jpg", "/watercolors/52/main.jpg",
        "/watercolors/50/main.jpg", "/watercolors/51/main.jpg", "/watercolors/57/main.jpg",
        "/watercolors/58/main.jpg",
        "/watercolors/55/main.jpg",
        "/watercolors/56/main.jpg",
        "/watercolors/60/main.jpg",
      ];
      const rank = (u: string) => {
        const i = ROAD_COUNTRY_ORDER.findIndex((p) => u.includes(p));
        return i === -1 ? ROAD_COUNTRY_ORDER.length : i;
      };
      roadChapter.items = [...roadChapter.items].sort((a, b) => rank(a.item.image_url) - rank(b.item.image_url));
      // Her direction (2026-11-10): Notes from the Road #9 (Oaxaca,
      // 2023) moves to the head of the section's plate sequence — the
      // first work after the opener spread and the chapter's essay
      // pages. All other plates keep the country order above.
      const nineIdx = roadChapter.items.findIndex(({ item }) => item.image_url.includes("/watercolors/53/main.jpg"));
      if (nineIdx > 0) {
        const [nine] = roadChapter.items.splice(nineIdx, 1);
        roadChapter.items.unshift(nine);
      }
      // Her direction (2026-11-11): Notes from the Road #3 (the San
      // Cristóbal churros) stands together with #9 — it moves up to
      // the second slot of the plate run, immediately after #9, so
      // the two face each other as the chapter's first plate spread;
      // the #2 breakfast spread follows them. Both plates are Mexico,
      // so the country grouping above is untouched. The tighter run
      // also absorbs the two verso-alignment blanks that stood before
      // the #2 and #4 spreads, so the book sheds those two blanks.
      const threeIdx = roadChapter.items.findIndex(({ item }) => item.image_url.includes("/watercolors/46/main.jpg"));
      if (threeIdx > 1) {
        const [three] = roadChapter.items.splice(threeIdx, 1);
        roadChapter.items.splice(1, 0, three);
      }
      // Her direction (2026-12-01): the five photographs from her
      // January 2024 Yucatán post (ROAD_MEXICO_PLATES in
      // seriesPlates.ts — the Cenote Dos Ojos photograph, then the
      // four Tulum photographs in the order of the collage she sent)
      // stand in the chapter's Mexico run, immediately behind its
      // last painting (Notes from the Road #14, Mexico City) in the
      // item list; her Yucatán note is emitted by paginate right
      // behind that painting, ahead of the photographs (her
      // direction, 2026-12-02 — see Chapter.essayAfterPlates, set
      // where the road essay chunks are built). The post's ground is Yucatán, the paintings'
      // Mexico is San Cristóbal, Oaxaca and Mexico City — the
      // pairing is by country, at her direction.
      const mxIdx = roadChapter.items.findIndex(({ item }) => item.image_url.includes("/watercolors/59/main.jpg"));
      if (mxIdx >= 0) {
        roadChapter.items.splice(mxIdx + 1, 0, ...ROAD_MEXICO_PLATES.map((item) => ({ item, plate: 0 })));
      }
      // Her direction (2026-12-01, later the same day): the Iceland
      // entry — the two photographs (ICELAND_PLATES in
      // seriesPlates.ts) and her Iceland text — leaves its first
      // position in front of the Norway plate, in the middle of the
      // chapter's watercolors, and stands here instead, immediately
      // behind the Mexico photographs: photography with photography,
      // watercolor with watercolor （摄影是摄影，水彩是水彩）. The
      // plates join the run right behind the last Mexico photograph;
      // her Yucatán note is emitted behind that photograph first, so
      // the Mexico group — painting, note, photographs — stays
      // whole, and the Iceland entry follows it: waterfall, glacier,
      // then her text, held back behind the glacier plate (see
      // Chapter.essayAfterPlates, set where the road essay chunks
      // are built).
      if (mxIdx >= 0) {
        roadChapter.items.splice(mxIdx + 1 + ROAD_MEXICO_PLATES.length, 0, ...ICELAND_PLATES.map((item) => ({ item, plate: 0 })));
      }
      // Her direction (2026-11-11): the castle-and-cake watercolor
      // (a castle keep and grey tiled roofs under a blue sky, a pink
      // strawberry drink and a pink layered cake in the foreground)
      // replaces the Beijing plate's image (Notes from the Road #15)
      // IN THE BOOK ONLY. The catalog work, its shop image
      // (/watercolors/60/main.jpg) and its data stay untouched; only
      // the picture at the plate's slot is swapped for the book-only
      // file, and the plate keeps its ORIGINAL caption — year 2025
      // and the Beijing place lines from the work's data (no title,
      // per this chapter's rule). She sent the painting in successive
      // versions that day and corrected us that they are not the same
      // painting; the file at /book/road/road-castle-cake.jpg is the
      // latest version she named («北京 再换成这张»). The slot keeps
      // its chapter-end position and its cream page (see
      // pageBackgrounds.ts).
      roadChapter.items = roadChapter.items.map((pair) =>
        pair.item.image_url.includes("/watercolors/60/main.jpg")
          ? {
              ...pair,
              item: {
                ...pair.item,
                image_url: "/book/road/road-castle-cake.jpg",
                fallback_image_url: "/book/road/road-castle-cake.jpg",
              },
            }
          : pair,
      );
      // Her direction (2026-11-11): the Notes from the Road #12 plate
      // (the Chiang Mai leaves watercolor, 2025 — green leaves and a
      // red dish, captioned "Chiang Mai, Thailand. / 泰国，清迈。") is
      // deleted from the book. The piece itself stays in the
      // watercolor catalog. The full-bleed Thailand spread earlier in
      // this chapter is a separate piece that happens to be built
      // from the same image file; it is not this plate page and stays.
      roadChapter.items = roadChapter.items.filter(({ item }) => !item.image_url.includes("/watercolors/57/"));
    }
    // Her direction (2026-11-08): the Still Things plate on
    // /watercolors/48/ — the section's last plate page — is deleted
    // from the book. The piece itself stays in the watercolor catalog
    // and keeps its place as the front cover's centre image (chosen
    // 2026-10-24); FrontCoverFace now finds it in the catalog, not in
    // this chapter.
    const stillThingsChapter = splitChapters.find((ch) => ch.key === "stillthings");
    if (stillThingsChapter) {
      stillThingsChapter.items = stillThingsChapter.items.filter(({ item }) => !item.image_url.includes("/watercolors/48/"));
    }
    // Her direction (2026-11-14, reversing her 2026-11-11 call):
    // the Still Things #8 plate on /watercolors/14/ — the pale-blue
    // draped-cloth watercolor — is restored to the book, so no
    // filter applies to it here.
    // Her direction (2026-11-17): the Still Things #17 plate on
    // /watercolors/64/ — 《台灯》, the pale-blue table-lamp watercolor,
    // folio 49 — is deleted from the book. The piece itself stays
    // in the watercolor catalog and in the shop.
    if (stillThingsChapter) {
      stillThingsChapter.items = stillThingsChapter.items.filter(({ item }) => !item.image_url.includes("/watercolors/64/"));
    }
    // The three websites stand as one big chapter (her direction,
    // 2026-11-05): a part opening, "Rooms, Scores, Decisions", then the
    // triptych in the order the IMMEMORY text itself names — first panel
    // first: IMMEMORY, Cave Dance, Negotiated Intelligence.
    // Part order (her direction, 2026-11-07): the website works move to
    // the back — Painting, Inner Wilderness, The Unfinished Archive,
    // Rooms/Scores/Decisions, Slightly Useful Objects.
    // Her direction (2026-11-08): In the Spirit of the 21st Century
    // closes Part 1 instead of opening it, and Remains moves after
    // Still Things — the part now runs Residuals, Still Things,
    // Remains, Notes from the Road, and Spirit last.
    // Her direction (2026-11-08, later): Notes from the Road moves
    // ahead of Remains — the part now runs Residuals, Still Things,
    // Notes from the Road, Remains, and Spirit last.
    const SECTION_ORDER = [
      "remains", "residuals", "stillthings", "road", "spirit",
      "innerwilderness", "deathvalley", "sahara", "highlands", "theater", "photography",
      "series:unfinishedpart", "series:unfinished", "series:google",
      "series:feedscanner", "series:artempath",
      "series:triptych", "series:immemory", "series:cavedance", "series:negotiated",
      "shop",
      "series:interview",
    ];
    // Photography, restructured at her direction (2026-10-18): the part is
    // "Inner Wilderness 内在荒原", an opening text chapter carrying the
    // landscape statement, then each series stands as its own section with
    // its own text: Death Valley, Sahara, Scottish Highlands, Theater, and
    // El Otro, El Mismo (the old mixed photography chapter) closing the part.
    // Sahara and Theater No. 2/#3 are printInCatalog=false on the site, so they
    // never reached the book through the catalog sections; they are added
    // here directly from the photography data.
    const photoParent = catalogChapters.find((ch) => ch.key === "photography");
    const photoItems = photoParent?.items ?? [];
    const yrOf = (pairs: { item: CatalogItem }[]) => {
      const ys = pairs.map(({ item }) => parseInt(item.year ?? "", 10)).filter((y) => !Number.isNaN(y));
      if (ys.length === 0) return "";
      const lo = Math.min(...ys);
      const hi = Math.max(...ys);
      return lo === hi ? `${lo}` : `${lo} – ${hi}`;
    };
    const mkPhotoItem = (workId: string): CatalogItem | null => {
      const w = photographyWorks.find((x) => x.id === workId);
      if (!w) return null;
      const tpl = photoItems[0]?.item.image_url ?? "";
      const img = tpl.includes("/photography/")
        ? tpl.replace(/\/photography\/\d+\//, `/photography/${workId.padStart(2, "0")}/`)
        : `/photography/${workId.padStart(2, "0")}/main.jpg`;
      return {
        title: w.title,
        titleZh: w.titleZh ?? null,
        metaLine: [w.year, w.medium].filter(Boolean).join(" "),
        year: w.year,
        medium: w.medium,
        mediumZh: w.mediumZh ?? null,
        dimensions: w.dimensions,
        dimensionsZh: w.dimensionsZh ?? null,
        description: w.description,
        category: "Inner Wilderness",
        image_url: img,
        fallback_image_url: img,
      };
    };
    // The photography sections are keyed by the records' pictures
    // (their catalog ids), never by words in their titles (her
    // direction, 2026-12-07 — the Scottish Highlands colon rename
    // and the Theater No. 2 / No. 3 swap of 2026-12-06 both moved
    // titles under the old substring matching). Death Valley's only
    // catalog record is photography/06 (printInCatalog false today,
    // so this list is empty, as it was under title matching; the
    // chapter's plates are the book-only DEATH_VALLEY_PLATES). The
    // Highlands are photography 01, 14, 15 and 16; the known Theater
    // photograph in the catalog sections is photography/09 (No. 1 —
    // No. 2 is added by id below, No. 3 removed at her direction).
    const dvItems = photoItems.filter((p) => p.item.image_url.includes("/photography/06/"));
    const hgItems = photoItems.filter((p) => ["/photography/01/", "/photography/14/", "/photography/15/", "/photography/16/"].some((u) => p.item.image_url.includes(u)));
    const thKnown = photoItems.filter((p) => p.item.image_url.includes("/photography/09/"));
    // Her direction (2026-12-01): the chapter's last four plates are
    // removed — Theater No. 3 (photography id 10, the New Orleans
    // drummer; titled "Theater No. 2" until the 2026-12-06 swap) and
    // the three extra plates that closed the chapter
    // (the two balcony photographs and the placeholder festival
    // photograph). The Angkor plate, the known Theater photographs
    // and Theater No. 2 (id 11) stand.
    const thItems = [...THEATER_ANGKOR_PLATE.map((item) => ({ item, plate: 0 })), ...thKnown, ...["11"].map(mkPhotoItem).filter((x): x is CatalogItem => !!x).map((item) => ({ item, plate: 0 }))];
    const saharaItem = mkPhotoItem("7");
    const usedPhoto = new Set([...dvItems, ...hgItems, ...thKnown]);
    // Her direction (2026-11-10): the puppetry photograph she sent
    // closes the El Otro, El Mismo chapter (see EL_OTRO_EXTRA_PLATES).
    const elOtroItems = [
      ...photoItems.filter((p) => !usedPhoto.has(p)),
      ...EL_OTRO_EXTRA_PLATES.map((item) => ({ item, plate: 0 })),
    ];
    const photoChapters: Chapter[] = photoParent
      ? [
          { key: "innerwilderness", number: 0, title: "Inner Wilderness 内在荒原", titleEn: "Inner Wilderness", titleZh: "内在荒原", descriptionHtml: "", years: "2017 – 2025", items: [], seriesTextId: "innerwilderness", partHead: true },
          { key: "deathvalley", number: 0, title: "Reflections in the Death Valley 死亡谷倒影", titleEn: "Reflections in the Death Valley", titleZh: "死亡谷倒影", descriptionHtml: "", years: yrOf(dvItems), items: [...dvItems, ...DEATH_VALLEY_PLATES.map((item) => ({ item, plate: 0 }))], seriesTextId: "deathvalley" },
          // Her direction (2026-11-11): the Marrakech plate and the
          // section's black title plate swap places — the Marrakech
          // plate leads the chapter's plates, the title plate follows.
          // Captions and page backgrounds key on the image path, so
          // both travel with their plate.
          { key: "sahara", number: 0, title: "Sahara from 6 to 10: An Archive 撒哈拉晚六时至早十时", titleEn: "Sahara from 6 to 10: An Archive", titleZh: "撒哈拉晚六时至早十时", descriptionHtml: "", years: saharaItem?.year ?? "", items: [...SAHARA_EXTRA_PLATES.map((item) => ({ item, plate: 0 })), ...(saharaItem ? [{ item: saharaItem, plate: 0 }] : []), ...SAHARA_SHEET_PLATES.map((item) => ({ item, plate: 0 }))], seriesTextId: "sahara" },
          { key: "highlands", number: 0, title: "Scottish Highlands: Heroism of the Vista 苏格兰高地：视域的英雄主义", titleEn: "Scottish Highlands: Heroism of the Vista", titleZh: "苏格兰高地：视域的英雄主义", descriptionHtml: "", years: yrOf(hgItems), items: hgItems, seriesTextId: "highlands" },
          { key: "theater", number: 0, title: "Theater 剧院", titleEn: "Theater", titleZh: "剧院", descriptionHtml: "", years: yrOf(thItems), items: thItems, seriesTextId: "theater" },
          { ...photoParent, title: "El Otro, El Mismo 另一个，同一个", titleEn: "El Otro, El Mismo", titleZh: "另一个，同一个", descriptionHtml: "", years: yrOf(elOtroItems), items: elOtroItems },
        ]
      : [];
    // Her direction (2026-11-10): in the Theater section, the
    // Paris plate (photography id 11, titled "Theater No. 2" since the
    // 2026-12-06 #2/#3 title swap) moves to immediately after
    // Theater No. 1, so the run starts #1, #2, then the remaining plates in their current
    // relative order. Caption and background key travel with the work
    // (backgrounds key on the image path, not the sequence).
    const theaterChapter = photoChapters.find((ch) => ch.key === "theater");
    if (theaterChapter) {
      const t2 = theaterChapter.items.findIndex(({ item }) => item.image_url.includes("/photography/11/"));
      const t1 = theaterChapter.items.findIndex(({ item }) => item.image_url.includes("/photography/09/"));
      if (t2 >= 0 && t1 >= 0 && t2 !== t1 + 1) {
        const [moved] = theaterChapter.items.splice(t2, 1);
        const t1After = theaterChapter.items.findIndex(({ item }) => item.image_url.includes("/photography/09/"));
        theaterChapter.items.splice(t1After + 1, 0, moved);
      }
    }
    const byChapterKey = new Map([...catalogChapters, ...photoChapters, ...seriesChapters, ...splitChapters].map((ch) => [ch.key, ch]));
    let chapterNo = 0;
    const chapters = SECTION_ORDER.map((k) => byChapterKey.get(k))
      .filter((ch): ch is Chapter => !!ch)
      .map((ch) => (ch.partIntro ? { ...ch, number: 0 } : { ...ch, number: ++chapterNo }));
    // Her direction (2026-11-06): no chapter carries a year — openers and
    // essay heads print number and title only. (Asked first for the
    // Spirit chapter, then extended to all chapters the same evening.)
    for (const ch of chapters) ch.years = "";
    // Slightly Useful Objects opens the shop chapter (Visions in Ceramics is
    // merged into it): the artist's Instagram images go ahead of the shop
    // catalog plates, in the order registered in SERIES_PLATES.shop.
    const suoChapter = chapters.find((ch) => ch.key === "shop");
    if (suoChapter) {
      suoChapter.items = [
        ...(SERIES_PLATES.shop ?? []).map((item) => ({ item, plate: 0 })),
        ...suoChapter.items,
      ];
      // Her direction (2026-12-01, later the same day): Mundane
      // Details of Life (2018) opens the chapter — 「放在章首」 —
      // standing ahead of her introduction as the chapter's lead
      // plate, the plate on the verso facing the introduction's
      // recto (see SUO_LEAD_PLATE in seriesPlates.ts and the
      // leadPlate emission in paginate()).
      suoChapter.leadPlate = SUO_LEAD_PLATE;
    }
    // Her direction (2026-11-14): the two exhibition photographs she
    // sent that day close the In the Spirit of the 21st Century
    // chapter's plate run — they are unanchored, so they follow the
    // chapter's essay and its four anchored paintings, standing last
    // before the bridge sentence that closes the chapter (see
    // SPIRIT_EXHIBITION_PLATES in seriesPlates.ts).
    const spiritChapter = chapters.find((ch) => ch.key === "spirit");
    if (spiritChapter) {
      spiritChapter.items = [
        ...spiritChapter.items,
        ...SPIRIT_EXHIBITION_PLATES.map((item) => ({ item, plate: 0 })),
      ];
    }
    // Her direction (2026-12-01): the Anahuacalli Museum photograph
    // from the shop Remains packet page's Provenance section joins
    // the book, leading the Remains chapter's plates — it stands
    // immediately after the chapter's essay, ahead of No. 1, the
    // way the Marrakech photograph leads the Sahara plates (see
    // REMAINS_PROVENANCE_PLATES in seriesPlates.ts). No. 1's bleed
    // spread keeps its own verso guard, so the spread alignment
    // behind this plate is unchanged.
    const remainsChapter = chapters.find((ch) => ch.key === "remains");
    if (remainsChapter) {
      remainsChapter.items = [
        ...REMAINS_PROVENANCE_PLATES.map((item) => ({ item, plate: 0 })),
        ...remainsChapter.items,
      ];
    }
    // Plates are numbered in book order across the whole volume.
    let plateSeq = 0;
    for (const ch of chapters) ch.items = ch.items.map(({ item }) => ({ item, plate: ++plateSeq }));

    // Essay layout rule: English gets its own pages, Chinese gets its own pages.
    // The two languages never share an essay page, so the book does not read like a translation.
    // Editor: every paragraph carries the id of the source text it came from (see api/book-pr.js).
    const txParas = (field: "prefaceBody" | "paintingIntroBody" | "remainsEssayBody" | "elOtroEssayBody"): ParaItem[] =>
      translations.en.catalogBook[field].map((p, i) => ({ text: textEdits[`tx:${field}:${i}`] ?? p, edit: `tx:${field}:${i}` }));
    const fieldText = (key: CatalogSectionKey, which: "en" | "zh") =>
      textEdits[`field:${key}:${which}`] ?? descOf(which === "en" ? sectionsEn : sectionsZh, key);
    const fieldTexts: Record<string, string> = {};
    for (const key of ["spirit", "watercolor"] as const) {
      fieldTexts[`field:${key}:en`] = fieldText(key, "en");
      fieldTexts[`field:${key}:zh`] = fieldText(key, "zh");
    }
    fieldTexts["tx:watercolorNote:en"] = textEdits["tx:watercolorNote:en"] ?? translations.en.watercolorCatalog.noteText;
    fieldTexts["tx:watercolorNote:zh"] = textEdits["tx:watercolorNote:zh"] ?? translations.zh.watercolorCatalog.noteText;
    fieldTexts["tx:heroDesc:en"] = textEdits["tx:heroDesc:en"] ?? translations.en.hero.description;
    fieldTexts["tx:heroDesc:zh"] = textEdits["tx:heroDesc:zh"] ?? translations.zh.hero.description;
    const pBlocks = (html: string) => html.match(/<p[^>]*>[\s\S]*?<\/p>/g) ?? (html ? [html] : []);
    const fieldItems = (key: CatalogSectionKey, which: "en" | "zh"): EssayItem[] =>
      pBlocks(asParas(fieldText(key, which))).map((html) => ({ html, edit: `field:${key}:${which}` }));
    const paraItems = (paras: ParaItem[]): EssayItem[] => paras.map((p) => ({ html: `<p>${p.text}</p>`, edit: p.edit }));
    // Essay page budgets, calibrated to the two-column measure the essay
    // renderer now uses for long pages (her direction, 2026-11-07, after
    // Kim Hastreiter's STUFF: dense text pages against the book's quiet
    // ones). First pass (budgets 2200/1300) still left the lower half of
    // text pages empty, so the budgets were re-measured in a faithful
    // render harness (real CSS, real texts, checked against her preview
    // screenshots): EN 2800, CN 1400, with thicker headSeed so first
    // pages keep clear of the foot, and the two-column switch lowered
    // to pages over 450 chars — a many-short-paragraphs page overflows
    // the narrow single column long before it fills a two-column page.
    // Preface and painting-intro pages keep their own smaller
    // chunkParas budgets: they are the quiet pole.
    const langChunks = (en: EssayItem[], zh: EssayItem[]): EssayChunk[] => {
      const all = [
        ...chunkItems(en, 2800, { overhead: 14, brCost: 48, headSeed: 330 }).map((items) => ({ lang: "en" as const, items })),
        ...chunkItems(zh, 1400, { overhead: 15, brCost: 24, headSeed: 230 }).map((items) => ({ lang: "zh" as const, items })),
      ];
      return all.length > 0 ? all : [{ lang: "en", items: [] }];
    };
    const essayChunks: Record<string, EssayChunk[]> = {};
    for (const chapter of chapters) {
      if (chapter.key.startsWith("series:")) {
        const s = BOOK_SERIES.find((x) => `series:${x.id}` === chapter.key);
        const enT = (s && (textEdits[`series:${s.id}:en`] ?? s.textEn)) || "";
        const zhT = (s && (textEdits[`series:${s.id}:zh`] ?? s.textZh)) || "";
        if (s) {
          fieldTexts[`series:${s.id}:en`] = enT;
          fieldTexts[`series:${s.id}:zh`] = zhT;
        }
        const anchors = s ? SERIES_PLATE_ANCHORS[s.id] : undefined;
        if (s && anchors && enT && zhT) {
          // Illustrated long-text chapter: plates anchored inside the
          // text flow (see SERIES_PLATE_ANCHORS / plateBreaks). The text
          // itself runs as language blocks, English first, then Chinese
          // (her direction, 2026-11-07, replacing the 2026-11-05
          // paragraph-pair interleave).
          const enBlocks = pBlocks(asParas(enT)).map((html) => ({ html, edit: `series:${s.id}:en` }));
          let zhBlocks = pBlocks(asParas(zhT)).map((html) => ({ html, edit: `series:${s.id}:zh` }));
          let zhExtras: Map<number, EssayItem[]> | undefined;
          // Chapters whose dated passages are chunked apart at a
          // reduced budget (see the negotiated / google hooks below)
          // hand their finished chunks to the dual-stream branch here.
          let enChunkedOverride: EssayItem[][] | undefined;
          let zhChunkedOverride: EssayItem[][] | undefined;
          if (s.id === "artempath" && zhBlocks.length === enBlocks.length + 2) {
            // The Chinese side carries two extra blocks after paragraph 9:
            // her Rothko post, kept whole at her direction, plus its date
            // line. They belong to that paragraph's pair; the rest of the
            // Chinese text realigns by the same offset.
            zhExtras = new Map([[9, zhBlocks.slice(10, 12)]]);
            zhBlocks = [...zhBlocks.slice(0, 10), ...zhBlocks.slice(12)];
          }
          if (s.id === "artempath") {
            // Her diary entry of February 15, 2018 opens the text: a
            // dated passage, indented into a narrower column (design E,
            // 2026-11-06) up to the "(c. 2018)" block, where the project
            // text begins. Her original post kept whole inside the
            // Chinese flow, and its date line, are indented with it.
            const cut = enBlocks.findIndex((b) => b.html.includes("(c. 2018)"));
            const diaryEnd = cut === -1 ? enBlocks.length : cut;
            for (let i = 0; i < diaryEnd; i++) {
              const last = i === diaryEnd - 1;
              enBlocks[i] = indentItem(enBlocks[i], last);
              if (zhBlocks[i]) zhBlocks[i] = indentItem(zhBlocks[i], last);
            }
            const extra = zhExtras?.get(9);
            if (extra) zhExtras?.set(9, extra.map((it, i) => indentItem(it, i === extra.length - 1)));
          }
          if (s.id === "negotiated") {
            // Her directions, 2026-11-13: her diary quote of June 23,
            // 2025 ("To curate is to negotiate…" / “策展即协商……”) stands
            // as its own block at the head of the diary passage — its
            // date back on it as a small bk-credit label (the "Diary
            // page · … · Chun Wang" source-label paragraph and the
            // "- Chun" / "- 王淳" sign-offs were removed from the series
            // text the same day) — and the diary passage itself takes
            // the book's dated-text treatment (design E: indented
            // column, closing block with the longer pause), like her
            // other dated passages. The passage runs from the quote to
            // the block before the "II." heading; paragraph positions
            // after it are unchanged, so the plate anchors (which key
            // off positions from paragraph 6 on) still land as before.
            const diaryBlock = (blocks: EssayItem[], quoteMark: string, headMark: string, label: string) => {
              const qi = blocks.findIndex((b) => b.html.includes(quoteMark));
              const hi = blocks.findIndex((b) => b.html.includes(headMark));
              if (qi === -1 || hi === -1 || hi <= qi + 1) return null;
              const labelItem: EssayItem = { html: `<p><span class="bk-credit">${label}</span></p>`, edit: blocks[qi].edit };
              blocks.splice(qi, 0, labelItem);
              blocks[qi] = indentItem(blocks[qi]);
              blocks[qi + 1] = indentItem(blocks[qi + 1], true);
              for (let i = qi + 2; i <= hi; i++) blocks[i] = indentItem(blocks[i], i === hi);
              // Spliced coordinates: the diary runs qi (its label)
              // through hi (its last body block); the "II." heading
              // sits at hi + 1.
              return { start: qi, end: hi };
            };
            const enSeg = diaryBlock(enBlocks, "To curate is to negotiate", "II. Agency, Power, and the Archaeology of Decisions", "June 23, 2025");
            const zhSeg = diaryBlock(zhBlocks, "策展即协商", "II. 能动性、权力与决策的考古学", "2025 年 6 月 23 日");
            // The indented column is narrower than the essay measure,
            // so a chunk carrying the passage packed to the normal
            // budget would overflow its page (the failure chunkItems'
            // cost model exists to prevent). The whole run from the
            // chapter head through the diary is therefore chunked at a
            // budget reduced by the indent's measure factor — the
            // overview paragraphs underfill their page slightly, the
            // quote keeps its place at the head of the passage, and no
            // indented text ever shares a full-budget page.
            if (enSeg) {
              enChunkedOverride = [
                ...chunkItems(enBlocks.slice(0, enSeg.end + 1), 1900, { overhead: 14, brCost: 48, headSeed: 330 }),
                ...chunkItems(enBlocks.slice(enSeg.end + 1), 2800, { overhead: 14, brCost: 48 }),
              ];
            }
            if (zhSeg) {
              zhChunkedOverride = [
                ...chunkItems(zhBlocks.slice(0, zhSeg.end + 1), 1050, { overhead: 15, brCost: 24, headSeed: 230 }),
                ...chunkItems(zhBlocks.slice(zhSeg.end + 1), 1400, { overhead: 15, brCost: 24 }),
              ];
            }
          }
          if (s.id === "google") {
            // Her direction, 2026-11-13 (dated-text consistency): the
            // whole Google Searches text is her timestamped note of
            // November 14, 2019 — it opens with its bk-credit time
            // line — so it takes the dated-text treatment (design E)
            // like her other dated passages, both languages.
            for (let i = 0; i < enBlocks.length; i++) enBlocks[i] = indentItem(enBlocks[i], i === enBlocks.length - 1);
            for (let i = 0; i < zhBlocks.length; i++) zhBlocks[i] = indentItem(zhBlocks[i], i === zhBlocks.length - 1);
            // The whole text is indented, so it is chunked at a
            // budget reduced by the indent's measure factor (see the
            // negotiated hook above); at the normal budget its first
            // page overflows into the folio band.
            enChunkedOverride = chunkItems(enBlocks, 2200, { overhead: 14, brCost: 48, headSeed: 330 });
            zhChunkedOverride = chunkItems(zhBlocks, 1100, { overhead: 15, brCost: 24, headSeed: 230 });
          }
          if (zhBlocks.length === enBlocks.length) {
            // Dual-stream: chunk each language on its own (same budgets
            // as langChunks), English chunks first, then Chinese. Plates
            // anchor inside the English flow, after the chunk holding
            // their anchor paragraph. Chinese-only extras keep their
            // aligned place inside the Chinese flow, right after the
            // block they belong to.
            const enChunked = enChunkedOverride ?? chunkItems(enBlocks, 2800, { overhead: 14, brCost: 48, headSeed: 330 });
            const enItemChunk = new Map<EssayItem, number>();
            enChunked.forEach((items, ci) => items.forEach((it) => enItemChunk.set(it, ci)));
            const zhStream: EssayItem[] = [];
            zhBlocks.forEach((it, i) => {
              zhStream.push(it);
              const extras = zhExtras?.get(i);
              if (extras) zhStream.push(...extras);
            });
            essayChunks[chapter.key] = [
              ...enChunked.map((items) => ({ lang: "en" as const, items })),
              ...(zhChunkedOverride && !zhExtras ? zhChunkedOverride : chunkItems(zhStream, 1400, { overhead: 15, brCost: 24, headSeed: 230 })).map((items) => ({ lang: "zh" as const, items })),
            ];
            chapter.plateBreaks = {};
            chapter.plateAnchorOrder = anchors.map((a) => a.image);
            for (const a of anchors) {
              if (a.afterPair < 0) {
                // Ahead of the text: emitted before the first essay
                // chunk (break 0).
                chapter.plateBreaks[a.image] = 0;
                continue;
              }
              const anchorItem = enBlocks[a.afterPair];
              const ci = anchorItem ? enItemChunk.get(anchorItem) : undefined;
              if (ci !== undefined) {
                chapter.plateBreaks[a.image] = ci + 1;
              }
            }
          } else {
            essayChunks[chapter.key] = langChunks(enBlocks, zhBlocks);
          }
        } else {
          essayChunks[chapter.key] =
            !enT && !zhT
              ? []
              : langChunks(
                  enT ? pBlocks(asParas(enT)).map((html) => ({ html, edit: `series:${s?.id}:en` })) : [],
                  zhT ? pBlocks(asParas(zhT)).map((html) => ({ html, edit: `series:${s?.id}:zh` })) : [],
                );
        }
        // Doctoral-framework additions (drafts, 2026-12-01, pending the
        // author's review — not her wording): Part 4's introduction
        // closes with the archive echo line, appended to its last chunk
        // of each language; Feed Scanner opens with a short note on the
        // spectacle, standing as a new first chunk of each language —
        // its anchored plates shift by the same one chunk, so no plate
        // moves against the text.
        if (chapter.key === "series:triptych") {
          const chunks = essayChunks[chapter.key] ?? [];
          const lastEn = [...chunks].reverse().find((c) => c.lang === "en");
          const lastZh = [...chunks].reverse().find((c) => c.lang === "zh");
          lastEn?.items.push({ html: `<p>${TRIPTYCH_ECHO.en}</p>`, edit: "triptych:echo:en" });
          lastZh?.items.push({ html: `<p>${TRIPTYCH_ECHO.zh}</p>`, edit: "triptych:echo:zh" });
        }
        if (chapter.key === "series:feedscanner") {
          const chunks = essayChunks[chapter.key] ?? [];
          const enIdx = chunks.findIndex((c) => c.lang === "en");
          if (enIdx >= 0) chunks.splice(enIdx, 0, { lang: "en", items: [{ html: `<p>${FEEDSCANNER_NOTE.en}</p>`, edit: "feedscanner:note:en" }] });
          const zhIdx = chunks.findIndex((c) => c.lang === "zh");
          if (zhIdx >= 0) chunks.splice(zhIdx, 0, { lang: "zh", items: [{ html: `<p>${FEEDSCANNER_NOTE.zh}</p>`, edit: "feedscanner:note:zh" }] });
          if (chapter.plateBreaks) {
            for (const k of Object.keys(chapter.plateBreaks)) chapter.plateBreaks[k] += 1;
          }
          // The full Debord elaboration (draft, 2026-12-01, pending her
          // review) closes each language's introduction, after the
          // series text — the short note at the head and this passage
          // coexist. A plate anchored after the whole English text
          // keeps that place: its break moves past the new chunk.
          const fsEnCount = chunks.filter((c) => c.lang === "en").length;
          chunks.splice(fsEnCount, 0, { lang: "en", items: [{ html: `<p>${FEEDSCANNER_ELAB.en}</p>`, edit: "feedscanner:elab:en" }] });
          chunks.push({ lang: "zh", items: [{ html: `<p>${FEEDSCANNER_ELAB.zh}</p>`, edit: "feedscanner:elab:zh" }] });
          if (chapter.plateBreaks) {
            for (const k of Object.keys(chapter.plateBreaks)) {
              if (chapter.plateBreaks[k] >= fsEnCount) chapter.plateBreaks[k] += 1;
            }
          }
        }
        // Negotiated Intelligence: the elaboration (draft, 2026-12-01,
        // pending her review) closes each language's introduction as
        // an independent discussion; her own text above it is
        // untouched. A plate anchored after the whole English text
        // keeps that place, as with Feed Scanner.
        if (chapter.key === "series:negotiated") {
          const chunks = essayChunks[chapter.key] ?? [];
          const niEnCount = chunks.filter((c) => c.lang === "en").length;
          chunks.splice(niEnCount, 0, { lang: "en", items: [{ html: `<p>${NI_ELAB.en}</p>`, edit: "negotiated:elab:en" }] });
          chunks.push({ lang: "zh", items: [{ html: `<p>${NI_ELAB.zh}</p>`, edit: "negotiated:elab:zh" }] });
          if (chapter.plateBreaks) {
            for (const k of Object.keys(chapter.plateBreaks)) {
              if (chapter.plateBreaks[k] >= niEnCount) chapter.plateBreaks[k] += 1;
            }
          }
        }
      } else if (chapter.key === "remains") {
        const paras = txParas("remainsEssayBody");
        const leadEn: EssayItem = { html: "<p>In the profound atmosphere of the Anahuacalli Museum, I gaze at these ancient handmade works, following Diego Rivera's vision as I look for a spark of continuity between modern art and pre-Columbian aesthetics. The figures in these works of the ancient civilizations of the Americas are strikingly artless and strange. Though carved in a refined, stylized manner, they are simple and powerful.</p>" };
        const leadZh: EssayItem = { html: "<p>在 Anahuacalli 博物馆的深邃氛围中，我凝视这些远古的手作，按照迭戈·里维拉的构想，在现代艺术与前哥伦布时期美学之间寻找延续的火花。这些美洲古文明的作品形象格外憨朴奇崛，尽管是以洗练的风格化手法雕成，却简洁有力。</p>" };
        // The two paragraphs are her own Facebook post (July 12, 2023); as with
        // her other diary-like texts in this book, a small source line closes
        // the text, in the bk-credit style. Place per the post's own
        // location tag: Mexico · Azcapotzalco. No URL is printed, per her
        // rule for source lines in the book.
        const noteEn: EssayItem = { html: "<p><span class=\"bk-credit\">July 12, 2023, Mexico Azcapotzalco</span></p>" };
        const noteZh: EssayItem = { html: "<p><span class=\"bk-credit\">2023 年 7 月 12 日，墨西哥 Azcapotzalco</span></p>" };
        // Until 2026-12-07 this place (after the Facebook post and its
        // source line) carried her Canva painting-book statement; on
        // 2026-12-07 it became a second copy of her confirmed final
        // series introduction (REMAINS_INTRO_FINAL), duplicating the
        // paragraph that opens the chapter's introduction. On
        // 2026-12-08 she had that second copy deleted: the
        // introduction now stands only at the head of the chapter.
        // Her December 29, 2024 sentence on the figurines (see
        // REMAINS_FIGURINE_NOTE) closes the chapter's text as a dated
        // archive entry, after the absurdity elaboration: record
        // heading first, then the sentence, in the Marrakech note's
        // form.
        const figLabelEn: EssayItem = { html: `<p><span class="bk-credit">${REMAINS_FIGURINE_NOTE.labelEn}</span></p>` };
        const figLabelZh: EssayItem = { html: `<p><span class="bk-credit">${REMAINS_FIGURINE_NOTE.labelZh}</span></p>` };
        const figTextEn: EssayItem = { html: `<p>${REMAINS_FIGURINE_NOTE.textEn}</p>` };
        const figTextZh: EssayItem = { html: `<p>${REMAINS_FIGURINE_NOTE.textZh}</p>` };
        essayChunks[chapter.key] = langChunks([{ html: `<p>${REMAINS_INTRO_FINAL.en}</p>`, edit: "remains:intro:en" }, indentItem(leadEn), ...paraItems(paras.filter((p) => !hasCjk(p.text))).map(indentItem), indentItem(noteEn, true), { html: `<p>${REMAINS_ELAB.en}</p>`, edit: "remains:elab:en" }, indentItem(figLabelEn), indentItem(figTextEn, true)], [{ html: `<p>${REMAINS_INTRO_FINAL.zh}</p>`, edit: "remains:intro:zh" }, indentItem(leadZh), ...paraItems(paras.filter((p) => hasCjk(p.text))).map(indentItem), indentItem(noteZh, true), { html: `<p>${REMAINS_ELAB.zh}</p>`, edit: "remains:elab:zh" }, indentItem(figLabelZh), indentItem(figTextZh, true)]);
      } else if (chapter.key === "photography") {
        // No title line inside the text (her direction, 2026-11-08): a
        // hardcoded "El Otro, El Mismo" head item used to be prepended to
        // both language streams, so the section title printed three times
        // on the opening spread — the essay head on the first page already
        // carries it. The body text stands on its own now.
        const otro = txParas("elOtroEssayBody");
        const en = paraItems(otro.filter((p) => !hasCjk(p.text)));
        const zh = paraItems(otro.filter((p) => hasCjk(p.text)));
        essayChunks[chapter.key] = langChunks(en, zh);
      } else if (chapter.seriesTextId) {
        const s = BOOK_SERIES.find((x) => x.id === chapter.seriesTextId);
        const enT = (s && (textEdits[`series:${s.id}:en`] ?? s.textEn)) || "";
        const zhT = (s && (textEdits[`series:${s.id}:zh`] ?? s.textZh)) || "";
        if (s) {
          fieldTexts[`series:${s.id}:en`] = enT;
          fieldTexts[`series:${s.id}:zh`] = zhT;
        }
        // Still Things long carried no body text at all (its
        // BOOK_SERIES entry was empty): langChunks' empty-text
        // sentinel would give the section one blank text page. She
        // deleted that page (her direction, 2026-11-09), so an empty
        // text here means zero essay chunks. Since 2026-11-10 the
        // entry carried her placeholder "todo" (the Unfinished
        // Archive convention), so the section paginated intro pages
        // like its siblings; later that day she supplied the
        // section's line （捡起怪奇世界的零零散散）, which stood as
        // the intro text in place of the placeholder until she
        // directed it onto the chapter's opener spread instead (her
        // direction, 2026-11-10 — see CHAPTER_EPIGRAPH), so the entry
        // is empty again and the section has no intro pages.
        const enStream: EssayItem[] = enT ? pBlocks(asParas(enT)).map((html) => ({ html, edit: `series:${s?.id}:en` })) : [];
        const zhStream: EssayItem[] = zhT ? pBlocks(asParas(zhT)).map((html) => ({ html, edit: `series:${s?.id}:zh` })) : [];
        if (chapter.key === "sahara") {
          // Her Marrakech travel note (November 24, 2022) follows the
          // section's own statement in both streams, set as a dated
          // passage (design E indented column, record heading first,
          // the Spirit post's form); its photograph leads the
          // chapter's plates (SAHARA_EXTRA_PLATES).
          enStream.push(
            indentItem({ html: `<p><span class="bk-credit">${SAHARA_NOTE.labelEn}</span></p>` }),
            indentItem({ html: `<p>${SAHARA_NOTE.textEn}</p>` }, true),
          );
          zhStream.push(
            indentItem({ html: `<p><span class="bk-credit">${SAHARA_NOTE.labelZh}</span></p>` }),
            indentItem({ html: `<p>${SAHARA_NOTE.textZh}</p>` }, true),
          );
        }
        if (chapter.key === "theater") {
          // Her Angkor travel note (December 3, 2024) follows the
          // section's own statement in both streams, set as a dated
          // passage in the archive form (bk-credit record heading
          // first, her text verbatim after it, the Marrakech note's
          // form); its photograph leads the chapter's plates
          // (THEATER_ANGKOR_PLATE).
          const angkorItems = (label: string, paras: string[]): EssayItem[] => [
            indentItem({ html: `<p><span class="bk-credit">${label}</span></p>`, edit: "theater:angkor" }),
            ...paras.map((t, i) => indentItem({ html: `<p>${t}</p>`, edit: "theater:angkor" }, i === paras.length - 1)),
          ];
          enStream.push(...angkorItems(ANGKOR_NOTE.labelEn, ANGKOR_NOTE.parasEn));
          zhStream.push(...angkorItems(ANGKOR_NOTE.labelZh, ANGKOR_NOTE.parasZh));
        }
        if (chapter.key === "road") {
          // Her Colombia diary (March 21, 2026) stands beside the
          // chapter's Colombia plates (see COLOMBIA_DIARY above): its
          // chunks are appended after the chapter essay's chunks and
          // held back by paginate(), which emits them inside the
          // plate run right after the Medellín plate (Notes from the
          // Road #8, /watercolors/52/) that closes the Colombia pair.
          // Her Costa Rica note (April 9, 2024; see COSTA_RICA_NOTE
          // above) is held back the same way, right after the Costa
          // Rica plate (Notes from the Road #13, /watercolors/58/);
          // the two passages are the chapter's two held-back segments,
          // in plate-run order (see Chapter.essayAfterPlates).
          // Her Yucatán post (January 2024; see MEXICO_NOTE above)
          // is the third held-back passage and the first in plate-run
          // order: it stands right after the Mexico City painting
          // (Notes from the Road #14, /watercolors/59/), opening on
          // the painting's facing page, and the post's five
          // photographs (ROAD_MEXICO_PLATES) follow behind it (her
          // direction, 2026-12-02: the Tulum text faces the
          // watercolor; the photographs move back).
          // Her Thailand note (November 16, 2024; see THAILAND_NOTE
          // above) is held back the same way, right after the last
          // Thailand plate (Notes from the Road #7, /watercolors/51/),
          // and her Iceland text (April 12, 2023; see ICELAND_NOTE
          // above) after the Iceland glacier plate, which stands
          // inside the plate run immediately behind the Mexico
          // photographs and her Yucatán note — the chapter's second
          // held-back segment, right after the Mexico segment.
          const diaryItems = (label: string, paras: string[]): EssayItem[] => [
            indentItem({ html: `<p><span class="bk-credit">${label}</span></p>` }),
            ...paras.map((t, i) => indentItem({ html: `<p>${t}</p>` }, i === paras.length - 1)),
          ];
          const mexicoChunks = langChunks(
            diaryItems(MEXICO_NOTE.labelEn, MEXICO_NOTE.parasEn),
            diaryItems(MEXICO_NOTE.labelZh, MEXICO_NOTE.parasZh),
          );
          const diaryChunks = langChunks(
            diaryItems(COLOMBIA_DIARY.labelEn, COLOMBIA_DIARY.parasEn),
            diaryItems(COLOMBIA_DIARY.labelZh, COLOMBIA_DIARY.parasZh),
          );
          const thailandChunks = langChunks(
            diaryItems(THAILAND_NOTE.labelEn, THAILAND_NOTE.parasEn),
            diaryItems(THAILAND_NOTE.labelZh, THAILAND_NOTE.parasZh),
          );
          const costaRicaChunks = langChunks(
            diaryItems(COSTA_RICA_NOTE.labelEn, COSTA_RICA_NOTE.parasEn),
            diaryItems(COSTA_RICA_NOTE.labelZh, COSTA_RICA_NOTE.parasZh),
          );
          const icelandChunks = langChunks(
            diaryItems(ICELAND_NOTE.labelEn, ICELAND_NOTE.parasEn),
            diaryItems(ICELAND_NOTE.labelZh, ICELAND_NOTE.parasZh),
          );
          essayChunks[chapter.key] = [...langChunks(enStream, zhStream), ...mexicoChunks, ...icelandChunks, ...diaryChunks, ...thailandChunks, ...costaRicaChunks];
          chapter.essayAfterPlates = [
            { imageUrl: "/watercolors/59/main.jpg", trailingChunks: mexicoChunks.length },
            { imageUrl: "/book/road/iceland-glacier.jpg", trailingChunks: icelandChunks.length },
            { imageUrl: "/watercolors/52/main.jpg", trailingChunks: diaryChunks.length },
            { imageUrl: "/watercolors/51/main.jpg", trailingChunks: thailandChunks.length },
            { imageUrl: "/watercolors/58/main.jpg", trailingChunks: costaRicaChunks.length },
          ];
        } else if (chapter.key === "theater") {
          // Her Buenos Aires post (August 20, 2023) and her Paris
          // post (October 20, 2021) stand beside the chapter's
          // Buenos Aires and Paris plates (see
          // BUENOS_AIRES_THEATER_NOTE and PARIS_THEATER_NOTE above):
          // their chunks are appended after the chapter essay's
          // chunks, in plate-run order, and held back by paginate(),
          // which emits each inside the plate run right after its
          // plate — the Buenos Aires passage after the Theater No. 1
          // plate (/photography/09/), the Paris passage after the
          // Theater No. 2 plate (/photography/11/).
          const noteItems = (label: string, text: string): EssayItem[] => [
            indentItem({ html: `<p><span class="bk-credit">${label}</span></p>` }),
            indentItem({ html: `<p>${text}</p>` }, true),
          ];
          const noteParasItems = (label: string, paras: string[]): EssayItem[] => [
            indentItem({ html: `<p><span class="bk-credit">${label}</span></p>` }),
            ...paras.map((t, i) => indentItem({ html: `<p>${t}</p>` }, i === paras.length - 1)),
          ];
          const baChunks = langChunks(
            noteParasItems(BUENOS_AIRES_THEATER_NOTE.labelEn, BUENOS_AIRES_THEATER_NOTE.parasEn),
            noteParasItems(BUENOS_AIRES_THEATER_NOTE.labelZh, BUENOS_AIRES_THEATER_NOTE.parasZh),
          );
          const noteChunks = langChunks(
            noteItems(PARIS_THEATER_NOTE.labelEn, PARIS_THEATER_NOTE.textEn),
            noteItems(PARIS_THEATER_NOTE.labelZh, PARIS_THEATER_NOTE.textZh),
          );
          essayChunks[chapter.key] = [...langChunks(enStream, zhStream), ...baChunks, ...noteChunks];
          chapter.essayAfterPlates = [
            { imageUrl: "/photography/09/main.jpg", trailingChunks: baChunks.length },
            { imageUrl: "/photography/11/main.jpg", trailingChunks: noteChunks.length },
          ];
        } else {
          essayChunks[chapter.key] =
            chapter.key === "stillthings" && !enT && !zhT
              ? []
              : langChunks(enStream, zhStream);
        }
      } else if (chapter.key === "spirit") {
        // Essay layout (her direction, 2026-11-06, replacing the
        // 2026-11-05 paragraph-pair interleave): the whole English essay
        // runs first, then the whole Chinese essay, no interleaving. Each
        // background group's painting anchors inside the English essay,
        // right after the chunk where its group text ends (see
        // plateBreaks); the Chinese essay then runs clean. Her GenAI
        // statement has no Chinese text (no parasZh) and stays
        // English-only inside the flow.
        const enStream: EssayItem[] = [];
        const zhStream: EssayItem[] = [];
        const enGroupEnd = new Map<string, number>();
        const pushBoth = (en: EssayItem, zh?: EssayItem) => {
          enStream.push(en);
          if (zh) zhStream.push(zh);
        };
        // Her series introduction (see SPIRIT_SERIES_INTRO) stands at
        // the head of the essay, ahead of the catalog overview.
        enStream.push({ html: `<p>${SPIRIT_SERIES_INTRO.en}</p>`, edit: "spirit:intro" });
        zhStream.push({ html: `<p>${SPIRIT_SERIES_INTRO.zh}</p>`, edit: "spirit:intro" });
        enStream.push({ html: `<p>${SPIRIT_SERIES_INTRO_2.en}</p>`, edit: "spirit:intro2" });
        zhStream.push({ html: `<p>${SPIRIT_SERIES_INTRO_2.zh}</p>`, edit: "spirit:intro2" });
        const ovEn = fieldItems("spirit", "en");
        const ovZh = fieldItems("spirit", "zh");
        ovEn.forEach((it, i) => pushBoth(it, ovZh[i]));
        for (let j = ovEn.length; j < ovZh.length; j++) zhStream.push(ovZh[j]);
        // Her bridge sentence (chosen by her, 2026-11-05) no longer
        // stands in this essay body: it closes the chapter on its own
        // quiet page instead (her direction, 2026-11-09 — see
        // SPIRIT_BRIDGE_TEXT and the motto push at the end of this
        // chapter in paginate()).
        // Her own first-person post on the painting Inundated (WeChat
        // Moments, March 28, 2018) stands right after the series overview,
        // ahead of the borrowed background texts: her voice first, then the
        // texts the paintings answer to.
        pushBoth(
          indentItem({ html: `<p><span class="bk-credit">${SPIRIT_MOMENT.labelEn}</span></p>`, edit: "spiritmoment:inundated" }),
          indentItem({ html: `<p><span class="bk-credit">${SPIRIT_MOMENT.labelZh}</span></p>`, edit: "spiritmoment:inundated" }),
        );
        pushBoth(
          indentItem({ html: `<p>${SPIRIT_MOMENT.textEn}</p>`, edit: "spiritmoment:inundated" }, true),
          indentItem({ html: `<p>${SPIRIT_MOMENT.textZh}</p>`, edit: "spiritmoment:inundated" }, true),
        );
        for (const g of SPIRIT_BACKGROUNDS) {
          enStream.push({ html: `<p><strong>${g.titleEn}</strong></p>`, edit: `spiritbg:${g.id}` });
          if (g.titleZh) zhStream.push({ html: `<p><strong>${g.titleZh}</strong></p>`, edit: `spiritbg:${g.id}` });
          if (g.workTitle) enStream.push({ html: `<p><strong>${g.workTitle}</strong></p>`, edit: `spiritbg:${g.id}` });
          const toBg = (para: string | { head: string }): EssayItem => ({
            html: typeof para === "string" ? `<p>${para}</p>` : `<p><strong>${para.head}</strong></p>`,
            edit: `spiritbg:${g.id}`,
          });
          g.paras.forEach((para, i) => {
            enStream.push(toBg(para));
            if (g.parasZh?.[i]) zhStream.push(toBg(g.parasZh[i]));
          });
          if (g.credit) {
            // The group's source line closes the group in both essays.
            enStream.push({ html: `<p><span class="bk-credit">${g.credit}</span></p>`, edit: `spiritbg:${g.id}` });
            zhStream.push({ html: `<p><span class="bk-credit">${g.credit}</span></p>`, edit: `spiritbg:${g.id}` });
          }
          enGroupEnd.set(g.id, enStream.length - 1);
        }
        const enChunked = chunkItems(enStream, 2800, { overhead: 14, brCost: 48, headSeed: 330 });
        const zhChunked = chunkItems(zhStream, 1400, { overhead: 15, brCost: 24, headSeed: 230 });
        essayChunks[chapter.key] = [
          ...enChunked.map((items) => ({ lang: "en" as const, items })),
          ...zhChunked.map((items) => ({ lang: "zh" as const, items })),
        ];
        const enItemChunk = new Map<EssayItem, number>();
        enChunked.forEach((items, ci) => items.forEach((it) => enItemChunk.set(it, ci)));
        chapter.plateBreaks = {};
        chapter.plateAnchorOrder = SPIRIT_BACKGROUNDS.map((g) => SPIRIT_GROUP_PLATES[g.id]).filter(Boolean);
        for (const [groupId, suffix] of Object.entries(SPIRIT_GROUP_PLATES)) {
          const endIx = enGroupEnd.get(groupId);
          const found = chapter.items.find(({ item }) => item.image_url.endsWith(suffix));
          if (endIx !== undefined && found) {
            const ci = enItemChunk.get(enStream[endIx]);
            if (ci !== undefined) chapter.plateBreaks[found.item.image_url] = ci + 1;
          }
        }
      } else if (fieldText(chapter.key, "en") || fieldText(chapter.key, "zh")) {
        essayChunks[chapter.key] = langChunks(fieldItems(chapter.key, "en"), fieldItems(chapter.key, "zh"));
      } else if (chapter.key === "watercolor") {
        essayChunks[chapter.key] = [
          { lang: "en", items: [{ html: `<p>${fieldTexts["tx:watercolorNote:en"]}</p>`, edit: "tx:watercolorNote:en" }] },
          { lang: "zh", items: [{ html: `<p>${fieldTexts["tx:watercolorNote:zh"]}</p>`, edit: "tx:watercolorNote:zh" }] },
        ];
      } else if (chapter.key === "shop") {
        // Slightly Useful Objects: the chapter opens with her own
        // introduction (SUO_INTRO_EN / SUO_INTRO_ZH in seriesPlates.ts,
        // hers verbatim, approved 2026-12-01), which replaced the
        // Visions in Ceramics essay paragraphs and the shop's hero
        // description that used to lead the chapter. The ceramics text
        // is still read here, for the method note below.
        const cer = BOOK_SERIES.find((x) => x.id === "ceramics");
        const cerEn = (cer && (textEdits["series:ceramics:en"] ?? cer.textEn)) || "";
        const cerZh = (cer && (textEdits["series:ceramics:zh"] ?? cer.textZh)) || "";
        if (cer) {
          fieldTexts["series:ceramics:en"] = cerEn;
          fieldTexts["series:ceramics:zh"] = cerZh;
        }
        // The introduction paginates like every other chapter text:
        // English pages first, then Chinese pages (see langChunks).
        //
        // One exception, at the artist's direction (2026-10-24): the first
        // paragraph of the ceramics text is the method note ("My ceramics
        // begin as functional forms…"). It leaves the introduction and
        // stands as its own essay page pair right after the After Hours
        // Altar plate, the work first, then the note on how the ceramics
        // are made. The two method chunks are appended after the leading
        // chunks and paginate() emits them at the marked plate (see
        // Chapter.essayAfterPlate); the split is computed from the field
        // text itself, so inline text edits keep the arrangement.
        const cerEnBlocks = cerEn ? pBlocks(asParas(cerEn)) : [];
        const cerZhBlocks = cerZh ? pBlocks(asParas(cerZh)) : [];
        const methodEn = cerEnBlocks[0];
        const methodZh = cerZhBlocks[0];
        fieldTexts["suoIntro:en"] = textEdits["suoIntro:en"] ?? SUO_INTRO_EN;
        fieldTexts["suoIntro:zh"] = textEdits["suoIntro:zh"] ?? SUO_INTRO_ZH;
        essayChunks[chapter.key] = [
          ...langChunks(
            [{ html: `<p>${fieldTexts["suoIntro:en"]}</p>`, edit: "suoIntro:en" }],
            [{ html: `<p>${fieldTexts["suoIntro:zh"]}</p>`, edit: "suoIntro:zh" }],
          ),
          ...(methodEn && methodZh
            ? [
                { lang: "en" as const, items: [{ html: methodEn, edit: "series:ceramics:en" }] },
                { lang: "zh" as const, items: [{ html: methodZh, edit: "series:ceramics:zh" }] },
              ]
            : []),
        ];
        if (methodEn && methodZh) {
          chapter.essayAfterPlate = { imageUrl: "/book/suo/candle.jpg", trailingChunks: 2 };
        }
      } else {
        essayChunks[chapter.key] = [{ lang: "en", items: [] }];
      }
    }
    // Echo lines (drafts, 2026-12-01, pending the author's review —
    // not her wording): one short line at the end of each main
    // chapter's text, rotating three words only — 遗存 / 痕迹 / 重拼.
    // Appended to the last chunk of each language, so no chunk count
    // and no plate position changes. Chapters that already carry an
    // anchor text get no second line (Part 4's introduction has its
    // archive echo above; Feed Scanner its spectacle note), and
    // plate-only sections get none. Remains carried one until
    // 2026-12-02, when she had it removed; the chapter's text now
    // closes with her dated figurine entry.
    const ECHO_LINES: Record<string, { en: string; zh: string }> = {
      road: { en: "The scattered journey leaves only traces.", zh: "走散的旅程，只留下痕迹。" },
      spirit: { en: "Spirit is what an age leaves behind.", zh: "精神是时代的遗存。" },
      innerwilderness: { en: "Landscape is what the inner world leaves behind.", zh: "风景是内心的遗存。" },
      sahara: { en: "The desert leaves its traces by the hour.", zh: "沙漠按钟点留下痕迹。" },
      "series:unfinished": { en: "Records are traces.", zh: "记录是痕迹。" },
      "series:google": { en: "Searches are traces too.", zh: "搜索也是痕迹。" },
      "series:immemory": { en: "Testimony is what remains.", zh: "证言是遗存。" },
      "series:cavedance": { en: "This dance is pieced back together.", zh: "这支舞，是重拼回来的。" },
      "series:negotiated": { en: "Decisions are traces.", zh: "决定是痕迹。" },
      shop: { en: "Small things are remains too.", zh: "小东西也是遗存。" },
    };
    for (const [key, echo] of Object.entries(ECHO_LINES)) {
      const chunks = essayChunks[key];
      if (!chunks?.length) continue;
      const lastEn = [...chunks].reverse().find((c) => c.lang === "en");
      const lastZh = [...chunks].reverse().find((c) => c.lang === "zh");
      lastEn?.items.push({ html: `<p>${echo.en}</p>`, edit: `echo:${key}:en` });
      lastZh?.items.push({ html: `<p>${echo.zh}</p>`, edit: `echo:${key}:zh` });
    }
    // (No online-lookup lines are appended: print rule, 2026-11-06.)
    const byKey = (key: CatalogSectionKey) => chapters.find((c) => c.key === key)?.items.map((i) => i.item) ?? [];
    const prefaceParas = txParas("prefaceBody");
    const paintingParas = txParas("paintingIntroBody");
    // The preface as one spread (her direction, 2026-12-02): the
    // English preface stands on a single page — its paragraphs ride
    // in one chunk, set in a widened measure (see .bk-preface-wide
    // in catalog-book.css; the type size and leading do not move) —
    // facing the Chinese preface's single page. paginate adds the
    // guard blank that lands the English page on the spread's verso.
    const prefaceEnParas = prefaceParas.filter((p) => !hasCjk(p.text));
    const prefaceChunksBuilt = [
      ...(prefaceEnParas.length ? [{ paras: prefaceEnParas }] : []),
      ...chunkParas(prefaceParas.filter((p) => hasCjk(p.text)), 880, 22),
    ];
    // Per-chunk languages for paginate's single-language emission:
    // preface chunks are built English first, then Chinese, each
    // homogeneous; essay chunks carry their language on the chunk.
    const prefaceChunkLangs = prefaceChunksBuilt.map((c) => (c.paras.some((p) => hasCjk(p.text)) ? "zh" : "en") as "en" | "zh");
    const essayChunkLangs = Object.fromEntries(Object.entries(essayChunks).map(([k, v]) => [k, v.map((c) => c.lang)]));
    return {
      t,
      capLang,
      chapters,
      prefaceChunks: prefaceChunksBuilt,
      prefaceChunkLangs,
      essayChunkLangs,
      // One page, both languages (her direction, 2026-11-08): the
      // introduction is short (553 EN + 218 ZH chars) and the old
      // language split left its second page nearly empty. English
      // first, Chinese right after, on a single page.
      paintingChunks: [
        { paras: [...paintingParas.filter((p) => !hasCjk(p.text)), ...paintingParas.filter((p) => hasCjk(p.text))] },
      ],
      essayChunks,
      editMode,
      fieldTexts,
      openEditor,
      pageBgFor,
      setPageBg,
      bgImgFor,
      setBgImg,
      openBgImagePanel,
      imgEditFor,
      setImgEdit,
      imgSel,
      selectImg,
      startEyedrop,
      years: yearRange(chapters.flatMap((c) => c.items.map((i) => i.item.year))),
      coverFront: byKey("residuals")[0] ?? chapters[0]?.items[0]?.item,
      coverBack: byKey("photography")[0] ?? chapters[0]?.items[1]?.item,
    };
  }, [textEdits, editMode, capLang, pageBgEdits, bgImgEdits, imgEdits, imgSel]);
  const pages = useMemo(() => paginate(ctx.chapters, ctx.prefaceChunks.length, ctx.paintingChunks.length, Object.fromEntries(Object.entries(ctx.essayChunks).map(([k, v]) => [k, v.length])), capLang, ctx.prefaceChunkLangs, ctx.essayChunkLangs), [ctx, capLang]);
  return { ctx, pages };
}

const CatalogBook = () => {
  // The book is one bilingual edition: its labels never follow the site's
  // language toggle, so the book page reads English first, Chinese right after.
  const t = translations.en;
  const lang = "en" as const;
  const b = t.catalogBook;
  const [part, setPart] = useState<Part>("complete");
  const [bleed, setBleed] = useState(false);
  const [paper, setPaper] = useState<"white" | "cream" | "black">("white");
  const [preparing, setPreparing] = useState(false);
  // Phone preview (<=768px): one page per row, scaled to the screen width,
  // with a thumb navigation bar. Desktop keeps the two-page spread layout.
  const MOBILE_MQ = "(max-width: 768px)";
  const [isMobile, setIsMobile] = useState<boolean>(
    () => typeof window !== "undefined" && window.matchMedia(MOBILE_MQ).matches,
  );
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_MQ);
    const onChange = () => setIsMobile(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  // Initial zoom is computed during the first render, not in an effect: at
  // zoom 1 the inch-wide spreads are ~1632px across, and a phone browser
  // answers that first paint by widening its layout viewport, after which
  // every later measurement (and the zoom itself) is off.
  const [zoom, setZoom] = useState<number>(() => {
    if (typeof window === "undefined") return 1;
    const rowIn = window.matchMedia(MOBILE_MQ).matches ? TRIM_W : 2 * TRIM_W;
    return Math.min(1, (window.innerWidth - 32) / (rowIn * PX_PER_IN));
  });
  // ── Book editor (edit mode): staged text edits + per-page backgrounds ──
  /** Structural equality for the small JSON-shaped editor values. */
  const eqJSON = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
  const loadJSON = <T,>(key: string, fallback: T): T => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  };
  const [editMode, setEditMode] = useState(false);
  const [textEdits, setTextEdits] = useState<Record<string, string>>(() => loadJSON("remains-book-text-edits", {}));
  const [pageBgEdits, setPageBgEdits] = useState<Record<string, PageBgValue | "global">>(() => loadJSON("remains-book-page-bg", {}));
  const [bgImgEdits, setBgImgEdits] = useState<Record<string, PageBgImage | null>>(() => loadJSON("remains-book-bgimg", {}));
  // Picture edits (size / replacement), keyed by picture src.
  const [imgEdits, setImgEdits] = useState<Record<string, ImgEdit>>(() => loadJSON("remains-book-img-edits", {}));
  // Caption language (her direction, 2026-11-15): the toolbar's
  // three-way switch filters work captions only — bilingual by
  // default, English only, or Chinese only. Local only, like the
  // other reading settings; never part of book-edits.json.
  const [capLang, setCapLang] = useState<CapLang>(() => loadJSON<CapLang>("remains-book-cap-lang", "both"));
  useEffect(() => {
    localStorage.setItem("remains-book-cap-lang", JSON.stringify(capLang));
  }, [capLang]);
  // "Sent" marks (her request, 2026-11-08): Make PR used to snapshot
  // the editor stores and show a 已发送 chip on items still equal
  // to the snapshot. Superseded 2026-11-09 by clear-after-PR (see
  // clearAllEdits): the stores and this snapshot are wiped at Make PR,
  // so in practice the snapshot stays empty and no chips accumulate.
  // Local only (localStorage), never part of book-edits.json.
  interface SentSnap {
    t: Record<string, string>;
    b: Record<string, PageBgValue | "global">;
    i: Record<string, PageBgImage | null>;
    g: Record<string, ImgEdit>;
  }
  const [sentSnap, setSentSnap] = useState<SentSnap>(() => loadJSON("remains-book-sent", { t: {}, b: {}, i: {}, g: {} }));
  useEffect(() => {
    localStorage.setItem("remains-book-sent", JSON.stringify(sentSnap));
  }, [sentSnap]);
  // One-time cleanup (2026-11-10): the per-page note editor was removed;
  // drop any stale notes store a browser still carries so nothing lingers.
  useEffect(() => {
    localStorage.removeItem("remains-book-page-notes");
  }, []);
  const [imgSel, setImgSel] = useState<string | null>(null);
  // Leaving edit mode drops the picture selection with it.
  useEffect(() => {
    if (!editMode) setImgSel(null);
  }, [editMode]);
  const [savedSnapshot, setSavedSnapshot] = useState(() =>
    JSON.stringify({ t: loadJSON("remains-book-text-edits", {}), b: loadJSON("remains-book-page-bg", {}), i: loadJSON("remains-book-bgimg", {}), g: loadJSON("remains-book-img-edits", {}) }),
  );
  const [panel, setPanel] = useState<{ edit: string; label: string; value: string } | null>(null);
  const [bgPanel, setBgPanel] = useState<BgImagePanelInfo | null>(null);
  const [eyedrop, setEyedrop] = useState<{ info: EyedropInfo; color: string } | null>(null);
  const [eyedropPick, setEyedropPick] = useState<EyedropInfo | null>(null);
  const [eyedropHover, setEyedropHover] = useState<{ hex: string; x: number; y: number } | null>(null);
  const pickHoverRaf = useRef(0);
  const [prMsg, setPrMsg] = useState("");
  const editorDirty = JSON.stringify({ t: textEdits, b: pageBgEdits, i: bgImgEdits, g: imgEdits }) !== savedSnapshot;
  const openEditor = (edit: string, label: string, current: string) => setPanel({ edit, label, value: current });
  const pageBgFor = (key: string | null): PageBgValue | undefined => {
    if (!key) return undefined;
    const e = pageBgEdits[key];
    if (e && e !== "global") return e;
    return PAGE_BACKGROUNDS[key];
  };
  const setPageBg = (key: string, kind: PageBgValue | "global") => setPageBgEdits((prev) => ({ ...prev, [key]: kind }));
  // Background-image editor state (PR #159): these five helpers were used
  // by useBookModel / InteriorPageView / BgImagePanel but never defined, so
  // evaluating the useBookModel argument object threw a ReferenceError on
  // mount and the book viewer never rendered. Definitions mirror pageBgFor /
  // setPageBg above: local edits win, a null edit clears the committed entry.
  const bgImgFor = (key: string | null): PageBgImage | undefined => {
    if (!key) return undefined;
    if (key in bgImgEdits) return bgImgEdits[key] ?? undefined;
    return PAGE_BACKGROUND_IMAGES[key];
  };
  const setBgImg = (key: string, value: PageBgImage | null) => setBgImgEdits((prev) => ({ ...prev, [key]: value }));
  const openBgImagePanel = (info: BgImagePanelInfo) => setBgPanel(info);
  // Picture edits: read / write the staged edit for one picture src; a
  // null edit (or one with neither field) clears the entry.
  // Landed picture edits (src/lib/imageEdits.ts) apply everywhere;
  // a staged editor edit for the same picture overrides them.
  const imgEditFor = (src: string): ImgEdit | undefined => imgEdits[src] ?? IMAGE_EDITS[src];
  const setImgEdit = (src: string, edit: ImgEdit | null) =>
    setImgEdits((prev) => {
      const next = { ...prev };
      if (!edit || (edit.scale === undefined && !edit.src && !edit.full && !edit.dx && !edit.dy && !edit.pos)) delete next[src];
      else next[src] = edit;
      return next;
    });
  const selectImg = (src: string | null) => setImgSel(src);
  const applyBgImg = (scope: BgImgScope, src: string) => {
    if (!bgPanel) return;
    if (scope === "spread") {
      const key = bgPanel.leftKey ?? bgPanel.rightKey;
      if (!key) return;
      // A spread entry may live on either page key; drop a stale one on the
      // other side so exactly one spread entry remains.
      const other = key === bgPanel.leftKey ? bgPanel.rightKey : bgPanel.leftKey;
      if (other && bgImgFor(other)?.scope === "spread") setBgImg(other, null);
      setBgImg(key, { src, scope: "spread" });
      return;
    }
    const key = scope === "left" ? bgPanel.leftKey : bgPanel.rightKey;
    if (key) setBgImg(key, { src, scope: "page" });
  };
  const clearBgImg = (scope: BgImgScope) => {
    if (!bgPanel) return;
    if (scope === "spread") {
      for (const key of [bgPanel.leftKey, bgPanel.rightKey]) {
        if (key && bgImgFor(key)?.scope === "spread") setBgImg(key, null);
      }
      return;
    }
    const key = scope === "left" ? bgPanel.leftKey : bgPanel.rightKey;
    if (key) setBgImg(key, null);
  };
  // Background-image drafts persist on EVERY change, unlike the staged
  // text / paper edits, which wait for the toolbar's Save. A clear that
  // lived only in component state was lost on refresh: bgImgFor then fell
  // back to the committed PAGE_BACKGROUND_IMAGES entry and the panel
  // "revived" that image — preselected — although it had just been
  // cleared. Writing the draft through (nulls included, so a cleared key
  // keeps shadowing the committed entry) makes a clear stick. The saved
  // snapshot moves with the write, so the toolbar's unsaved-changes
  // marker treats the auto-save as saved.
  useEffect(() => {
    try {
      localStorage.setItem("remains-book-bgimg", JSON.stringify(bgImgEdits));
      setSavedSnapshot((prev) => {
        try {
          const snap = JSON.parse(prev) as { t: unknown; b: unknown; i: unknown };
          return JSON.stringify({ ...snap, i: bgImgEdits });
        } catch {
          return prev;
        }
      });
    } catch {
      // Storage full (uploaded data URLs are large): the in-memory draft
      // still applies for this session, and Save / Make PR work as before.
    }
  }, [bgImgEdits]);
  // Picture drafts persist on EVERY change too, same reasoning as the
  // background-image drafts above: a resize or a swap that survived only
  // in component state would vanish on refresh.
  useEffect(() => {
    try {
      localStorage.setItem("remains-book-img-edits", JSON.stringify(imgEdits));
      setSavedSnapshot((prev) => {
        try {
          const snap = JSON.parse(prev) as Record<string, unknown>;
          return JSON.stringify({ ...snap, g: imgEdits });
        } catch {
          return prev;
        }
      });
    } catch {
      // Storage full (a swapped-in original is large): the in-memory
      // draft still applies for this session and the export carries it.
    }
  }, [imgEdits]);
  // Eyedropper (edit mode): the native EyeDropper where the browser has
  // one; otherwise an in-page picking state — the stage's capture-phase
  // click samples instead of acting (see onStagePickClick), and Esc or the
  // hint bar's Cancel leaves it. Either way the sampled hex lands in
  // eyedrop state and EyedropPanel offers the apply scopes. All five
  // helpers are defined here next to their pageBg / bgImg counterparts.
  const startEyedrop = (info: EyedropInfo) => {
    const ED = nativeEyeDropper();
    if (ED) {
      new ED().open().then(
        ({ sRGBHex }) => setEyedrop({ info, color: sRGBHex.toLowerCase() }),
        () => {
          /* aborted in the native UI — nothing to apply */
        },
      );
      return;
    }
    setEyedropHover(null);
    setEyedropPick(info);
  };
  const applyEyedrop = (scope: BgImgScope, hex: string) => {
    if (!eyedrop) return;
    if (scope === "spread") {
      if (eyedrop.info.leftKey) setPageBg(eyedrop.info.leftKey, hex);
      if (eyedrop.info.rightKey) setPageBg(eyedrop.info.rightKey, hex);
      return;
    }
    const key = scope === "left" ? eyedrop.info.leftKey : eyedrop.info.rightKey;
    if (key) setPageBg(key, hex);
  };
  const endEyedropPick = () => {
    setEyedropPick(null);
    setEyedropHover(null);
  };
  const onStagePickClick = (e: ReactMouseEvent) => {
    if (!eyedropPick) return;
    // Capture phase: the sampling click must not reach whatever it lands
    // on — no TOC jump, no text editor, no other edit gesture.
    e.preventDefault();
    e.stopPropagation();
    // A click on an editor control (the 取色 button again, a panel) just
    // leaves picking mode without triggering that control.
    if ((e.target as HTMLElement).closest("[data-noprint]")) {
      endEyedropPick();
      return;
    }
    const r = sampleColorAtPoint(e.clientX, e.clientY);
    if (r && "blocked" in r) {
      setPrMsg(lang === "zh" ? "这张图跨域，取不了色，换个位置试试。" : "That image is cross-origin and cannot be sampled — try another spot.");
      return;
    }
    if (r && "hex" in r) {
      setEyedrop({ info: eyedropPick, color: r.hex });
      endEyedropPick();
      return;
    }
    setPrMsg(lang === "zh" ? "这个位置取不到颜色，换个位置试试。" : "No colour could be sampled there — try another spot.");
  };
  const onStagePickMove = (e: ReactMouseEvent) => {
    if (!eyedropPick || pickHoverRaf.current) return;
    const { clientX, clientY } = e;
    pickHoverRaf.current = requestAnimationFrame(() => {
      pickHoverRaf.current = 0;
      const r = sampleColorAtPoint(clientX, clientY);
      setEyedropHover(r && "hex" in r ? { hex: r.hex, x: clientX, y: clientY } : null);
    });
  };
  useEffect(() => {
    if (!eyedropPick) return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") endEyedropPick();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (pickHoverRaf.current) cancelAnimationFrame(pickHoverRaf.current);
      pickHoverRaf.current = 0;
    };
  }, [eyedropPick]);
  const saveAllEdits = () => {
    localStorage.setItem("remains-book-text-edits", JSON.stringify(textEdits));
    localStorage.setItem("remains-book-page-bg", JSON.stringify(pageBgEdits));
    localStorage.setItem("remains-book-bgimg", JSON.stringify(bgImgEdits));
    localStorage.setItem("remains-book-img-edits", JSON.stringify(imgEdits));
    setSavedSnapshot(JSON.stringify({ t: textEdits, b: pageBgEdits, i: bgImgEdits, g: imgEdits }));
    setPrMsg(lang === "zh" ? "已保存到本机浏览器。" : "Saved in this browser.");
  };
  const buildEditsPayload = () => {
    const pageBg: Record<string, PageBgValue> = { ...PAGE_BACKGROUNDS };
    for (const [k, v] of Object.entries(pageBgEdits)) {
      if (v === "global") delete pageBg[k];
      else pageBg[k] = v;
    }
    const pageBgImages: Record<string, PageBgImage> = { ...PAGE_BACKGROUND_IMAGES };
    for (const [k, v] of Object.entries(bgImgEdits)) {
      if (v === null) delete pageBgImages[k];
      else pageBgImages[k] = v;
    }
    // Picture edits ride along keyed by picture src: { scale?, src? } —
    // src is a replacement image's data URL when the picture was swapped.
    return { textEdits, pageBg, pageBgImages, imageEdits: imgEdits };
  };
  const sentStats = useMemo(() => {
    let total = 0;
    let sent = 0;
    for (const [k, v] of Object.entries(textEdits)) { total++; if (sentSnap.t?.[k] === v) sent++; }
    for (const [k, v] of Object.entries(pageBgEdits)) { total++; if (sentSnap.b?.[k] === v) sent++; }
    for (const [k, v] of Object.entries(bgImgEdits)) { total++; if (eqJSON(sentSnap.i?.[k], v)) sent++; }
    for (const [k, v] of Object.entries(imgEdits)) { total++; if (eqJSON(sentSnap.g?.[k], v)) sent++; }
    return { total, sent };
  }, [textEdits, pageBgEdits, bgImgEdits, imgEdits, sentSnap]);
  // Rule (artist, 2026-11-09): once Make PR has handed the edits off,
  // the editor clears ALL local edits — the next Make PR must contain
  // only new edits, never accumulated stock (「不要记存量」). This
  // replaces the 2026-11-08 "sent" snapshot: instead of marking what
  // was sent, the stores are wiped, and the sent snapshot goes with
  // them so no stale 已发送 mark can resurface on a future edit.
  // buildEditsPayload's pageBg / pageBgImages maps are NOT affected:
  // they are rebuilt from the committed source maps on every Make PR,
  // which is how revocations still propagate server-side; only the
  // local edit stores are cleared.
  const clearAllEdits = () => {
    setTextEdits({});
    setPageBgEdits({});
    setBgImgEdits({});
    setImgEdits({});
    setSentSnap({ t: {}, b: {}, i: {}, g: {} });
    for (const k of ["remains-book-text-edits", "remains-book-page-bg", "remains-book-bgimg", "remains-book-img-edits", "remains-book-sent"]) {
      localStorage.removeItem(k);
    }
    setSavedSnapshot(JSON.stringify({ t: {}, b: {}, i: {}, g: {} }));
  };
  const generatePR = async () => {
    setPrMsg(lang === "zh" ? "正在生成 PR…" : "Creating PR…");
    const payload = buildEditsPayload();
    try {
      const res = await fetch("/api/book-pr", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (res.ok && data.url) {
        clearAllEdits();
        setPrMsg(
          lang === "zh"
            ? `PR: ${data.url} 编辑已清空 — 下次生成 PR 只包含新的编辑。`
            : `PR: ${data.url} Edits cleared — the next Make PR will include only new edits.`,
        );
        return;
      }
      throw new Error(data.error || `HTTP ${res.status}`);
    } catch (err) {
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "book-edits.json";
      a.click();
      URL.revokeObjectURL(a.href);
      clearAllEdits();
      setPrMsg(
        lang === "zh"
          ? `自动生成失败（${err instanceof Error ? err.message : "网络问题"}），已下载 book-edits.json，把它发给 Beignet 即可生成同样的 PR。编辑已清空 — 下次生成 PR 只包含新的编辑。`
          : "Automatic PR failed; book-edits.json downloaded instead, send it to Beignet. Edits cleared — the next Make PR will include only new edits.",
      );
    }
  };
  const stageRef = useRef<HTMLDivElement>(null);

  // Fullscreen viewing (artist, 2026-11-11: 「给这个route做一个全屏模式」).
  // The toolbar toggle puts the whole book root into the browser's
  // fullscreen, so the book fills the screen with no browser chrome. While
  // fullscreen, the toolbar and the pending-edits bar are hidden by CSS
  // (artist, 2026-11-11: fullscreen should not contain the toolbar row) —
  // the only control left is the small floating × (.bk-fs-close) rendered
  // below; ESC also exits natively. Exiting restores the toolbar exactly.
  // Display only: pagination, print/PDF and the editor are untouched. The
  // toolbar button hides itself where the Fullscreen API is unavailable
  // (e.g. iPhone Safari).
  const rootRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  // The folio currently being read, tracked continuously by the live-page
  // tracker below. Entering or leaving fullscreen swaps the scroll
  // container (window outside, .bk-root itself inside — see the
  // :fullscreen CSS), and the new container starts at scrollTop 0, which
  // is why fullscreen used to land back on page 1 (artist, 2026-11-15:
  // 「每次点fullscreen 不许跳回第一页」). The tracker keeps this ref
  // current, the fullscreen-restore effect jumps the new container back
  // to it, and fsSuppressUntilRef stops the tracker from reading the
  // transient page-1 position while the switch settles.
  const readingFolioRef = useRef<number | null>(null);
  const fsSuppressUntilRef = useRef(0);
  const fsSupported =
    typeof document !== "undefined" &&
    document.fullscreenEnabled &&
    typeof HTMLElement.prototype.requestFullscreen === "function";
  useEffect(() => {
    const onFsChange = () => {
      fsSuppressUntilRef.current = Date.now() + 900;
      setIsFullscreen(document.fullscreenElement === rootRef.current);
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);
  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    } else {
      const el = rootRef.current ?? document.documentElement;
      void el.requestFullscreen().catch(() => {});
    }
  };

  usePageMeta({
    title: `${b.title} - ${b.cta}`,
    description: "Remains, a print-ready art book by Chun Wang. Covers and interior pages laid out for PDF export.",
    path: "/catalogs/book",
    noindex: true,
  });

  const { ctx, pages } = useBookModel({ editMode, capLang, textEdits, pageBgEdits, pageBgFor, setPageBg, bgImgEdits, bgImgFor, setBgImg, openBgImagePanel, startEyedrop, openEditor, imgEdits, imgEditFor, setImgEdit, imgSel, selectImg });
  // Every picture already in the book, for the background-image picker.
  const bookImages = useMemo(() => {
    const seen = new Map<string, string>();
    for (const c of ctx.chapters) for (const { item } of c.items) if (!seen.has(item.image_url)) seen.set(item.image_url, item.title);
    return [...seen.entries()].map(([src, title]) => ({ src, title }));
  }, [ctx]);
  const bgPanelCurrent = bgPanel
    ? {
        spread: [bgImgFor(bgPanel.leftKey), bgImgFor(bgPanel.rightKey)].find((e) => e?.scope === "spread"),
        left: bgImgFor(bgPanel.leftKey)?.scope === "page" ? bgImgFor(bgPanel.leftKey) : undefined,
        right: bgImgFor(bgPanel.rightKey)?.scope === "page" ? bgImgFor(bgPanel.rightKey) : undefined,
      }
    : null;
  const spine = spineWidth(pages.length);

  const bleedIn = bleed ? BLEED : 0;
  const pageW = TRIM_W + 2 * bleedIn;
  const pageH = TRIM_H + 2 * bleedIn;
  const wrapW = 2 * TRIM_W + spine + 2 * bleedIn;
  const sheetW = part === "cover" ? wrapW : pageW;

  const sheets: Sheet[] = useMemo(() => {
    if (part === "cover") {
      return [
        {
          key: "wrap",
          side: "single",
          node: (
            <section className="bk-page bk-wrap bk-tone-ink">
              <div className="bk-wrap-back"><BackCoverFace /></div>
              <div className="bk-wrap-spine"><SpineFace ctx={ctx} width={spine} /></div>
              <div className="bk-wrap-front"><FrontCoverFace ctx={ctx} /></div>
            </section>
          ),
        },
      ];
    }
    const interior: Sheet[] = pages.map((p) => ({
      key: `p${p.number}`,
      side: p.number % 2 === 0 ? "verso" : "recto",
      node: <InteriorPageView page={p} ctx={ctx} pages={pages} />,
    }));
    if (part === "interior") return interior;
    return [
      { key: "front", side: "single", node: <section className="bk-page bk-single bk-tone-ink"><FrontCoverFace ctx={ctx} /></section> },
      ...interior,
      { key: "back", side: "single", node: <section className="bk-page bk-single bk-tone-ink"><BackCoverFace /></section> },
    ];
  }, [part, pages, ctx, spine]);

  // Scale the on-screen preview so a full spread (or the cover wrap) fits the viewport width.
  // On phones the unit is a single page instead, so a page fills the screen width.
  useEffect(() => {
    const update = () => {
      const rowWidthPx = (part === "cover" ? wrapW : isMobile ? pageW : 2 * pageW) * PX_PER_IN;
      setZoom(Math.min(1, (window.innerWidth - 32) / rowWidthPx));
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [part, pageW, wrapW, isMobile]);

  // ── Phone page navigation: track the sheet nearest the middle of the
  // screen and offer prev/next + a jump slider in a fixed bottom bar. ──
  const [currentSheet, setCurrentSheet] = useState(0);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  useEffect(() => {
    setCurrentSheet(0);
  }, [part]);
  useEffect(() => {
    if (!isMobile) return;
    const rows = rowRefs.current;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            const idx = Number((e.target as HTMLElement).dataset.sheetIndex);
            if (!Number.isNaN(idx)) setCurrentSheet(idx);
          }
        }
      },
      { rootMargin: "-38% 0px -55% 0px", threshold: 0 },
    );
    rows.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [isMobile, sheets, part]);
  const goToSheet = (idx: number, behavior: ScrollBehavior = "smooth") => {
    const target = Math.max(0, Math.min(sheets.length - 1, idx));
    setCurrentSheet(target);
    rowRefs.current[target]?.scrollIntoView({ behavior, block: "start" });
  };
  const sheetLabel = (key: string): string => {
    if (key === "front") return "Front cover";
    if (key === "back") return "Back cover";
    if (key === "wrap") return "Cover wrap";
    const m = /^p(\d+)$/.exec(key);
    return m ? `Page ${m[1]} / ${pages.length}` : key;
  };

  // ── Deep links ────────────────────────────────────────────────────────────
  // A shared link can name the page it opens on: ?page=<folio> jumps to that
  // printed page, ?section=<key> to a section's opening page — the same
  // first page the contents page prints for that chapter. Section keys:
  // title, contents, preface, about, collage, painting-intro, reverse-index,
  // canva (the facsimile painting book bound into Part 1),
  // or any chapter key (spirit, remains, residuals, shop, ...).
  // Series-driven chapters are keyed "series:<id>" in the book model while
  // shared links name them by the bare series id (?section=negotiated), so
  // both spellings resolve: exact chapter key first, then the series:
  // namespace. (Before this, the bare id never matched a chapter key and
  // the link silently opened at the cover.) With neither parameter nothing
  // changes: the book still opens at the front, and pagination and print
  // are untouched.
  const deepLinkPage = useMemo(() => {
    if (typeof window === "undefined") return null;
    const q = new URLSearchParams(window.location.search);
    const pageParam = q.get("page");
    if (pageParam !== null) {
      const n = Number(pageParam);
      if (Number.isInteger(n) && n >= 1 && n <= pages.length) return n;
    }
    const section = q.get("section");
    if (!section) return null;
    if (section === "painting-intro") {
      // The introduction lives on the Part 1 opener spread now.
      return pages.find((p) => p.spec.kind === "opener" && "chapter" in p.spec && p.spec.chapter.key === "part:afterimages")?.number ?? null;
    }
    if (
      section === "title" ||
      section === "contents" ||
      section === "preface" ||
      section === "about" ||
      section === "reverse-index" ||
      section === "canva"
    ) {
      const kind = section as PageSpec["kind"];
      return pages.find((p) => p.spec.kind === kind)?.number ?? null;
    }
    if (section === "collage") {
      return pages.find((p) => p.spec.kind === "plate" && "chapter" in p.spec && p.spec.chapter.key === "collage")?.number ?? null;
    }
    const chapterStart = (key: string) =>
      pages.find((p) => "chapter" in p.spec && p.spec.chapter.key === key)?.number ?? null;
    return chapterStart(section) ?? chapterStart(`series:${section}`);
  }, [pages]);
  useEffect(() => {
    if (deepLinkPage === null) return;
    let cancelled = false;
    let landedY: number | null = null;
    const target = () => document.getElementById(`bk-page-${deepLinkPage}`);
    if (!target()) return;
    const stop = () => {
      cancelled = true;
    };
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchstart", stop, { passive: true });
    window.addEventListener("pointerdown", stop);
    window.addEventListener("keydown", stop);
    const jump = () => {
      if (cancelled) return;
      target()?.scrollIntoView({ behavior: "auto", block: "start" });
      landedY = window.scrollY;
    };
    // Land by retrying, not by waiting (2026-11-13). The previous code
    // jumped exactly once, gated on document.fonts.ready: the book's
    // first layout pulls dozens of font files from two CDNs, so on a
    // phone the cover sat for as long as the fonts took — and if one
    // subset request stalled, the promise never resolved and the link
    // silently opened on the front cover (her report from the mobile
    // in-app browser: the book loaded, the jump never came). Page
    // geometry here is inch-fixed, so the target's offset never depends
    // on fonts. Jump promptly, then keep checking every half second:
    // landed means the target sits at the top of the viewport with the
    // scroll position settled; while it is off, jump again to absorb
    // any late drift (scrollbar, zoom recompute, image decode). Two
    // guards keep the reader sovereign: any real interaction stops the
    // loop at once, and if the scroll position moves without us after
    // a jump, the reader has taken over and is never yanked back. The
    // attempt gives up after a minute regardless.
    const startedAt = Date.now();
    let prevY: number | null = null;
    let settledChecks = 0;
    let timer = 0;
    const tick = () => {
      if (cancelled) return;
      const el = target();
      if (!el) return;
      const top = el.getBoundingClientRect().top;
      const y = window.scrollY;
      const atTarget = top <= 8 && top >= -window.innerHeight && prevY !== null && y === prevY;
      prevY = y;
      if (atTarget) {
        if (++settledChecks >= 2) return; // landed and settled: stand down
      } else {
        settledChecks = 0;
        if (landedY !== null && Math.abs(y - landedY) > 8) return; // the reader moved: stand down
        jump();
        prevY = window.scrollY;
      }
      if (Date.now() - startedAt > 60_000) return;
      timer = window.setTimeout(tick, 500);
    };
    timer = window.setTimeout(tick, 250);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
      window.removeEventListener("pointerdown", stop);
      window.removeEventListener("keydown", stop);
    };
  }, [deepLinkPage]);

  // ── Live page tracking: the URL always names the page being read ──────
  // (artist, 2026-11-15: 「翻阅的时候 随着下滑 页号全部能自动加在url里
  // deeplink 到页码」). The folio under the viewport's middle line is the
  // page being read; on a spread row both pages share the line, so the
  // row's first (left) page is reported — the same folio a ?page= link
  // to this row lands on. Scrolling is listened to in the capture phase
  // on the document, so it is heard whichever container is scrolling:
  // the window in normal view, or .bk-root itself in fullscreen. The
  // writer below uses history.replaceState only — no history entry per
  // page, no reload, no scroll jump — and because it never touches state
  // the deep-link jump above cannot be re-triggered by it (no loop).
  const [readingFolio, setReadingFolio] = useState<number | null>(null);
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    // Deep-link landing guard: while a ?page=/?section= jump is still on
    // its way, the viewport still shows the front of the book — those
    // readings must not overwrite the folio (in the ref or in the URL)
    // before the jump lands. Tracking unlocks when the target folio is
    // first observed at the middle line, or when the reader takes over
    // with a real interaction (the same sovereignty signals the jump
    // itself stands down on).
    let landed = deepLinkPage === null;
    if (!landed) {
      readingFolioRef.current = deepLinkPage;
      setReadingFolio((prev) => (prev === deepLinkPage ? prev : deepLinkPage));
    }
    const unlock = () => {
      landed = true;
    };
    window.addEventListener("wheel", unlock, { passive: true });
    window.addEventListener("touchstart", unlock, { passive: true });
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    let raf = 0;
    const compute = () => {
      raf = 0;
      // While a fullscreen switch settles, the incoming container sits
      // at scrollTop 0 for a few frames; never let that transient
      // page-1 reading overwrite the folio the reader is actually on.
      if (Date.now() < fsSuppressUntilRef.current) return;
      const midY = window.innerHeight / 2;
      let folio: number | null = null;
      stage.querySelectorAll<HTMLElement>('[id^="bk-page-"]').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top <= midY && r.bottom > midY) {
          const n = Number(el.id.slice("bk-page-".length));
          if (Number.isInteger(n) && (folio === null || n < folio)) folio = n;
        }
      });
      if (folio !== null) {
        if (!landed) {
          if (folio !== deepLinkPage) return; // still travelling: stay silent
          landed = true;
        }
        readingFolioRef.current = folio;
        setReadingFolio((prev) => (prev === folio ? prev : folio));
      }
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(compute);
    };
    compute();
    document.addEventListener("scroll", schedule, { capture: true, passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      document.removeEventListener("scroll", schedule, { capture: true });
      window.removeEventListener("resize", schedule);
      window.removeEventListener("wheel", unlock);
      window.removeEventListener("touchstart", unlock);
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [sheets, deepLinkPage]);
  useEffect(() => {
    if (readingFolio === null) return;
    const url = new URL(window.location.href);
    if (url.searchParams.get("page") === String(readingFolio)) return;
    // Preserve every other parameter (notably ?section=) exactly as-is.
    url.searchParams.set("page", String(readingFolio));
    window.history.replaceState(window.history.state, "", url.toString());
  }, [readingFolio]);

  // ── Fullscreen keeps the page ─────────────────────────────────────────
  // Toggling fullscreen swaps the scroll container (see the note on
  // readingFolioRef above), and the new container starts at the top.
  // After every enter/exit, jump the new container back to the folio
  // that was being read, retrying briefly while the zoom recompute and
  // layout settle — with the same reader-sovereignty guard as the
  // deep-link jump: any real interaction stands the restore down.
  const prevFullscreenRef = useRef(isFullscreen);
  useEffect(() => {
    if (prevFullscreenRef.current === isFullscreen) return;
    prevFullscreenRef.current = isFullscreen;
    const folio = readingFolioRef.current;
    if (folio === null) return;
    let cancelled = false;
    const stop = () => {
      cancelled = true;
    };
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchstart", stop, { passive: true });
    window.addEventListener("pointerdown", stop);
    window.addEventListener("keydown", stop);
    const jump = () => {
      if (cancelled) return;
      document.getElementById(`bk-page-${folio}`)?.scrollIntoView({ behavior: "auto", block: "start" });
    };
    jump();
    const timers = [120, 350, 700].map((ms) => window.setTimeout(jump, ms));
    return () => {
      cancelled = true;
      timers.forEach((t) => window.clearTimeout(t));
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
      window.removeEventListener("pointerdown", stop);
      window.removeEventListener("keydown", stop);
    };
  }, [isFullscreen]);

  const handleSave = async () => {
    if (!stageRef.current) return;
    setPreparing(true);
    try {
      await waitForAssets(stageRef.current);
    } finally {
      setPreparing(false);
    }
    window.print();
  };

  // Download PDF (artist, 2026-11-10): the prominent reader-facing export.
  // Always prints the standard file — part "complete", bleed off, exact
  // 8.5×11in pages — whatever the toolbar currently shows, then restores
  // the previous part/bleed selection once the print dialog closes.
  const handleDownloadPdf = async () => {
    if (!stageRef.current || preparing) return;
    const prevPart = part;
    const prevBleed = bleed;
    if (prevPart !== "complete" || prevBleed) {
      setPart("complete");
      setBleed(false);
      const restore = () => {
        setPart(prevPart);
        setBleed(prevBleed);
      };
      const timer = window.setTimeout(restore, 600_000);
      window.addEventListener(
        "afterprint",
        () => {
          window.clearTimeout(timer);
          restore();
        },
        { once: true }
      );
      // Wait for the standard layout (and its @page rule) to render.
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      );
      await new Promise((resolve) => setTimeout(resolve, 60));
    }
    await handleSave();
  };

  const rootStyle = {
    "--bleed": `${bleedIn}in`,
    "--spine": `${spine}in`,
    "--sheet-w": `${sheetW}in`,
    "--sheet-h": `${pageH}in`,
  } as CSSProperties;

  const partLabels: Record<Part, string> = { complete: b.partComplete, interior: b.partInterior, cover: b.partCover };
  const toggleClass = (on: boolean) =>
    `sans-label font-normal text-xs uppercase tracking-widest px-3 py-2 border transition-colors ${
      on ? "border-foreground bg-foreground text-background" : "border-border hover:text-primary"
    }`;

  return (
    <div ref={rootRef} data-caplang={capLang} className={`bk-root bk-paper-${paper}${isMobile ? " bk-mobile" : ""}${eyedropPick ? " bk-eyedropping" : ""}`} style={rootStyle}>
      {/* One @page size per export: interior/complete pages, or the wide cover wrap. */}
      <style>{`@page { size: ${sheetW}in ${pageH}in; margin: 0; }`}</style>

      {/* Pending-edits reminder (artist, 2026-11-09): while unsent edits
          exist, a bar sits at the very top of the editor so they are not
          forgotten before export. Pending = entries in the five edit
          stores that differ from the sent snapshot (same count as the
          toolbar's Unsent). Make PR clears the stores, so the bar
          disappears on its own; it never renders outside edit mode. */}
      {editMode && sentStats.total - sentStats.sent > 0 && (
        <div data-noprint className="bk-pending-bar">
          {lang === "zh"
            ? `有 pending 编辑，记得导出（${sentStats.total - sentStats.sent}）`
            : `You have pending edits — remember to export (${sentStats.total - sentStats.sent})`}
        </div>
      )}

      {/* Fullscreen close (artist, 2026-11-11): the only control visible
          while fullscreen — a small quiet × in the top-right corner that
          exits the mode. Rendered only while fullscreen is active; the
          toolbar and pending bar are hidden by CSS in that state. */}
      {isFullscreen && (
        <button
          type="button"
          data-noprint
          className="bk-fs-close"
          onClick={toggleFullscreen}
          aria-label={lang === "zh" ? "退出全屏" : "Exit fullscreen"}
          title={lang === "zh" ? "退出全屏" : "Exit fullscreen"}
        >
          ×
        </button>
      )}

      <div data-noprint className="bk-toolbar border-b border-border bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/catalogs"
            className="sans-label font-normal inline-flex items-center gap-2 text-xs uppercase tracking-widest transition-colors hover:text-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t.footer.navCatalogs}
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex">
              {(["complete", "interior", "cover"] as const).map((p) => (
                <button key={p} type="button" onClick={() => setPart(p)} className={`${toggleClass(part === p)} -ml-px first:ml-0`}>
                  {partLabels[p]}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => setBleed((v) => !v)} className={toggleClass(bleed)}>
              {b.bleed} {BLEED}in
            </button>
            {/* Book language (her direction, 2026-11-15; scope widened
                2026-11-19): one switch, three views — bilingual (the
                book's standing composition), English only, Chinese
                only. The switch governs the whole book, not captions
                only. */}
            {/* Her screenshot is the spec (2026-12-09): a text toggle,
                three options separated by "·", the selected one in
                pink, the rest grey; the bilingual option carries both
                languages in its label. This one control is the stated
                exception to the no-"·"-separator rule. */}
            <div className="flex items-center gap-2 px-1" role="group" aria-label="Book language 全书语言">
              {(
                [
                  ["en", "EN"],
                  ["zh", "中文"],
                  ["both", "双语 Bilingual"],
                ] as const
              ).map(([k, label], i) => (
                <span key={k} className="inline-flex items-center gap-2">
                  {i > 0 && <span className="text-muted-foreground" aria-hidden="true">·</span>}
                  <button
                    type="button"
                    onClick={() => setCapLang(k)}
                    style={{ textTransform: "none" }}
                    className={`sans-label text-xs tracking-widest transition-colors ${
                      capLang === k ? "text-primary" : "text-muted-foreground hover:text-primary"
                    }`}
                  >
                    {label}
                  </button>
                </span>
              ))}
            </div>
            {/* Paper-colour switcher removed (artist, 2026-11-15): no
                visible White / Cream / Black control. The paper state
                stays at its "white" default, which the root class and
                page grounds keep using exactly as before. */}
            <button type="button" onClick={() => setEditMode((v) => !v)} className={toggleClass(editMode)}>
              {lang === "zh" ? "编辑模式" : "Edit mode"}
            </button>
            {fsSupported && (
              <button type="button" onClick={toggleFullscreen} className={toggleClass(isFullscreen)}>
                <span className="inline-flex items-center gap-2">
                  {isFullscreen ? <Minimize className="h-3.5 w-3.5" /> : <Maximize className="h-3.5 w-3.5" />}
                  {isFullscreen ? (lang === "zh" ? "退出全屏" : "Exit fullscreen") : (lang === "zh" ? "进入全屏" : "Fullscreen")}
                </span>
              </button>
            )}
            {editMode && (
              <>
                <button type="button" onClick={saveAllEdits} disabled={!editorDirty} className={toggleClass(false)}>
                  {lang === "zh" ? "保存内容修改" : "Save edits"}
                  {editorDirty ? " *" : ""}
                </button>
                <button type="button" onClick={generatePR} className={toggleClass(false)}>
                  {lang === "zh" ? "生成PR" : "Make PR"}
                </button>
                {sentStats.total > 0 && (
                  <span className="bk-sent-summary sans-label">
                    {lang === "zh" ? `已发送 ${sentStats.sent} 未发送 ${sentStats.total - sentStats.sent}` : `Sent ${sentStats.sent} Unsent ${sentStats.total - sentStats.sent}`}
                  </span>
                )}
              </>
            )}
            {/* The old "Save as PDF" button was removed (artist,
                2026-11-15): it duplicated Download PDF — both ended at
                window.print(). handleSave itself stays: handleDownloadPdf
                calls it after forcing the standard layout. */}
            <div className="ml-auto">
              {/* The how-to text that used to sit under this button is
                  now its hover tooltip (artist, 2026-11-15) — nothing
                  instructional is printed on the page anymore. */}
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={preparing}
                title="In the dialog, choose “Save as PDF” — size, margins and backgrounds are already set. 在弹窗里选「另存为 PDF」即可，尺寸、边距和背景都已设好。"
                className="sans-label inline-flex items-center gap-2 text-xs tracking-widest px-4 py-2 bg-primary text-primary-foreground disabled:opacity-60"
              >
                <Download className="h-4 w-4" />
                {preparing ? b.preparing : b.downloadPdf}
              </button>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-3 flex flex-wrap justify-between gap-2 text-[11px] uppercase tracking-[0.18em] text-foreground/60">
          <span>
            {part === "cover" ? `${wrapW.toFixed(3)} × ${pageH.toFixed(3)} in` : `${pageW} × ${pageH} in`} {pages.length} {b.pagesShort} {b.spine}{" "}
            {spine.toFixed(3)} in
          </span>
          {/* The old printHint line ("set Margins to None…") was removed
              (artist, 2026-11-15): it duplicated — and contradicted —
              the Download PDF guidance, which now lives in that
              button's tooltip. */}
        </div>
      </div>

      {panel && (
        <div data-noprint className="bk-editor-panel">
          <div className="bk-editor-head">
            <span className="sans-label">{panel.label}</span>
            <span className="bk-editor-hint">{lang === "zh" ? "改完点「确定」应用到页面，再点工具栏「保存内容修改」存好" : "Apply, then Save edits in the toolbar"}</span>
          </div>
          <textarea value={panel.value} onChange={(e) => setPanel({ ...panel, value: e.target.value })} rows={10} />
          <div className="bk-editor-actions">
            <button
              type="button"
              onClick={() => {
                setTextEdits((prev) => ({ ...prev, [panel.edit]: panel.value }));
                setPanel(null);
              }}
            >
              {lang === "zh" ? "确定" : "Apply"}
            </button>
            <button type="button" onClick={() => setPanel(null)}>
              {lang === "zh" ? "取消" : "Cancel"}
            </button>
          </div>
        </div>
      )}
      {prMsg && (
        <div data-noprint className="bk-editor-msg sans-label">
          {prMsg}
        </div>
      )}

      {imgSel && editMode && (
        <ImgEditPanel
          src={imgSel}
          title={bookImages.find((im) => im.src === imgSel)?.title ?? ""}
          edit={imgEdits[imgSel]}
          sent={!!imgEdits[imgSel] && eqJSON(sentSnap.g?.[imgSel], imgEdits[imgSel])}
          onScale={(s) => {
            // The slider resizes around the picture's centre: shift the
            // offset by half the size change so the centre stays put.
            const g = imgGeom.get(imgSel);
            const cur = imgEdits[imgSel] ?? {};
            const prev = cur.scale && cur.scale > 0 ? cur.scale : 1;
            if (g && !cur.full) {
              setImgEdit(imgSel, { ...cur, scale: s, dx: (cur.dx ?? 0) + ((g.fx * (prev - s)) / 2) * 100, dy: (cur.dy ?? 0) + ((g.fy * (prev - s)) / 2) * 100 });
            } else {
              setImgEdit(imgSel, { ...cur, full: false, scale: s });
            }
          }}
          onFull={(on) => setImgEdit(imgSel, { ...(imgEdits[imgSel] ?? {}), full: on })}
          onReplace={(dataUrl) => setImgEdit(imgSel, { ...(imgEdits[imgSel] ?? {}), src: dataUrl })}
          onReset={() => setImgEdit(imgSel, null)}
          onClose={() => setImgSel(null)}
          lang={lang}
        />
      )}
      {bgPanel && bgPanelCurrent && (
        <BgImagePanel
          key={`${bgPanel.leftKey}|${bgPanel.rightKey}`}
          info={bgPanel}
          images={bookImages}
          current={bgPanelCurrent}
          onApply={applyBgImg}
          onClear={clearBgImg}
          onClose={() => setBgPanel(null)}
          lang={lang}
        />
      )}

      {eyedropPick && (
        <div data-noprint className="bk-editor-panel bk-eyedrop-hint">
          <div className="bk-editor-head">
            <span className="sans-label">{lang === "zh" ? "取色中" : "Picking a colour"}</span>
            <span className="bk-editor-hint">{lang === "zh" ? "点页面上任意一点取它的颜色，Esc 取消" : "Click anywhere on the page to sample its colour — Esc cancels"}</span>
          </div>
          <div className="bk-editor-actions">
            <button type="button" onClick={endEyedropPick}>
              {lang === "zh" ? "取消" : "Cancel"}
            </button>
          </div>
        </div>
      )}
      {eyedrop && (
        <EyedropPanel
          key={`${eyedrop.info.leftKey}|${eyedrop.info.rightKey}|${eyedrop.color}`}
          info={eyedrop.info}
          color={eyedrop.color}
          onApply={applyEyedrop}
          onPickAgain={() => {
            const info = eyedrop.info;
            setEyedrop(null);
            startEyedrop(info);
          }}
          onClose={() => setEyedrop(null)}
          lang={lang}
        />
      )}
      {eyedropPick && eyedropHover && (
        <div data-noprint className="bk-eyedrop-chip" style={{ left: eyedropHover.x + 14, top: eyedropHover.y + 14 }}>
          <span className="bk-eyedrop-swatch" style={{ background: eyedropHover.hex }} />
          <span>{eyedropHover.hex}</span>
        </div>
      )}

      <div
        ref={stageRef}
        className="bk-stage"
        style={{ zoom }}
        onClickCapture={eyedropPick ? onStagePickClick : undefined}
        onMouseMove={eyedropPick ? onStagePickMove : undefined}
      >
        {(isMobile ? sheets.map((s) => [s]) : toSpreads(sheets)).map((row, i) => (
          <div
            key={i}
            ref={isMobile ? (el) => { rowRefs.current[i] = el; } : undefined}
            data-sheet-index={isMobile ? i : undefined}
            className={`bk-spread ${row.length === 1 && row[0]?.side === "single" ? "bk-spread-single" : ""}`}
          >
            {row.map((sheet, j) =>
              sheet ? <div key={sheet.key} className="bk-sheet">{sheet.node}</div> : <div key={`gap-${j}`} className="bk-sheet bk-sheet-empty" data-noprint />,
            )}
          </div>
        ))}
      </div>

      {isMobile && sheets.length > 1 && (
        <div data-noprint className="bk-mobilenav">
          <button type="button" aria-label="Previous page" disabled={currentSheet <= 0} onClick={() => goToSheet(currentSheet - 1)}>
            <ChevronLeft className="h-6 w-6" />
          </button>
          <div className="bk-mobilenav-mid">
            <span className="bk-mobilenav-label">{sheetLabel(sheets[currentSheet]?.key ?? "")}</span>
            <input
              type="range"
              aria-label="Jump to page"
              min={0}
              max={sheets.length - 1}
              value={currentSheet}
              onChange={(e) => goToSheet(Number(e.target.value), "auto")}
            />
          </div>
          <button type="button" aria-label="Next page" disabled={currentSheet >= sheets.length - 1} onClick={() => goToSheet(currentSheet + 1)}>
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>
      )}
    </div>
  );
};

export default CatalogBook;

