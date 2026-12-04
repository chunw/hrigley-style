import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/**
 * Forward navigation to a new page starts at the top (owner decision,
 * Dec 2026: keeping the previous page's scroll position when following a
 * link was confusing). Deliberate exceptions, each owned by the page
 * itself, are left alone:
 *
 * - Back/forward (POP): the browser restores the position the visitor
 *   left, e.g. returning from a product page to the homepage grid.
 * - Hash arrivals (/#products, /slightlyusefulobject#products): the
 *   homepage and the Slightly Useful Object page scroll to the named
 *   section themselves.
 * - Homepage ?category= arrivals: Index scrolls to the products section
 *   itself (detail pages link their category chips there).
 * - Book deep links (/catalogs/book?page=… / ?section=…): CatalogBook
 *   runs its own guarded landing jump.
 *
 * Query-only changes on the same page (the grid rewriting ?category= as
 * filters change, the book updating ?page= while reading) are not a new
 * page and never move the scroll.
 */
const ScrollToTop = () => {
  const location = useLocation();
  const navigationType = useNavigationType();
  const prevPathname = useRef(location.pathname);

  useEffect(() => {
    const prev = prevPathname.current;
    prevPathname.current = location.pathname;
    if (prev === location.pathname) return;
    if (navigationType === "POP") return;
    if (location.hash) return;
    const params = new URLSearchParams(location.search);
    if (location.pathname === "/" && params.has("category")) return;
    if (
      location.pathname === "/catalogs/book" &&
      (params.has("page") || params.has("section"))
    ) {
      return;
    }
    window.scrollTo(0, 0);
  }, [location, navigationType]);

  return null;
};

export default ScrollToTop;
