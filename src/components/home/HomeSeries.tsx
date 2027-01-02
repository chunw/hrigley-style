import { pickLang } from "@/lib/bilingual";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import HomeSection from "./HomeSection";
import { seriesTiles } from "@/lib/homeFeatured";

/**
 * The series, as image tiles. This is the homepage's answer to "shop a
 * series": one tile per body of work, the three watercolour series
 * included. No link beside the section head (her call
 * 2027-01-02): the shop catalog lives in the footer as
 * "View catalog".
 */
const HomeSeries = () => {
  const { t, lang } = useLanguage();

  return (
    <HomeSection
      id="series"
      bordered
      eyebrow={t.home.seriesEyebrow}
      title={t.home.seriesTitle}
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
                <span className="home-tile-title">
                  {tile.titleEn ? (pickLang(lang, tile.titleZh, tile.titleEn)) : t[tile.catalog].subtitle}
                </span>
                {tile.count !== undefined && (
                  <span className="home-tile-count">
                    {tile.count} {t.watercolorCatalog.works}
                  </span>
                )}
                <span className="home-tile-action">
                  {t.home.seriesAction}
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </span>
            </div>
          </Link>
        ))}

      </div>
    </HomeSection>
  );
};

export default HomeSeries;
