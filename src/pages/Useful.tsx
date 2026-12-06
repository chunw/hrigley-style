import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import ProductGrid from "@/components/ProductGrid";
import LeakyBoundariesBackground from "@/components/LeakyBoundariesBackground";
import Footer from "@/components/Footer";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";
import usefulBg from "@/assets/hands_clay_objects_clean_skin.jpg";

const Useful = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [matchedCount, setMatchedCount] = useState(0);
  const location = useLocation();
  const { lang } = useLanguage();
  const { theme, toggleTheme } = useTheme();

  // This page always lands in dark mode, regardless of the site-wide theme preference
  // (still overridable via the header's toggle while on the page).
  useEffect(() => {
    if (theme === "light") {
      toggleTheme();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  usePageMeta({
    title: "Handmade & One of a Kind",
    description: "All the good stuff created and sold by Chun Wang: original paintings, photography prints, ceramics, and handmade objects.",
    path: "/slightlyusefulobject",
  });

  // The initial page load's native scroll-to-hash happens before the SPA finishes
  // rendering #products, so deep links like /slightlyusefulobject#products need a manual scroll on mount.
  // Otherwise (e.g. client-side nav from the homepage collection link), land at the hero
  // rather than keeping whatever scroll position the previous page was at.
  useEffect(() => {
    if (location.hash === "#products") {
      document.getElementById("products")?.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }
  }, [location.hash]);

  return (
    <div className="useful-page relative min-h-screen bg-background">

      <Header />

      <HeroSection
        titleOverride={
          <>
            {lang === "zh" ? (
              <>微用之<span className="text-primary">物</span></>
            ) : (
              <>Slightly Useful <span className="text-primary">Objects</span></>
            )}
          </>
        }
        bordered
        titleBlack
        bgImageSrc={usefulBg}
        hideAboutLink
        hideDescription
        forceDarkHero
      />

      <section id="products">
        <ProductGrid
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onMatchCountChange={setMatchedCount}
          matchedCount={matchedCount}
          hideOrderButton
          hideShippingLabel
          lockedCategory="Slightly Useful Object"
        />
      </section>

      <LeakyBoundariesBackground />


      {/* <section className="border-t border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <Link
            to="/watercolor-catalog"
            className="group flex items-center justify-between hover:text-primary transition-colors"
          >
            <div>
              <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">
                Original Works
              </p>
              <h2 className="shop-title text-4xl md:text-5xl leading-none">Visions in Watercolor</h2>
            </div>
            <span className="handwritten text-sm text-muted-foreground group-hover:text-primary transition-colors">
              view all →
            </span>
          </Link>
        </div>
      </section> */}

      <Footer />
    </div>
  );
};

export default Useful;
