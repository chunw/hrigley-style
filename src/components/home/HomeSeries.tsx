import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import HomeSection from "./HomeSection";
import { seriesTiles } from "@/lib/homeFeatured";

/**
 * The five catalogs, as image tiles. This is the homepage's answer to "shop a
 * series": one tile per body of work, plus a last tile into /catalogs, which
 * holds the per-series watercolour pages and the printable catalogs.
 */
const HomeSeries = () => {
  const { t } = useLanguage();

  return (
    <HomeSection
      id="series"
      bordered
      eyebrow={t.home.seriesEyebrow}
      title={t.home.seriesTitle}
      intro={t.home.seriesIntro}
      action={
        <Link to="/catalogs" className="home-inline-link">
          {t.footer.navCatalogs}
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      }
    >
      <div className="home-tile-grid">
        {seriesTiles.map((tile) => (
          <Link key={tile.to} to={tile.to} className="home-tile group">
            <div className="home-tile-media">
              <img
                src={tile.image}
                alt=""
                aria-hidden="true"
                loading="lazy"
                className={`home-tile-img home-tile-img-base ${tile.focus}`}
              />
              <img
                src={tile.hoverImage}
                alt=""
                aria-hidden="true"
                loading="lazy"
                className={`home-tile-img home-tile-img-hover ${tile.focus}`}
              />
              <span className="home-tile-scrim" aria-hidden="true" />
              <span className="home-tile-body">
                <span className="home-tile-title">{t[tile.catalog].subtitle}</span>
                <span className="home-tile-action">
                  {t.home.seriesAction}
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </span>
            </div>
          </Link>
        ))}

        <Link to="/catalogs" className="home-tile home-tile-plain group">
          <div className="home-tile-media home-tile-media-plain">
            <span className="home-tile-body">
              <span className="home-tile-title">{t.home.seriesAllTitle}</span>
              <span className="home-tile-plain-intro">{t.home.seriesAllIntro}</span>
              <span className="home-tile-action">
                {t.home.seriesAction}
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </span>
          </div>
        </Link>
      </div>
    </HomeSection>
  );
};

export default HomeSeries;
