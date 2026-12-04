import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import Header from "@/components/Header";
import ProductGrid from "@/components/ProductGrid";
import Footer from "@/components/Footer";
import HomeHero from "@/components/home/HomeHero";
import HomeAbout from "@/components/home/HomeAbout";
import HomeSeries from "@/components/home/HomeSeries";
import WorksTimelineBanner from "@/components/WorksTimelineBanner";
import { SITE_URL, SHOP_URL, INSTAGRAM_URL } from "@/lib/constants";
import { useLanguage } from "@/contexts/LanguageContext";
import { usePageMeta } from "@/hooks/usePageMeta";

/**
 * Homepage, in the order a visitor needs it: the work itself, the
 * series, the artist, everything for sale.
 * The shop is still ProductGrid whole — same search, same category and
 * collection filters, same cards, same deep links — it simply no longer
 * has to introduce the studio on its own.
 */
const Index = () => {
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");
  const [matchedCount, setMatchedCount] = useState(0);
  const location = useLocation();
  const navigationType = useNavigationType();
  // Where this visit arrived, captured once. Filter and language changes
  // rewrite the URL while the visitor is reading; only the arrival may
  // move the page.
  const arrival = useRef({ hash: location.hash, search: location.search });

  usePageMeta({
    title: "Prints, Originals, Objects, Apparel and Stationery",
    description: "Prints, originals, objects, apparel and stationery. Original paintings, photography and Slightly Useful Objects, handmade in New York by artist Chun Wang.",
    path: "/",
    jsonLd: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "OnlineStore",
          "@id": "https://www.chunwangshop.com/#store",
          name: "Chun Wang Studio Shop",
          url: SHOP_URL,
          description: "Prints, originals, objects, apparel and stationery.",
          founder: { "@id": "https://www.chunwang.art/#artist" },
          sameAs: [INSTAGRAM_URL, SITE_URL],
          address: {
            "@type": "PostalAddress",
            addressLocality: "New York",
            addressRegion: "NY",
            addressCountry: "US",
          },
          currenciesAccepted: "USD",
          paymentAccepted: "PayPal",
        },
        {
          "@type": "WebSite",
          "@id": "https://www.chunwangshop.com/#website",
          url: SHOP_URL,
          name: "Chun Wang Studio Shop",
          publisher: { "@id": "https://www.chunwangshop.com/#store" },
        },
        {
          "@type": "Person",
          "@id": "https://www.chunwang.art/#artist",
          name: "Chun Wang",
          url: SITE_URL,
          jobTitle: "Artist",
          sameAs: [INSTAGRAM_URL],
        },
      ],
    },
  });

  // The initial page load's native scroll-to-hash happens before the SPA
  // finishes rendering the section, so deep links like /#products need a
  // manual scroll on mount. A ?category= arrival needs one too: detail
  // pages link their category chips to /?category=... with no hash, and
  // those filtered results now sit below the hero, the series and the
  // artist band, so landing at the top would hide what was asked for.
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
            homepage links out to it. Shared with the About page. */}
        <WorksTimelineBanner sectionClassName="border-b border-border" />

        <HomeSeries />

        <HomeAbout />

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
            showHighlightFilter
            mobileTwoColumns
          />
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Index;
