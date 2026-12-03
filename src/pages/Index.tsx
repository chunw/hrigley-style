import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import Header from "@/components/Header";
import ProductGrid from "@/components/ProductGrid";
import Footer from "@/components/Footer";
import { HomeHero } from "@/components/HomeSections";
import HomeAbout from "@/components/home/HomeAbout";
import HomeSeries from "@/components/home/HomeSeries";
import { SITE_URL, SHOP_URL, INSTAGRAM_URL } from "@/lib/constants";
import { useLanguage } from "@/contexts/LanguageContext";
import { usePageMeta } from "@/hooks/usePageMeta";

/**
 * Homepage, in the order a visitor needs it: the work itself, the
 * series, the book, everything for sale, the artist.
 * The shop is still ProductGrid whole — same search, same category and
 * collection filters, same cards, same deep links — it simply no longer
 * has to introduce the studio on its own.
 */
const Index = () => {
  const { lang, t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");
  const [matchedCount, setMatchedCount] = useState(0);
  const location = useLocation();
  const navigationType = useNavigationType();
  // Where this visit arrived, captured once. Filter and language changes
  // rewrite the URL while the visitor is reading; only the arrival may
  // move the page.
  const arrival = useRef({ hash: location.hash, search: location.search });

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

  // The initial page load's native scroll-to-hash happens before the SPA
  // finishes rendering the section, so deep links like /#products need a
  // manual scroll on mount. A ?category= arrival needs one too: detail
  // pages link their category chips to /?category=... with no hash, and
  // those filtered results now sit below the hero, the series and the
  // book, so landing at the top would hide what was asked for.
  useEffect(() => {
    const { hash, search } = arrival.current;
    const target = hash
      ? document.getElementById(hash.slice(1))
      : new URLSearchParams(search).has("category")
        ? document.getElementById("products")
        : null;
    if (target) {
      target.scrollIntoView();
      // Gloria and Zhuque Fangsong arrive over the network and the
      // headings above the target grow a little when they swap in,
      // which left a deep link landing ~40px short. Settle once the
      // fonts are in — unless the visitor has already taken over.
      // (Comparing scrollY cannot tell that apart: the browser's own
      // scroll anchoring moves it when the headings grow.)
      let visitorTookOver = false;
      const takeOver = () => { visitorTookOver = true; };
      const events = ["wheel", "touchstart", "keydown"] as const;
      events.forEach((e) => window.addEventListener(e, takeOver, { passive: true }));
      document.fonts?.ready.then(() => {
        if (!visitorTookOver) target.scrollIntoView();
        events.forEach((e) => window.removeEventListener(e, takeOver));
      });
    }
    // A fresh navigation starts at the hero; back/forward (POP) keeps
    // whatever position the browser restored.
    else if (!hash && navigationType !== "POP") window.scrollTo(0, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="relative min-h-screen bg-background">
      <Header />

      <main>
        <HomeHero />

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

        <HomeSeries />

        <section id="products" className="border-t border-border">
          <div className="home-container home-section-top">
            <div className="home-section-head">
              <div className="min-w-0">
                <p className="home-eyebrow">{t.home.shopEyebrow}</p>
                <h2 className="home-section-title">{t.home.shopTitle}</h2>
                <p className="home-section-intro">{t.home.shopIntro}</p>
              </div>
            </div>
          </div>

          <ProductGrid
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onMatchCountChange={setMatchedCount}
            matchedCount={matchedCount}
            hideOrderButton
            hideShippingLabel
            compactTop
          />
        </section>

        <HomeAbout />
      </main>

      <Footer />
    </div>
  );
};

export default Index;
