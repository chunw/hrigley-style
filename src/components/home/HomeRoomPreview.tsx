import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import roomTeaser from "@/assets/homepage/room-preview-teaser-20261204-wm-20261219.jpg";

/**
 * Room Preview teaser band: one screenshot of the room itself (prints
 * hanging over the chair and the coffee cart) beside a short invitation.
 * The feature is not embedded here; the screenshot and the button both
 * lead to /room-preview. Sits between the series and the artist band.
 */
const HomeRoomPreview = () => {
  const { t } = useLanguage();

  return (
    <section className="home-section reveal-up border-t border-border">
      <div className="home-container home-room">
        <Link to="/room-preview" className="home-room-media" aria-label={t.home.roomCta}>
          <img src={roomTeaser} alt="" aria-hidden="true" loading="lazy" />
        </Link>

        <div className="home-room-copy">
          <p className="home-eyebrow">{t.home.roomEyebrow}</p>
          <h2 className="home-section-title">{t.home.roomTitle}</h2>
          <p className="home-section-intro">{t.home.roomBlurb}</p>

          <div className="home-hero-actions">
            <Link to="/room-preview" className="home-btn home-btn-ghost">
              {t.home.roomCta}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomeRoomPreview;
