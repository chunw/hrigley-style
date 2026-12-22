import { products, getProductCollections, getProductCollectionsZh } from "@/lib/products";
import {
  watercolors,
  seriesList,
  watercolorShopTitle,
  watercolorThumbImage,
  type Watercolor,
} from "@/lib/watercolors";
import { photographyWorks, catalogMeta as photographyMeta } from "@/lib/photography";
import { remainsWorks, catalogMeta as remainsMeta } from "@/lib/remains";
import { spiritWorks, spiritCoverImage, catalogMeta as spiritMeta } from "@/lib/21spirit";

// Submission config. The artist deploys the Google Apps Script web app
// herself and supplies its URL here, replacing the placeholder below.
// Until then the form shows its error state with a mailto fallback.
// The token is shared with that script. It sits in the page, so it is
// spam friction, not a secret.
export const POSTCARD_DESK_ENDPOINT = "https://script.google.com/macros/s/AKfycbxBMlqOAfKU0WjNZ8Hhu2CUXuusxuSTr9jSfaZEDJZSp3vgf7GlJp1Utf-iew6jpD0o/exec";
export const POSTCARD_DESK_TOKEN = "9189810669b4b7e8585e0e5cebabec4b";

// The postcard desk's selectable set, derived from the shop's own data
// layer, never a hand-kept list. A work is selectable when a visitor can
// currently get it as a 4x6 (10 x 15 cm) postcard, mirroring the option
// logic each detail page sells by:
// - watercolors: Notes from the Road singles, postcard-flagged works,
//   works with a postcard price, two-print works, explicit purchase
//   options naming 10 x 15, a 10 x 15 print line, or a single $4 print;
// - photography: postcard-flagged works (the rest sell at 23 x 30);
// - remains: every visible work sells as a 10 x 15 print;
// - spirit: every visible, non-catalog-only work except the 9x12-only
//   poster version;
// - shop products whose own dimensions are a single 10 x 15 cm card
//   (double-sided prints and single postcards; sets and packets, whose
//   dimensions start with "Set of", stay out), minus a double-sided
//   product that duplicates a visible spirit work's own card.
// Hidden, sold-out, not-for-sale and catalog-only works stay out. New
// postcards added to the shop flow in on their own.

export interface PostcardChoice {
  id: string;
  titleEn: string;
  titleZh: string | null;
  image: string;
  seriesEn: string;
  seriesZh: string;
  detailPath: string;
}

const seriesById = new Map(seriesList.map((s) => [s.id, s]));

const watercolorHasPostcard = (w: Watercolor): boolean => {
  if (w.series === "IV" || w.postcard || w.postcardPrice || w.printOnlyOptions) return true;
  if ((w.purchaseOptions ?? []).some((o) => o.labelEn.includes("10 × 15"))) return true;
  if (w.printInfo?.includes("10 × 15") || w.printOptionLabel?.includes("10 × 15")) return true;
  const multi = Boolean(w.multiOptionsPaylink) || (w.priceLabel?.match(/\$/g) ?? []).length === 2;
  return !multi && (w.price ?? w.printPrice) === 4;
};

const fromWatercolors: PostcardChoice[] = watercolors
  .filter(
    (w) =>
      !w.hidden &&
      w.series !== "III" &&
      !w.notForSale &&
      !w.soldOut &&
      watercolorHasPostcard(w),
  )
  .map((w) => {
    const s = seriesById.get(w.series);
    return {
      id: `watercolor-${w.id}`,
      titleEn: watercolorShopTitle(w, false),
      titleZh: w.shopTitleZh ?? w.titleZh ?? null,
      image: w.cardImage ?? watercolorThumbImage(w),
      seriesEn: s?.englishName ?? "Watercolor",
      seriesZh: s?.chineseName ?? "水彩",
      detailPath: `/watercolors/${w.id}`,
    };
  });

const fromPhotography: PostcardChoice[] = photographyWorks
  .filter((p) => !p.hidden && !p.notForSale && (p.postcard || p.printInfo?.includes("10 × 15")))
  .map((p) => ({
    id: `photography-${p.id}`,
    titleEn: p.title,
    titleZh: p.titleZh ?? null,
    image: p.coverImage ?? `/photography/${p.id.padStart(2, "0")}/thumb-wm-20261219.jpg`,
    seriesEn: photographyMeta.en,
    seriesZh: photographyMeta.zh,
    detailPath: `/photography/${p.id}`,
  }));

const fromRemains: PostcardChoice[] = remainsWorks
  .filter((w) => !w.hidden)
  .map((w) => ({
    id: `remains-${w.id}`,
    titleEn: w.title,
    titleZh: w.titleZh ?? null,
    image: w.image ?? `/remains/${w.id.padStart(2, "0")}/thumb-wm-20261219.jpg`,
    seriesEn: remainsMeta.en,
    seriesZh: remainsMeta.zh,
    detailPath: `/remains/${w.id}`,
  }));

const visibleSpirit = spiritWorks.filter((w) => !w.hidden && !w.catalogOnly);
const fromSpirit: PostcardChoice[] = visibleSpirit
  .filter((w) => w.doubleSidedPrint || w.metallicPrint || w.postcard || w.printSize !== "9x12")
  .map((w) => ({
    id: `spirit-${w.id}`,
    titleEn: w.title,
    titleZh: w.titleZh ?? null,
    image: spiritCoverImage(w),
    seriesEn: spiritMeta.en,
    seriesZh: spiritMeta.zh,
    detailPath: `/21spirit/${w.id}`,
  }));

const fromProducts: PostcardChoice[] = products
  .filter(
    (p) =>
      !(p as { hidden?: boolean }).hidden &&
      !p.soldOut &&
      (p.dimensions ?? "").trim().startsWith("10 × 15 cm") &&
      // A double-sided product naming a visible spirit work is that
      // work's own card already listed above; do not show it twice.
      !visibleSpirit.some(
        (w) => w.doubleSidedPrint && (p.title ?? p.name).startsWith(`${w.title} /`),
      ),
  )
  .map((p) => {
    const collectionEn = getProductCollections(p)[0];
    const isSpirit = collectionEn === "21 Spirit";
    return {
      id: `product-${p.id}`,
      titleEn: p.title ?? p.name,
      titleZh: p.title_zh ?? null,
      image: p.image_url,
      // Products file this series as "21 Spirit"; the works file it
      // under the series' full name. One series, one filter entry.
      seriesEn: isSpirit ? spiritMeta.en : collectionEn ?? "Postcards",
      seriesZh: isSpirit ? spiritMeta.zh : getProductCollectionsZh(p)[0] ?? "明信片",
      detailPath: `/product/${p.id}`,
    };
  });

// Series order on the desk. Series not named here follow in the order
// their first card appears, so a future series shows up without a code
// change.
const SERIES_ORDER = [
  "Residuals",
  "Still Things",
  "Notes from the Road",
  photographyMeta.en,
  spiritMeta.en,
  "21 Spirit",
  remainsMeta.en,
];

// Removed from the desk only, at her word on 2026-12-21. The three
// double-sided prints and Breakfast Residuals No. 3 stay listed and on
// sale everywhere else; they are simply not selectable here.
const POSTCARD_DESK_EXCLUDED_IDS = new Set([
  "spirit-1",
  "product-from-covid-19-to-the-end-of-neoliberalism-double-sided-print",
  "product-bubbles-on-red-meanwhile-humans-print",
  "watercolor-3",
]);

export const postcardChoices: PostcardChoice[] = [
  ...fromWatercolors,
  ...fromPhotography,
  ...fromSpirit,
  ...fromRemains,
  ...fromProducts,
]
  .filter((c) => !POSTCARD_DESK_EXCLUDED_IDS.has(c.id))
  .sort((a, b) => {
    const rank = (s: string) => {
      const i = SERIES_ORDER.indexOf(s);
      return i === -1 ? SERIES_ORDER.length : i;
    };
    return rank(a.seriesEn) - rank(b.seriesEn);
  });

export const postcardSeries: { en: string; zh: string; count: number }[] = (() => {
  const seen = new Map<string, { en: string; zh: string; count: number }>();
  for (const c of postcardChoices) {
    const entry = seen.get(c.seriesEn) ?? { en: c.seriesEn, zh: c.seriesZh, count: 0 };
    entry.count += 1;
    seen.set(c.seriesEn, entry);
  }
  return [...seen.values()];
})();
