import { products } from "@/lib/products";
import { watercolors } from "@/lib/watercolors";
import { photographyWorks } from "@/lib/photography";
import { remainsWorks } from "@/lib/remains";
import { spiritWorks } from "@/lib/21spirit";

export interface PrintSizeCm {
  widthCm: number;
  heightCm: number;
}

export interface PrintRecord {
  id: string;
  title: string;
  titleZh?: string;
  /** Detail-page print-option price in USD (first option where two exist). */
  price: number;
  /** Verbatim multi-price label where the work sells at more than one price. */
  priceLabel?: string;
  /** Verbatim print availability text where the source states one. */
  printInfo?: string;
  printInfoZh?: string;
  /** Print size stated for this work, in cm. Absent when no size is stated. */
  statedSizeCm?: PrintSizeCm;
  /** Picker thumbnail: thumb.jpg, cover image, or product cover. */
  imageUrl: string;
  /** Wall texture: main.jpg, cover image, or product cover. */
  textureUrl: string;
  detailPath: string;
  soldOut?: boolean;
}

const CM_RE = /(\d+(?:\.\d+)?)\s*×\s*(\d+(?:\.\d+)?)\s*cm/;
const IN_RE = /(\d+(?:\.\d+)?)\s*×\s*(\d+(?:\.\d+)?)\s*in/;

function sizeFromText(text: string | undefined | null): PrintSizeCm | undefined {
  const cm = text?.match(CM_RE);
  if (cm) return { widthCm: Number(cm[1]), heightCm: Number(cm[2]) };
  const inches = text?.match(IN_RE);
  if (inches) {
    return { widthCm: Number(inches[1]) * 2.54, heightCm: Number(inches[2]) * 2.54 };
  }
  return undefined;
}

function countPrices(label: string | undefined | null): number {
  return (label?.match(/\$/g) ?? []).length;
}

function pad(id: string): string {
  return id.padStart(2, "0");
}

function buildRecords(): PrintRecord[] {
  const packetRecords: PrintRecord[] = products
    .filter((p) => p.is_active && p.showInStorefront !== false && p.category === "Fine Art Prints")
    .map((p) => ({
      id: p.id,
      title: p.title,
      titleZh: p.title_zh,
      price: p.price,
      statedSizeCm: sizeFromText(p.dimensions),
      imageUrl: p.image_url,
      textureUrl: p.image_url,
      detailPath: `/product/${p.id}`,
      soldOut: (p as { soldOut?: boolean }).soldOut,
    }));

  const photographyRecords: PrintRecord[] = photographyWorks
    .filter((p) => p.showInStorefront)
    .map((p) => ({
      id: `photography-${p.id}`,
      title: p.title,
      titleZh: p.titleZh,
      price: p.packetPrice ?? p.printPrice ?? 10,
      printInfo: p.printInfo,
      printInfoZh: p.printInfoZh,
      statedSizeCm: sizeFromText(p.printInfo),
      imageUrl: p.coverImage ?? `/photography/${pad(p.id)}/thumb.jpg`,
      textureUrl: p.coverImage ?? `/photography/${pad(p.id)}/main.jpg`,
      detailPath: `/photography/${p.id}`,
    }));

  const spiritRecords: PrintRecord[] = spiritWorks
    .filter((w) => !w.catalogOnly && w.showInStorefront !== false)
    .map((w) => ({
      id: `spirit-${w.id}`,
      title: w.title,
      titleZh: w.titleZh,
      price: w.price ?? 4,
      priceLabel: w.priceLabel,
      statedSizeCm: countPrices(w.priceLabel) === 2 ? { widthCm: 10, heightCm: 15 } : undefined,
      imageUrl: `/21spirit/${pad(w.id)}/thumb.jpg`,
      textureUrl: `/21spirit/${pad(w.id)}/main.jpg`,
      detailPath: `/21spirit/${w.id}`,
    }));

  const remainsRecords: PrintRecord[] = remainsWorks
    .filter((w) => w.showInStorefront)
    .map((w) => ({
      id: `remains-${w.id}`,
      title: w.title,
      titleZh: w.titleZh,
      price: w.price ?? 4,
      statedSizeCm: { widthCm: 10, heightCm: 15 },
      imageUrl: `/remains/${pad(w.id)}/thumb.jpg`,
      textureUrl: `/remains/${pad(w.id)}/main.jpg`,
      detailPath: `/remains/${w.id}`,
    }));

  const watercolorRecords: PrintRecord[] = watercolors
    .filter((w) => w.showInStorefront && !w.hidden && !w.mergedInto && w.series !== "III")
    .map((w) => ({
      id: `watercolor-${w.id}`,
      title: w.title,
      titleZh: w.titleZh,
      price: w.price ?? w.printPrice ?? 10,
      priceLabel: w.priceLabel,
      printInfo: w.printInfo,
      printInfoZh: w.printInfoZh,
      statedSizeCm: sizeFromText(w.printOptionLabel),
      imageUrl: `/watercolors/${pad(w.id)}/thumb.jpg`,
      textureUrl: `/watercolors/${pad(w.id)}/main.jpg`,
      detailPath: `/watercolors/${w.id}`,
      soldOut: w.soldOut,
    }));

  return [...packetRecords, ...photographyRecords, ...spiritRecords, ...remainsRecords, ...watercolorRecords];
}

/* Storefront-visible Fine Art Prints, built at compile time from the same
   local data modules the shop renders. The filters mirror
   buildCatalogProducts in src/hooks/useProducts.ts (the shop grid's
   builder): photography and watercolors by a truthy showInStorefront,
   spirit and products by showInStorefront !== false. The Dec 3 batch
   unhid four works, so this is 24 records, not the 20 in the Dec 4
   live-bundle catalog. Tier B hidden works and Tier C studio cards
   are excluded. */
export const roomPreviewRecords: PrintRecord[] = buildRecords();
