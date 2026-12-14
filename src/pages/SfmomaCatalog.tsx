import { pickLang } from "@/lib/bilingual";
import { useMemo } from "react";
import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { useLanguage } from "@/contexts/LanguageContext";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useProducts, getArtboxPrintCount } from "@/hooks/useProducts";
import { motifs } from "@/lib/motifIndex";
import { isHighlightedGridItem } from "@/lib/highlighted";

// Featured by San Francisco Museum of Modern Art (SFMOMA) gets its own
// full catalog page (her call, 2026-12-08), not just the /index motif
// entry and the homepage filter. The works shown are the motif entry's
// own item list, so the page, the index entry and the homepage link all
// read one list and cannot drift apart. The /index entry and the
// homepage filter now link here instead of listing/filtering in place.
const SfmomaCatalog = () => {
  const { lang } = useLanguage();
  const zh = lang === "zh";
  const { data } = useProducts(true);

  const motif = motifs.find((m) => m.id === "featured-by-sfmoma");
  const name = pickLang(lang, motif?.nameZh, motif?.nameEn);

  const items = useMemo(() => {
    const byId = new Map((data ?? []).map((p) => [p.id, p]));
    return (motif?.items ?? [])
      .map((id) => byId.get(id))
      .filter(
        (p): p is NonNullable<typeof p> =>
          !!p && p.showInStorefront !== false && p.notForSale !== true,
      );
  }, [data, motif]);

  usePageMeta({
    title: "Featured by San Francisco Museum of Modern Art (SFMOMA) - Chun Wang Studio Shop",
    description:
      "Works by Chun Wang featured by the San Francisco Museum of Modern Art (SFMOMA).",
    path: "/featured-by-sfmoma",
  });

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 md:px-10 py-10 md:py-14">
        <div className="relative z-10 mb-6">
          <Link
            to="/index"
            className="font-helvetica text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            ← {pickLang(lang, "回到索引", "Back to Index")}
          </Link>
        </div>

        <header>
          <h1 className="shop-title text-3xl leading-tight md:text-4xl">{name}</h1>
          <p className="text-xs text-muted-foreground/60 mt-2">
            {pickLang(lang, `共 ${items.length} 件`, `${items.length} works`)}
          </p>
        </header>

        <section className="mt-12">
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14">
            {items.map((item) => (
              <ProductCard
                key={item.id}
                {...item}
                highlighted={isHighlightedGridItem(item.id)}
                artboxPrintCount={getArtboxPrintCount(item.id)}
                hideOrderButton
              />
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default SfmomaCatalog;
