import { pickLang } from "@/lib/bilingual";
import { ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";

interface HeroSectionProps {
  titleOverride?: ReactNode;
  bordered?: boolean;
  logoSrc?: string;
  aboutLinkBlack?: boolean;
  titleBlack?: boolean;
  yellowBackground?: boolean;
  hideBgImage?: boolean;
  bgImageSrc?: string;
  hideTitle?: boolean;
  hideAboutLink?: boolean;
  hideDescription?: boolean;
  forceDarkHero?: boolean;
  /** Show the bottom-left "Handmade & one of a kind" message card, independent of logoSrc. */
  showMessageCard?: boolean;
}

const DEFAULT_BG_IMAGE =
  "https://cdn.myportfolio.com/28e70582c8bd2069899fb42e60980ce2/af3f4d90-9ec9-4349-93f9-b47c33833106_rwc_0x98x1200x938x1200.gif?h=4a7cdfb5fee81de134dd238b6c03c921";

const HeroSection = ({
  titleOverride,
  bordered = false,
  logoSrc,
  aboutLinkBlack = false,
  titleBlack = false,
  yellowBackground = false,
  hideBgImage = false,
  bgImageSrc = DEFAULT_BG_IMAGE,
  hideTitle = false,
  hideAboutLink = false,
  hideDescription = false,
  forceDarkHero = false,
  showMessageCard = false,
}: HeroSectionProps = {}) => {
  const { t, lang } = useLanguage();
  // "#products" only exists on the homepage. From any other page (e.g. About,
  // which renders this hero at its bottom), the View Collection button must
  // deep-link to "/#products", the homepage scrolls to the grid on arrival.
  const { pathname } = useLocation();
  const shopCtaHref = pathname === "/" ? "#products" : "/#products";
  const heroThemeClass = logoSrc && !forceDarkHero ? "cargo-hero-theme-aware" : "cargo-hero-adaptive";

  return (
    <>
    <section className={`cargo-hero ${heroThemeClass} relative ${bordered ? "cargo-hero-framed" : ""} ${yellowBackground ? "!bg-yellow-400" : ""}`}>
      {!hideBgImage && (
        <div className="cargo-hero-bg" aria-hidden="true">
          <img
            src={bgImageSrc}
            alt=""
            className="cargo-hero-bg-img"
          />
          <div className="cargo-hero-overlay" />
        </div>
      )}
      <div className="cargo-hero-inner">
        {!hideTitle && (
          <h1 className={`hidden sm:block shop-title cargo-hero-title ${pickLang(lang, "", "gloria-title")} ${titleBlack ? "!text-black" : ""}`}>
            {titleOverride ? (
              <span className="hero-title-brand block">{titleOverride}</span>
            ) : (
              <>
                <span className="hero-title-brand gloria-title hero-title-name block">{t.shopTitle.line1}</span>
                <span className="hero-title-brand hero-title-sub block">{t.shopTitle.line2}</span>
                <span className={`block hero-title-shop ${titleBlack ? "" : "text-primary"}`}>{t.shopTitle.line3}</span>
              </>
            )}
          </h1>
        )}

        {!hideDescription && (
          <p className="hidden sm:block font-helvetica cargo-hero-description">
            {t.hero.description}
          </p>
        )}

        {!hideAboutLink && (
          <nav className="cargo-hero-links" aria-label="hero links">
            <a href="/about" className={`cargo-link ${aboutLinkBlack ? "!text-black !border-black" : ""}`}>{t.index.ctaAbout}</a>
          </nav>
        )}

      </div>

      {(logoSrc || showMessageCard) && (
        <div className="hero-message-card-bottom-wrap">
          <div className="hero-message-card hero-message-card-tight">
            <div className="hero-dialog-textbox">
              <p className="hero-dialog-sub font-helvetica">
                {t.hero.smallStudioPrefix}
                <a href="https://www.chunwang.art/about.html" target="_blank" rel="noreferrer">
                  <span className="text-primary">{t.hero.smallStudioLinkText}</span>
                </a>
                {t.hero.smallStudioSuffix}
              </p>
              <a className="hero-dialog-btn" href={shopCtaHref}>{t.hero.shopCta}</a>
            </div>
          </div>
        </div>
      )}
    </section>
    </>
  );
};

export default HeroSection;
