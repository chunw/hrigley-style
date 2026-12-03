import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Header from "@/components/Header";
import ProductGrid from "@/components/ProductGrid";
import Footer from "@/components/Footer";
import { SITE_URL, SHOP_URL, INSTAGRAM_URL } from "@/lib/constants";
import { useLanguage } from "@/contexts/LanguageContext";
import { usePageMeta } from "@/hooks/usePageMeta";

const Index = () => {
  const { lang, t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");
  const [matchedCount, setMatchedCount] = useState(0);
  const location = useLocation();

  usePageMeta({
    title: "Jewelry, Objects & Original Art",
    description: "Handmade jewelry, Slightly Useful Objects, original paintings and prints by New York artist Chun Wang. Shop clay necklaces, charms, earrings and planters.",
    path: "/",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "OnlineStore",
      name: "Chun Wang Studio Shop",
      url: SHOP_URL,
      description: "Handmade jewelry, Slightly Useful Objects, original paintings, fine art prints and photography by New York artist Chun Wang.",
      founder: { "@type": "Person", name: "Chun Wang", url: SITE_URL },
      sameAs: [INSTAGRAM_URL, SITE_URL],
    },
  });

  // The initial page load's native scroll-to-hash happens before the SPA finishes
  // rendering #products, so deep links like /#products need a manual scroll on mount.
  useEffect(() => {
    if (location.hash !== "#products") return;
    document.getElementById("products")?.scrollIntoView();
  }, [location.hash]);

  return (
    <div className="relative min-h-screen bg-background">
      
      <Header />

      {/* Highlight: the Works Timeline lives on the artist site; the shop
          homepage links out to it. */}
      <section className="border-b border-border">
        <a
          href={`${SITE_URL}timeline.html`}
          target="_blank"
          rel="noreferrer"
          className="group block bg-black text-white"
        >
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-8 md:px-10 md:py-10">
            <div>
              <p className="small-title text-3xl md:text-4xl">
                {lang === "zh" ? "作品时间线" : "Works Timeline"}
              </p>
              <p className="mt-2 text-sm text-white/70">
                {lang === "zh"
                  ? "2017–2026 年的作品与展览，在 chunwang.art 上看完整时间线。"
                  : "Works and exhibitions, 2017–2026. See the full timeline at chunwang.art."}
              </p>
            </div>
            <span aria-hidden="true" className="text-3xl transition-transform duration-300 group-hover:translate-x-1.5">
              →
            </span>
          </div>
        </a>
      </section>

      <section id="products">
        <ProductGrid
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onMatchCountChange={setMatchedCount}
          matchedCount={matchedCount}
          hideOrderButton
          hideShippingLabel
        />
      </section>

      <Footer />
    </div>
  );
};

export default Index;