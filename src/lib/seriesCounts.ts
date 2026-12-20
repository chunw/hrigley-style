import { watercolors, seriesList } from "@/lib/watercolors";
import { products } from "@/lib/products";
import { spiritWorks } from "@/lib/21spirit";
import { photographyWorks } from "@/lib/photography";
import { remainsWorks } from "@/lib/remains";

// Shop products that belong to a watercolor series sit on its catalog
// page too, as ordinary cards in the same grid (the road packet; the
// Still Things magnetic bookmark, her call 2026-12-06, and the Boxes
// for Meaningless Work postcard, her call 2026-12-20; the Residuals
// #25 original listing and the Breakfast Residuals No. 1 print
// listing). One shared list, so the catalog grid, the filter sidebar
// count and the homepage tile count can never drift apart.
export const SERIES_EXTRA_PRODUCTS: Record<string, string[]> = {
  "notes-from-the-road": ["notes-from-the-road-postcard-packet"],
  "still-things": ["studio-magnetic-bookmark", "boxes-for-meaningless-work-postcard"],
  // Her call, 2026-12-07: the #25 original's product listing belongs on
  // the Residuals catalog too (the work's own page stays hidden).
  "residuals": ["residuals-25-original", "breakfast-residuals-no-1-print"],
};

// The one count every surface shows for a series (her call,
// 2026-12-14: everything consistent): the number its catalog page
// header prints, which is the works that page actually lists. Hidden
// works never count, because the catalog does not show them; extra
// product cards sitting in the catalog grid do count, because the
// catalog header counts them.
export const watercolorCatalogCount = (slug: string): number => {
  const series = seriesList.find((s) => s.slug === slug);
  if (!series) return 0;
  const works = watercolors.filter((w) => w.series === series.id && !w.hidden).length;
  const extras = (SERIES_EXTRA_PRODUCTS[slug] ?? []).filter((pid) =>
    products.some((p) => p.id === pid)
  ).length;
  return works + extras;
};

export const SERIES_CATALOG_COUNTS: Record<string, number> = {
  "Remains": remainsWorks.length,
  "Notes from the Road": watercolorCatalogCount("notes-from-the-road"),
  "Residuals": watercolorCatalogCount("residuals"),
  "Still Things": watercolorCatalogCount("still-things"),
  // Visible spirit works plus the Black Mirrors oil set, which sits
  // in that catalog beside the Black Mirror work. The three hidden
  // spirit works are not listed there, so they do not count.
  "In the Spirit of the 21st Century":
    spiritWorks.filter((w) => !w.hidden).length +
    (products.some((p) => p.id === "black-mirrors") ? 1 : 0),
  "Inner Wilderness": photographyWorks.filter((w) => !w.hidden).length,
};
