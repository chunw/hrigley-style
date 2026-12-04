import { Link } from "react-router-dom";
import { ArrowRight, Instagram } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { INSTAGRAM_URL } from "@/lib/constants";

/**
 * Artist band: who makes this, and the way through to the full About page.
 * Sits between the series and the shop on the homepage.
 */
const HomeAbout = () => {
  const { t } = useLanguage();

  return (
    <section className="home-section reveal-up border-t border-border">
      <div className="home-container home-about">
        <div className="home-about-media">
          <img src="/about/meet-artist-circle-20261204.webp" alt="" aria-hidden="true" loading="lazy" />
        </div>

        <div className="home-about-copy">
          <p className="home-eyebrow">{t.home.aboutEyebrow}</p>
          <h2 className="home-section-title">{t.home.aboutTitle}</h2>
          <p className="home-section-intro">{t.home.aboutBlurb}</p>

          <div className="home-hero-actions">
            <Link to="/about" className="home-btn home-btn-ghost">
              {t.home.aboutCta}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="home-btn home-btn-ghost"
            >
              <Instagram className="h-4 w-4" aria-hidden="true" />
              {t.index.ctaInstagram}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomeAbout;
