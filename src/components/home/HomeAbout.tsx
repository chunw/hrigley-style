import { Link } from "react-router-dom";
import { ArrowRight, Instagram } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { INSTAGRAM_URL, SITE_URL } from "@/lib/constants";
import ArtistPortrait from "@/components/ArtistPortrait";

/**
 * Meet the artist: who makes this, and the way through to the full
 * About page. Lives in the middle column of the homepage hero (her
 * call, 2026-12-04) instead of its old band below the series: the
 * same portrait, words and links, stacked to fit the narrow column.
 * Rendered by HomeHero between the hero copy and the stage.
 */
const HomeAbout = () => {
  const { t } = useLanguage();

  return (
    <div className="home-hero-artist">
      <ArtistPortrait />

      <div className="home-hero-artist-copy">
        <p className="home-eyebrow">{t.home.aboutEyebrow}</p>
        <h2 className="home-section-title">{t.home.aboutTitle}</h2>
        <p className="home-section-intro">
          {t.home.aboutBlurb.split(/(Chun Wang|王淳)/g).map((part, i) =>
            part === "Chun Wang" || part === "王淳" ? (
              <a
                key={i}
                href={SITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "#f47bbc" }}
              >
                {part}
              </a>
            ) : (
              part
            )
          )}
        </p>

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
  );
};

export default HomeAbout;
