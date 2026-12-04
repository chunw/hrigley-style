import { products } from "@/lib/products";
import { watercolors } from "@/lib/watercolors";
import { photographyWorks } from "@/lib/photography";
import { spiritWorks } from "@/lib/21spirit";

/**
 * The site-wide highlighted set, read from one place.
 *
 * "Highlighted" is a single concept shared by shop products and catalog
 * works: each source data file flags its own entries with its existing
 * `highlight` field. The flag stays in the data files; this module is the
 * one reading layer over all three, so the homepage shop grid's
 * Highlighted filter (and anything else that needs the set) reads from
 * here instead of re-deriving it per surface. Detail pages mark flagged
 * entries with a pink star and the catalog pages sort them first, off the
 * same flag in the data.
 */
export type HighlightedKind = "product" | "watercolor" | "photography" | "spirit";

export interface HighlightedEntry {
  kind: HighlightedKind;
  /** The entry's id in its own source data file. */
  id: string;
  /** The id the same entry carries in the shop grid (see useProducts). */
  gridId: string;
  title: string;
  titleZh: string | null;
  /** The entry's own detail page. */
  detailPath: string;
}

export const highlightedEntries: HighlightedEntry[] = [
  ...products
    .filter((p) => !!(p as { highlight?: boolean }).highlight)
    .map((p) => ({
      kind: "product" as const,
      id: p.id,
      gridId: p.id,
      title: (p as { title?: string | null }).title || p.name,
      titleZh: (p as { title_zh?: string | null }).title_zh ?? null,
      detailPath: `/product/${p.id}`,
    })),
  ...watercolors
    .filter((w) => w.highlight)
    .map((w) => ({
      kind: "watercolor" as const,
      id: String(w.id),
      gridId: `watercolor-${w.id}`,
      title: w.title,
      titleZh: w.titleZh ?? null,
      detailPath: `/watercolors/${w.id}`,
    })),
  ...photographyWorks
    .filter((w) => w.highlight)
    .map((w) => ({
      kind: "photography" as const,
      id: String(w.id),
      gridId: `photography-${w.id}`,
      title: w.title,
      titleZh: w.titleZh ?? null,
      detailPath: `/photography/${w.id}`,
    })),
  ...spiritWorks
    .filter((w) => w.highlight)
    .map((w) => ({
      kind: "spirit" as const,
      id: String(w.id),
      gridId: `spirit-${w.id}`,
      title: w.title,
      titleZh: w.titleZh ?? null,
      detailPath: `/21spirit/${w.id}`,
    })),
];

/** Shop-grid ids of every highlighted entry, for grid filtering/counting. */
export const highlightedGridIds: ReadonlySet<string> = new Set(
  highlightedEntries.map((e) => e.gridId)
);

export const isHighlightedGridItem = (gridId: string): boolean =>
  highlightedGridIds.has(gridId);

/** Composition of the full highlighted set, across all three sources. */
export const highlightedCounts = {
  product: highlightedEntries.filter((e) => e.kind === "product").length,
  watercolor: highlightedEntries.filter((e) => e.kind === "watercolor").length,
  photography: highlightedEntries.filter((e) => e.kind === "photography").length,
  spirit: highlightedEntries.filter((e) => e.kind === "spirit").length,
  total: highlightedEntries.length,
};
