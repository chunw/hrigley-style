import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search as SearchIcon } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/contexts/LanguageContext";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useProducts, getArtboxPrintCount } from "@/hooks/useProducts";
import { isHighlightedGridItem } from "@/lib/highlighted";
import { searchGridItems } from "@/lib/siteSearch";

/**
 * Site-wide search results page, the destination of the header search
 * entry. Searches the same unified item set the shop grid shows (shop
 * products plus catalog works), scoped to the current language's title
 * and description fields (see lib/siteSearch), and renders the matches
 * with the shop grid's own card and layout. The query lives in ?q= so a
 * search can be copied, shared and landed on directly, like the grid's
 * ?category= deep links. Results are live: typing updates ?q= after a
 * short pause instead of waiting for Enter (Enter still applies the
 * current text at once, harmlessly).
 */
const SEARCH_DEBOUNCE_MS = 250;

const SearchPage = () => {
  const { t, lang } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q") ?? "";
  const [inputValue, setInputValue] = useState(query);
  const { data: items, isLoading } = useProducts(true);
  // The last ?q= value this page set itself. Live updates write the URL
  // on every pause, so the sync below must only treat a ?q= change as
  // external (deep link, back/forward) when it is not one of ours;
  // otherwise it would rewrite the field mid-typing and eat characters.
  const ownQueryRef = useRef(query);

  // Live search: a short pause after the last keystroke applies the
  // typed text to ?q= (replacing history, so back does not step through
  // every keystroke).
  useEffect(() => {
    const next = inputValue.trim();
    if (next === query) return;
    const timer = setTimeout(() => {
      ownQueryRef.current = next;
      setSearchParams(next ? { q: next } : {}, { replace: true });
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [inputValue, query, setSearchParams]);

  // Keep the field in step with the URL when the query changes outside
  // the form (deep link, browser back/forward).
  useEffect(() => {
    if (query !== ownQueryRef.current) {
      ownQueryRef.current = query;
      setInputValue(query);
    }
  }, [query]);

  usePageMeta({
    title: "Search - Chun Wang Studio Shop",
    description: "Search every product in the Chun Wang Studio Shop by title or description.",
    path: "/search",
  });

  const hasQuery = query.trim().length > 0;

  const results = useMemo(() => {
    if (!items || !hasQuery) return [];
    // Same visibility as the shop grid's default mode: storefront items
    // only, not-for-sale works stay on their catalog pages.
    const visible = items.filter(
      (item) =>
        item.showInStorefront !== false &&
        (item as { notForSale?: boolean }).notForSale !== true
    );
    const matchedIds = new Set(
      searchGridItems(visible, query, lang).map((item) => item.id)
    );
    const matched = visible.filter((item) => matchedIds.has(item.id));
    // Highlighted first, the shop grid's default order; the sort is
    // stable, so everything else keeps its grid order.
    return [...matched].sort(
      (a, b) => Number(isHighlightedGridItem(b.id)) - Number(isHighlightedGridItem(a.id))
    );
  }, [items, query, lang, hasQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Enter just applies the current text immediately; the debounce
    // would land on the same value a moment later, so this never
    // double-runs anything.
    const next = inputValue.trim();
    ownQueryRef.current = next;
    setSearchParams(next ? { q: next } : {}, { replace: true });
  };

  return (
    <div className="relative min-h-screen bg-background">
      <Header />
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <h1 className="shop-title text-3xl md:text-4xl leading-none">{t.search.title}</h1>

        <form onSubmit={handleSubmit} className="max-w-xl mt-10 mb-12">
          <div className="relative">
            <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              aria-label={t.search.title}
              placeholder={t.search.placeholder}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              autoFocus
              className="pl-10 rounded-none font-helvetica text-sm bg-transparent border-x-0 border-t-0 border-b border-border transition-colors duration-300 ease-out focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-foreground"
            />
          </div>
          {hasQuery && !isLoading && (
            <p className="mt-2 font-helvetica text-xs text-muted-foreground text-left">
              {results.length} {results.length === 1 ? t.productGrid.matchedProduct : t.productGrid.matchedProducts}
            </p>
          )}
        </form>

        <div className="pb-20 lg:pb-28">
          {isLoading ? (
            <p className="handwritten text-lg text-center">{t.productGrid.loading}</p>
          ) : !hasQuery ? (
            <p className="font-helvetica text-sm text-muted-foreground">{t.search.prompt}</p>
          ) : results.length === 0 ? (
            <div className="border border-destructive/40 bg-destructive/5 px-6 py-10 text-center">
              <p className="font-helvetica text-lg text-destructive">{t.productGrid.noResults}</p>
              <p className="font-helvetica text-sm text-muted-foreground mt-2">
                {t.productGrid.noResultsDetail} "{query.trim()}".
              </p>
              <p className="font-helvetica text-sm text-muted-foreground mt-1">{t.productGrid.noResultsHint}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-x-6 gap-y-14 sm:grid-cols-2 sm:gap-x-10 sm:gap-y-16 lg:grid-cols-2 lg:gap-x-12 lg:gap-y-20 xl:grid-cols-3">
              {results.map((item) => (
                <div key={item.id} className="h-full">
                  <ProductCard
                    {...item}
                    highlighted={isHighlightedGridItem(item.id)}
                    highlightQuery={query.trim()}
                    artboxPrintCount={getArtboxPrintCount(item.id)}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default SearchPage;
