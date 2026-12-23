import { useQuery } from "@tanstack/react-query";
import { products, FRAMED_ART_CATEGORY, FRAMED_ART_CATEGORY_ZH, ORIGINAL_ART_CATEGORY, ORIGINAL_ART_CATEGORY_ZH } from "@/lib/products";
import { watercolors, studioCardPayLink, PRINT_9X12_PAYLINK, watercolorThumbImage, watercolorShopTitle } from "@/lib/watercolors";
import { photographyWorks } from "@/lib/photography";
import { remainsWorks } from "@/lib/remains";
import { spiritWorks, spiritCatalogOrder, spiritCoverImage } from "@/lib/21spirit";
import { formatOptionSummary, productOptionSummary, watercolorOptionSummary } from "@/lib/optionSummary";
import { motifOnlyItemIds } from "@/lib/motifIndex";

const DEFAULT_PRINT_INFO = '23 × 30 cm fine art matte paper print';
const DEFAULT_PRINT_INFO_ZH = '23 × 30 厘米精细艺术哑光纸印刷品';
const DEFAULT_PRINT_PRICE = 10;

// Card text joins fragments without the middle dot (her call,
// 2026-12-06: no "·" anywhere). A base that ends a Chinese sentence
// takes the next fragment directly; anything else joins with a space.
const fragmentJoiner = (base: string) => (/[。！？]$/.test(base) ? "" : " ");

const buildDescription = (desc: string | undefined | null, printInfo: string) => {
  const base = desc?.trim();
  return base ? `${base}${fragmentJoiner(base)}${printInfo}` : printInfo;
};

const DIMENSION_RE = /\d+\s*[×x]\s*\d+\s*(cm|厘米)/;

// Print sizes (cm, "W × H") an item can be bought at, derived from the same
// labels the detail pages sell by. Composed catalog items carry printSizes
// explicitly; shop products fall back to the first size in their dimensions.
const PRINT_SIZE_RE = /(\d+)\s*×\s*(\d+)\s*cm/;
const sizeFromText = (text: string | undefined | null): string[] => {
  const m = text?.match(PRINT_SIZE_RE);
  return m ? [`${m[1]} × ${m[2]}`] : [];
};
export const getPrintSizes = (product: { printSizes?: string[]; dimensions?: string }): string[] =>
  product.printSizes ?? sizeFromText(product.dimensions);
// Grid cards for multi-option works (her rule, 2026-11-20): state the
// options plainly, original first, then the print, with no prices and
// no dimensions in the card description.
const MULTI_FRAMED_EN = "Framed original available; also available as a fine art print.";
const MULTI_FRAMED_ZH = "原作（已装裱）可购买；亦提供艺术微喷印刷品";
const MULTI_ORIGINAL_EN = "Original available; also available as a fine art print.";
const MULTI_ORIGINAL_ZH = "原作可购买；亦提供艺术微喷印刷品";
const TWO_PRINTS_EN = "Available as fine art prints in two sizes.";
const TWO_PRINTS_ZH = "提供两种尺寸的艺术微喷印刷品";
const buildMultiDescription = (desc: string | undefined | null, segment: string) => {
  const base = desc?.trim();
  // A base that itself states dimensions is an availability note, not a
  // description; the generated segment replaces it.
  if (base && !DIMENSION_RE.test(base)) return `${base}${fragmentJoiner(base)}${segment}`;
  return segment;
};

// Grid and search cards show only the first block of a work's
// description (the credit lines). Anything after a paragraph break is
// detail-page text and never reaches a card (her ruling, 2026-12-09,
// after the Scottish Highlands #1 card printed the work's full essay).
// The detail pages render the record's full description as before.
const firstBlock = (html?: string): string | undefined =>
  html?.split(/<br\s*\/?>\s*<br\s*\/?>|\n\s*\n/)[0];

function buildCatalogProducts(showAll: boolean) {
  return [
  ...photographyWorks
    .filter((p) => showAll || p.showInStorefront)
    .map((p) => {
      const paddedId = p.id.padStart(2, "0");
      const printInfo = p.printInfo ?? DEFAULT_PRINT_INFO;
      const printInfoZh = p.printInfoZh ?? DEFAULT_PRINT_INFO_ZH;
      const twoPrints = Boolean(p.printPrice && p.printPrice12x18);
      return {
        id: `photography-${p.id}`,
        name: p.title,
        title: p.title,
        title_zh: p.titleZh ?? null,
        description: twoPrints ? buildDescription(firstBlock(p.description), TWO_PRINTS_EN) : buildDescription(firstBlock(p.description), printInfo),
        description_zh: twoPrints ? buildDescription(firstBlock(p.descriptionZh), TWO_PRINTS_ZH) : buildDescription(firstBlock(p.descriptionZh), printInfoZh),
        price: p.postcard ? (p.packetPrice ?? p.printPrice ?? DEFAULT_PRINT_PRICE) : (p.printPrice ?? DEFAULT_PRINT_PRICE),
        printSizes: p.postcard ? ["10 × 15"] : ["23 × 30", ...(p.printPrice12x18 ? ["30 × 46"] : [])],
        priceLabel: p.printPrice && p.printPrice12x18 ? `$${p.printPrice} / $${p.printPrice12x18}` : undefined,
        currency: "USD",
        image_url: p.coverImage ?? `/photography/${paddedId}/thumb-wm-20261219.jpg`,
        secondImageUrl: p.galleryImages?.[1] ?? `/photography/${paddedId}/1-wm-20261219.jpg`,
        category: p.postcard ? "Stationery" : "Fine Art Prints",
        category_zh: p.postcard ? "文具" : "版画 限量版号",
        // Postcards are also giclée prints (her rule, 2026-12-14):
        // Stationery and Fine Art Prints both find them. One-way:
        // non-postcard prints never enter Stationery.
        categories: p.postcard ? ["Stationery", "Fine Art Prints"] : undefined,
        categories_zh: p.postcard ? ["文具", "艺术微喷"] : undefined,
        paylink: p.paylink ?? PRINT_9X12_PAYLINK,
        showInStorefront: p.showInStorefront !== false,
        notForSale: p.notForSale === true,
        soldOut: p.soldOut,
        detailPath: `/photography/${p.id}`,
        optionSummary: p.notForSale || p.postcard ? undefined : formatOptionSummary([{ kind: "print", framed: false }], false),
        optionSummary_zh: p.notForSale || p.postcard ? undefined : formatOptionSummary([{ kind: "print", framed: false }], true),
        is_active: true,
        created_at: new Date().toISOString(),
      };
    }),
  ...remainsWorks
    .filter((w) => showAll || w.showInStorefront)
    .map((w) => {
    const paddedId = w.id.padStart(2, "0");
    return {
      id: `remains-${w.id}`,
      name: w.title,
      title: w.title,
      title_zh: w.titleZh ?? null,
      description: buildDescription(firstBlock(w.description), '10 × 15 cm print on matte fine art paper'),
      description_zh: buildDescription(firstBlock(w.descriptionZh), "10 × 15 厘米哑光艺术微喷"),
      price: w.price ?? 4,
      printSizes: ["10 × 15"],
      currency: "USD",
      image_url: `/remains/${paddedId}/thumb-wm-20261219.jpg`,
      secondImageUrl: `/remains/${paddedId}/1-wm-20261219.jpg`,
      category: "Fine Art Prints",
      category_zh: "版画 限量版号",
      paylink: w.paylink ?? studioCardPayLink(w.title),
      showInStorefront: w.showInStorefront !== false,
      soldOut: w.soldOut,
      detailPath: `/remains/${w.id}`,
      optionSummary: formatOptionSummary([{ kind: "print", framed: false }], false),
      optionSummary_zh: formatOptionSummary([{ kind: "print", framed: false }], true),
      is_active: true,
      created_at: new Date().toISOString(),
    };
  }),
  ...spiritWorks
    .filter((w) => !w.hidden && (!w.catalogOnly || motifOnlyItemIds.has(`spirit-${w.id}`)) && (showAll || w.showInStorefront !== false))
    .map((w) => {
    const paddedId = w.id.padStart(2, "0");
    return {
      id: `spirit-${w.id}`,
      name: w.title,
      title: w.title,
      title_zh: w.titleZh ?? null,
      description: buildDescription(firstBlock(w.description), (w.priceLabel?.match(/\$/g) ?? []).length === 2 ? TWO_PRINTS_EN : w.postcard ? `${w.postcardSize ?? "10 × 15"} cm giclée postcard, printed on matte art paper` : '10 × 15 cm print on matte fine art paper'),
      description_zh: buildDescription(firstBlock(w.descriptionZh), (w.priceLabel?.match(/\$/g) ?? []).length === 2 ? TWO_PRINTS_ZH : w.postcard ? `${w.postcardSize ?? "10 × 15"} 厘米艺术微喷明信片，哑光艺术纸印制` : "10 × 15 厘米哑光艺术微喷"),
      postcardSize: w.postcardSize,
      price: w.price ?? 4,
      printSizes: (w.priceLabel?.match(/\$/g) ?? []).length === 2 ? ["10 × 15", "23 × 30"] : ["10 × 15"],
      priceLabel: w.priceLabel,
      currency: "USD",
      image_url: spiritCoverImage(w),
      secondImageUrl: `/21spirit/${paddedId}/1-wm-20261219.jpg`,
      category: w.postcard ? "Stationery" : "Fine Art Prints",
      category_zh: w.postcard ? "文具" : "版画 限量版号",
      categories: w.postcard ? ["Stationery", "Fine Art Prints"] : undefined,
      categories_zh: w.postcard ? ["文具", "艺术微喷"] : undefined,
      paylink: w.paylink ?? studioCardPayLink(w.title),
      showInStorefront: w.showInStorefront !== false,
      soldOut: w.soldOut,
      detailPath: `/21spirit/${w.id}`,
      optionSummary: w.postcard ? undefined : formatOptionSummary([{ kind: "print", framed: false }], false),
      optionSummary_zh: w.postcard ? undefined : formatOptionSummary([{ kind: "print", framed: false }], true),
      is_active: true,
      created_at: new Date().toISOString(),
    };
  }),
  ...watercolors
    .filter((w) => showAll || w.showInStorefront)
    .map((w) => {
      const paddedId = w.id.padStart(2, "0");
      const printInfo = w.printInfo ?? DEFAULT_PRINT_INFO;
      const printInfoZh = w.printInfoZh ?? DEFAULT_PRINT_INFO_ZH;
      const isMultiOption = Boolean(w.multiOptionsPaylink) || (w.priceLabel?.match(/\$/g) ?? []).length === 2;
      const multiSegEn = w.printOnlyOptions ? TWO_PRINTS_EN : w.framedDimensions ? MULTI_FRAMED_EN : MULTI_ORIGINAL_EN;
      const multiSegZh = w.printOnlyOptions ? TWO_PRINTS_ZH : w.framedDimensions ? MULTI_FRAMED_ZH : MULTI_ORIGINAL_ZH;
      // The print size this work sells at, mirroring WatercolorDetail's
      // option labels: multi-option works use their print option label
      // (default 23 × 30), single-option works their printInfo (default by price).
      const printLabelEn = isMultiOption
        ? (w.printOptionLabel ?? '23 × 30 cm fine art print')
        : (w.printInfo ?? (((w.price ?? w.printPrice ?? DEFAULT_PRINT_PRICE) === 4) ? '10 × 15 cm fine art print' : '23 × 30 cm fine art print'));
      const printSizes = w.printOnlyOptions ? ["10 × 15", "23 × 30"] : sizeFromText(printLabelEn);
      // Original-only works (an explicit option list of nothing but the
      // framed original, e.g. watercolors/1 and /7 after their prints were
      // split off): the card is the original, not a print - its price is
      // the option's price, it carries no print sizes or print segment,
      // and when every option is sold out the card is sold out.
      // A work sold at several price points through an explicit
      // option list shows all of them on its card, in the shop's
      // multi-price form (her call, 2026-12-09: /watercolors/3 has
      // four options and its card showed one price). The record's
      // own priceLabel always wins; the derived label feeds the
      // card's price line only, never the description, category or
      // cart logic, which keep reading the record's own fields.
      const optionPrices = w.purchaseOptions?.length
        ? [...new Set(w.purchaseOptions.map((o) => o.price))].sort((a, b) => a - b)
        : [];
      const cardPriceLabel = w.priceLabel ?? (optionPrices.length >= 2 ? optionPrices.map((p) => `$${p}`).join(" / ") : undefined);
      const originalOnly = Boolean(w.purchaseOptions?.length) && w.purchaseOptions!.every((o) => o.key.startsWith("framed-original"));
      const allOptionsSoldOut = originalOnly && w.purchaseOptions!.every((o) => (w.soldOutOptions ?? []).includes(o.key));
      const baseCategory = w.postcard ? "Stationery" : w.series === "III" ? "Cards" : "Fine Art Prints";
      const baseCategoryZh = w.postcard ? "文具" : w.series === "III" ? "卡片" : "版画 限量版号";
      return {
        id: `watercolor-${w.id}`,
        name: watercolorShopTitle(w, false),
        title: watercolorShopTitle(w, false),
        title_zh: w.shopTitleZh ?? w.titleZh ?? null,
        searchKeywords: w.searchKeywords,
        searchKeywordsZh: w.searchKeywordsZh,
        // Notes from the Road singles are giclée postcards (her rule,
        // 2026-12-14); their card line says so in both languages.
        description: isMultiOption ? buildMultiDescription(w.description, multiSegEn) : originalOnly ? (w.description ?? "") : buildDescription(w.description, w.series === "IV" ? "10 × 15 cm giclée postcard, printed on matte art paper" : printInfo),
        description_zh: isMultiOption ? buildMultiDescription(w.descriptionZh, multiSegZh) : originalOnly ? (w.descriptionZh ?? "") : buildDescription(w.descriptionZh, w.series === "IV" ? "10 × 15 厘米艺术微喷明信片，哑光艺术纸印制" : printInfoZh),
        price: (w.purchaseOptions?.length === 1 ? w.purchaseOptions[0].price : undefined) ?? w.price ?? w.printPrice ?? DEFAULT_PRINT_PRICE,
        printSizes: originalOnly ? [] : printSizes,
        priceLabel: cardPriceLabel,
        currency: "USD",
        image_url: watercolorThumbImage(w),
        secondImageUrl: `/watercolors/${paddedId}/1-wm-20261219.jpg`,
        category: baseCategory,
        category_zh: baseCategoryZh,
        categories: (() => {
          const cats = [baseCategory];
          if (w.postcard) cats.push("Fine Art Prints");
          if (w.series === "IV" && !cats.includes("Stationery")) cats.push("Stationery");
          if (w.framed) cats.push(FRAMED_ART_CATEGORY);
          if (w.originalArt || ((w.priceLabel?.match(/\$/g) ?? []).length >= 2 && !w.printOnlyOptions)) cats.push(ORIGINAL_ART_CATEGORY);
          if (originalOnly) return cats.filter((c) => c !== baseCategory);
          return cats.length > 1 ? cats : undefined;
        })(),
        categories_zh: (() => {
          const cats = [baseCategoryZh];
          if (w.postcard) cats.push("艺术微喷");
          if (w.series === "IV" && !cats.includes("文具")) cats.push("文具");
          if (w.framed) cats.push(FRAMED_ART_CATEGORY_ZH);
          if (w.originalArt || ((w.priceLabel?.match(/\$/g) ?? []).length >= 2 && !w.printOnlyOptions)) cats.push(ORIGINAL_ART_CATEGORY_ZH);
          if (originalOnly) return cats.filter((c) => c !== baseCategoryZh);
          return cats.length > 1 ? cats : undefined;
        })(),
        paylink: w.series === "III" ? studioCardPayLink(w.title) : (w.paylink ?? w.multiOptionsPaylink ?? PRINT_9X12_PAYLINK),
        showInStorefront: w.showInStorefront !== false,
        notForSale: w.notForSale === true,
        soldOut: w.soldOut || allOptionsSoldOut,
        soldOriginal: Boolean(w.soldOriginal || (w.soldOutOptions ?? []).includes("framed-original")),
        detailPath: `/watercolors/${w.id}`,
        optionSummary: w.notForSale ? undefined : watercolorOptionSummary(w, false),
        optionSummary_zh: w.notForSale ? undefined : watercolorOptionSummary(w, true),
        is_active: true,
        created_at: new Date().toISOString(),
      };
    }),
  ];
}

const catalogProducts = buildCatalogProducts(false);

// Ordered to match the shop grid. Used by detail pages so prev/next matches what the visitor sees.
export const shopOrderNavigableItems = [
  // Shop products (non-print items visible in storefront)
  ...products
    .filter((p) => p.showInStorefront !== false)
    .map((p) => ({ type: "product" as const, id: p.id, path: `/product/${p.id}` })),
  // Fine Art Prints: photography, remains, spirit, then watercolors (I & II)
  ...photographyWorks
    .filter((p) => p.showInStorefront)
    .map((p) => ({ type: "photography" as const, id: p.id, path: `/photography/${p.id}` })),
  ...remainsWorks
    .filter((w) => w.showInStorefront !== false)
    .map((w) => ({ type: "remains" as const, id: w.id, path: `/remains/${w.id}` })),
  ...spiritWorks
    .filter((w) => !w.hidden)
    .map((w) => ({ type: "spirit" as const, id: w.id, path: `/21spirit/${w.id}` })),
  // Watercolors: prints (I & II) immediately before cards (III)
  ...watercolors
    .filter((w) => w.showInStorefront !== false && w.series !== "III")
    .map((w) => ({ type: "watercolor" as const, id: w.id, path: `/watercolors/${w.id}` })),
  ...watercolors
    .filter((w) => w.showInStorefront !== false && w.series === "III")
    .map((w) => ({ type: "watercolor" as const, id: w.id, path: `/watercolors/${w.id}` })),
];

// Buyable-only cycle for detail pages reached the ordinary way (shop grid,
// search, a direct link). The artist's rule (2026-12-04): prev/next moves
// only among works that can actually be bought. Same order as the shop
// list above, minus the stops that are not for sale: photography works
// flagged notForSale, spirit works that are catalog-only, and sold-out
// watercolors and products.
export const buyableNavigableItems = [
  ...products
    .filter((p) => p.showInStorefront !== false && !p.soldOut && !(p as { notForSale?: boolean }).notForSale)
    .map((p) => ({ type: "product" as const, id: p.id, path: `/product/${p.id}` })),
  ...photographyWorks
    .filter((p) => p.showInStorefront && !p.notForSale)
    .map((p) => ({ type: "photography" as const, id: p.id, path: `/photography/${p.id}` })),
  ...remainsWorks
    .filter((w) => w.showInStorefront !== false)
    .map((w) => ({ type: "remains" as const, id: w.id, path: `/remains/${w.id}` })),
  ...spiritWorks
    .filter((w) => !w.hidden && !w.catalogOnly)
    .map((w) => ({ type: "spirit" as const, id: w.id, path: `/21spirit/${w.id}` })),
  ...watercolors
    .filter((w) => w.showInStorefront !== false && w.series !== "III" && !w.soldOut && !w.notForSale)
    .map((w) => ({ type: "watercolor" as const, id: w.id, path: `/watercolors/${w.id}` })),
  ...watercolors
    .filter((w) => w.showInStorefront !== false && w.series === "III" && !w.soldOut && !w.notForSale)
    .map((w) => ({ type: "watercolor" as const, id: w.id, path: `/watercolors/${w.id}` })),
];

// Catalog cycles, used only when the visitor arrived from a catalog page
// (the catalog pages pass navFrom: "catalog" in the router state, and the
// detail pages forward it as they move). Each list mirrors its catalog
// page's own list and order, including works that are not for sale: from
// the catalog you can keep browsing the catalog.
export const photographyCatalogNavigableItems = [...photographyWorks]
  .sort((a, b) => Number(b.highlight ?? false) - Number(a.highlight ?? false))
  .map((p) => ({ type: "photography" as const, id: p.id, path: `/photography/${p.id}` }));

export const remainsCatalogNavigableItems = remainsWorks.map((w) => ({
  type: "remains" as const,
  id: w.id,
  path: `/remains/${w.id}`,
}));

export const spiritCatalogNavigableItems = [...spiritWorks]
  .filter((w) => !w.hidden)
  .sort(spiritCatalogOrder)
  .map((w) => ({ type: "spirit" as const, id: w.id, path: `/21spirit/${w.id}` }));

export const watercolorSeriesNavigableItems = (seriesId: string) =>
  watercolors
    .filter((w) => w.series === seriesId && !w.hidden)
    .sort((a, b) => {
      const score = (w: (typeof watercolors)[number]) => (w.pinFirst ? 0 : w.highlight ? 1 : 2);
      return score(a) - score(b);
    })
    .map((w) => ({ type: "watercolor" as const, id: w.id, path: `/watercolors/${w.id}` }));

export function getArtboxPrintCount(productId: string): number {
  if (productId === "artbox-watercolor") return watercolors.filter(w => w.includeInArtbox).length;
  if (productId === "artbox-photography") return photographyWorks.filter(w => w.includeInArtbox).length;
  if (productId === "artbox-remains") return remainsWorks.filter(w => w.includeInArtbox).length;
  if (productId === "artbox-spirit") return spiritWorks.filter(w => w.includeInArtbox).length;
  return 0;
}

export const useProducts = (showAll: boolean = false) => {
  return useQuery({
    queryKey: ["products", showAll],
    queryFn: async () => {
      await new Promise(resolve => setTimeout(resolve, 300));
      const allCatalogProducts = showAll ? buildCatalogProducts(true) : catalogProducts;
      const printProducts = allCatalogProducts.filter(p => p.category === "Fine Art Prints");
      const cardProducts = allCatalogProducts.filter(p => p.category === "Cards");
      const stationeryProducts = allCatalogProducts.filter(p => p.category === "Stationery");
      // Products flagged hidden (the product counterpart of the catalog
      // works' hidden flag) leave every surface this list feeds, in all
      // modes; their selling setup stays in the data untouched.
      const visibleProducts = products
        .filter((p) => !(p as { hidden?: boolean }).hidden)
        .map((p) => ({
          ...p,
          optionSummary: productOptionSummary(p, false),
          optionSummary_zh: productOptionSummary(p, true),
        }));
      return [...visibleProducts, ...printProducts, ...cardProducts, ...stationeryProducts];
    },
  });
};

/**
 * How many items the default storefront grid shows, for the homepage hero's
 * "N pieces for sale" line. Shares ProductGrid's query (and so its cache) and
 * applies the same storefront filter it does in its default mode.
 */
export const useStorefrontCount = (): number => {
  const { data } = useProducts(true);
  return data?.filter((p) => p.showInStorefront !== false).length ?? 0;
};
