import { products, PRINT_PACKET_SERIES_IMAGES } from "@/lib/products";
import { watercolors, watercolorMainImage, watercolorThumbImage } from "@/lib/watercolors";
import { photographyWorks, type PhotographyWork } from "@/lib/photography";
import { remainsWorks } from "@/lib/remains";
import { spiritWorks } from "@/lib/21spirit";

export interface PrintSizeCm {
  widthCm: number;
  heightCm: number;
}

/** One print inside a packet: what goes on the wall when the packet is
    hung, instead of the packet's cover image. */
export interface PacketPiece {
  textureUrl: string;
  title: string;
  titleZh?: string;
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
  /** Every print size this work is sold in, first entry is the default.
      Mirrors the options on the work's own detail page. */
  sizesCm: PrintSizeCm[];
  /** For packets: the individual prints inside, hung one per frame. */
  contents?: PacketPiece[];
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

/* The prints inside a photography packet, from the work's own detail
   gallery (the cover shot itself is packaging, not a print). The
   Sahara packet has no explicit gallery list, so its archive cards are
   enumerated from the folder contents. */
function photographyContents(p: PhotographyWork): PacketPiece[] | undefined {
  if (p.packetPrice == null) return undefined;
  if (p.galleryImages?.length) {
    const prints = p.galleryImages.filter((url) => url !== p.coverImage);
    if (prints.length) {
      return prints.map((url) => ({ textureUrl: url, title: p.title, titleZh: p.titleZh }));
    }
  }
  if (p.id === "7") {
    return ["1", "2", "3", "4", "5", "6", "7", "8", "9", "11"].map((n) => ({
      textureUrl: `/photography/07/${n}-wm-20261219.jpg`,
      title: p.title,
      titleZh: p.titleZh,
    }));
  }
  return undefined;
}

/* The prints inside a Fine Art Prints packet product: the series images
   the packet is made of (Remains and Spirit packets), or the Notes from
   the Road watercolors for the postcard packet. */
function productContents(productId: string, fallbackTitle: string, fallbackTitleZh?: string): PacketPiece[] | undefined {
  const seriesImages = PRINT_PACKET_SERIES_IMAGES[productId];
  if (seriesImages) {
    return seriesImages.map((url) => {
      const num = url.match(/\/(\d+)\/main(?:-wm-20261219)?\.jpg$/)?.[1];
      const work = productId.startsWith("remains")
        ? remainsWorks.find((w) => pad(w.id) === num)
        : spiritWorks.find((w) => pad(w.id) === num);
      return {
        textureUrl: url,
        title: work?.title ?? fallbackTitle,
        titleZh: work?.titleZh ?? fallbackTitleZh,
      };
    });
  }
  if (productId === "notes-from-the-road-postcard-packet") {
    return watercolors
      .filter((w) => w.series === "IV")
      .map((w) => ({
        textureUrl: watercolorMainImage(w),
        title: w.title,
        titleZh: w.titleZh,
      }));
  }
  return undefined;
}

function buildRecords(): PrintRecord[] {
  const packetRecords: PrintRecord[] = products
    .filter(
      (p) =>
        p.is_active &&
        p.showInStorefront !== false &&
        (p.category === "Fine Art Prints" || p.categories?.includes("Fine Art Prints")),
    )
    .map((p) => {
      const sizesCm: PrintSizeCm[] = [sizeFromText(p.dimensions) ?? { widthCm: 10, heightCm: 15 }];
      return {
        id: p.id,
        title: p.title,
        titleZh: p.title_zh,
        price: p.price,
        statedSizeCm: sizesCm[0],
        sizesCm,
        contents: productContents(p.id, p.title, p.title_zh),
        imageUrl: p.image_url,
        textureUrl: p.image_url,
        detailPath: `/product/${p.id}`,
        soldOut: (p as { soldOut?: boolean }).soldOut,
      };
    });

  const photographyRecords: PrintRecord[] = photographyWorks
    .filter((p) => p.showInStorefront)
    .map((p) => {
      const sizesCm: PrintSizeCm[] =
        p.packetPrice != null
          ? [sizeFromText(p.printInfo) ?? { widthCm: 10, heightCm: 15 }]
          : [
              { widthCm: 23, heightCm: 30 },
              ...(p.printPrice12x18 ? [{ widthCm: 30, heightCm: 46 }] : []),
            ];
      return {
        id: `photography-${p.id}`,
        title: p.title,
        titleZh: p.titleZh,
        price: p.packetPrice ?? p.printPrice ?? 10,
        printInfo: p.printInfo,
        printInfoZh: p.printInfoZh,
        statedSizeCm: sizesCm[0],
        sizesCm,
        contents: photographyContents(p),
        imageUrl: p.coverImage ?? `/photography/${pad(p.id)}/thumb-wm-20261219.jpg`,
        textureUrl: p.coverImage ?? `/photography/${pad(p.id)}/main-wm-20261219.jpg`,
        detailPath: `/photography/${p.id}`,
      };
    });

  const spiritRecords: PrintRecord[] = spiritWorks
    .filter((w) => !w.catalogOnly && w.showInStorefront !== false)
    .map((w) => {
      const sizesCm: PrintSizeCm[] =
        countPrices(w.priceLabel) === 2
          ? [
              { widthCm: 10, heightCm: 15 },
              { widthCm: 23, heightCm: 30 },
            ]
          : [{ widthCm: 10, heightCm: 15 }];
      return {
        id: `spirit-${w.id}`,
        title: w.title,
        titleZh: w.titleZh,
        price: w.price ?? 4,
        priceLabel: w.priceLabel,
        statedSizeCm: sizesCm[0],
        sizesCm,
        imageUrl: `/21spirit/${pad(w.id)}/thumb-wm-20261219.jpg`,
        textureUrl: `/21spirit/${pad(w.id)}/main-wm-20261219.jpg`,
        detailPath: `/21spirit/${w.id}`,
      };
    });

  const remainsRecords: PrintRecord[] = remainsWorks
    .filter((w) => w.showInStorefront)
    .map((w) => {
      const sizesCm: PrintSizeCm[] = [{ widthCm: 10, heightCm: 15 }];
      return {
        id: `remains-${w.id}`,
        title: w.title,
        titleZh: w.titleZh,
        price: w.price ?? 4,
        statedSizeCm: sizesCm[0],
        sizesCm,
        imageUrl: `/remains/${pad(w.id)}/thumb-wm-20261219.jpg`,
        textureUrl: `/remains/${pad(w.id)}/main-wm-20261219.jpg`,
        detailPath: `/remains/${w.id}`,
      };
    });

  // Works she keeps in the shop but out of the Room Preview
  // (三块腐乳 / Three Pieces of Fermented Tofu, her call 2026-12-06).
  const ROOM_EXCLUDED_WATERCOLOR_IDS = new Set(["7"]);

  const watercolorRecords: PrintRecord[] = watercolors
    .filter((w) => w.showInStorefront && !w.hidden && !w.mergedInto && w.series !== "III" && !ROOM_EXCLUDED_WATERCOLOR_IDS.has(w.id))
    .map((w) => {
      const sizesCm: PrintSizeCm[] = [
        sizeFromText(w.printOptionLabel) ??
          sizeFromText(w.printInfo) ??
          (w.price === 4 ? { widthCm: 10, heightCm: 15 } : { widthCm: 23, heightCm: 30 }),
      ];
      return {
        id: `watercolor-${w.id}`,
        title: w.title,
        titleZh: w.titleZh,
        price: w.price ?? w.printPrice ?? 10,
        priceLabel: w.priceLabel,
        printInfo: w.printInfo,
        printInfoZh: w.printInfoZh,
        statedSizeCm: sizesCm[0],
        sizesCm,
        imageUrl: watercolorThumbImage(w),
        textureUrl: watercolorMainImage(w),
        detailPath: `/watercolors/${w.id}`,
        soldOut: w.soldOut,
      };
    });

  return [...packetRecords, ...photographyRecords, ...spiritRecords, ...remainsRecords, ...watercolorRecords];
}

/* Storefront-visible Fine Art Prints, built at compile time from the same
   local data modules the shop renders. The filters mirror
   buildCatalogProducts in src/hooks/useProducts.ts (the shop grid's
   builder): photography and watercolors by a truthy showInStorefront,
   spirit and products by showInStorefront !== false. Tier B hidden
   works and Tier C studio cards are excluded. Packet records carry
   their contents so the wall hangs the prints inside the packet, and
   every record carries the print sizes its detail page offers. */
export const roomPreviewRecords: PrintRecord[] = buildRecords();
