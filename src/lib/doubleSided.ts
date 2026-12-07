import { products } from "@/lib/products";

/**
 * The site-wide double-sided print set, read from one place.
 *
 * A double-sided print is a single 4 x 6 card carrying two works, one on
 * each side. Each listing flags itself with a `doubleSided` field in
 * products.ts; this module is the one reading layer over that flag, so
 * anything that needs the set reads from here instead of re-deriving it
 * per surface. (The shop grid's Double-Sided Prints filter that used to
 * read it was removed at her call, 2026-12-07; the set reader stays for
 * any future surface.) The cover image rule (her call, 2026-12-06): a double-sided
 * listing's cover collages both sides, left/right or top/bottom
 * following the print's own orientation.
 */
export const doubleSidedGridIds: ReadonlySet<string> = new Set(
  products
    .filter((p) => !!(p as { doubleSided?: boolean }).doubleSided)
    .map((p) => p.id)
);

export const isDoubleSidedGridItem = (gridId: string): boolean =>
  doubleSidedGridIds.has(gridId);
