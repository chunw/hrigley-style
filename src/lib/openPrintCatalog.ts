import { buildCombinedPrintHTML, buildVendorCatalogHTML, type PrintTheme } from "@/lib/printCatalog";
import type { Lang } from "@/lib/translations";

/**
 * Open one of the print catalogs (the PDF version) in a new tab.
 * There is no static PDF in the repo: the catalog HTML is generated
 * from current data as a blob page, which the browser prints to PDF.
 * Shared by the /catalogs print buttons and the footer
 * "View catalog" link so both open the exact same document.
 */
export function openPrintCatalog(mode: "combined" | "vendor", lang: Lang, theme: PrintTheme = "light") {
  const html = mode === "vendor"
    ? buildVendorCatalogHTML(window.location.origin, lang, theme)
    : buildCombinedPrintHTML(window.location.origin, lang, theme);
  const blob = new Blob([html], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  window.open(url, "_blank");
}
