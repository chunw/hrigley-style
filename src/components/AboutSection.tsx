import { useLanguage } from "@/contexts/LanguageContext";
import MarketsSection from "@/components/MarketsSection";
import AboutGallery from "@/components/AboutGallery";
import WorksTimelineBanner from "@/components/WorksTimelineBanner";

const AboutSection = () => {
  const { t, lang } = useLanguage();

  return (
    <section className="cargo-hero about-hero relative">
      <div className="cargo-hero-inner">
        {lang !== "zh" && (
          <>
            <h1 className="shop-title about-hero-title gloria-title !text-white">{t.about.title}</h1>
          </>
        )}

        {/* Row 1: studio photo + markets, two columns max (her layout call,
            2026-11-24). The delivery GIF that used to sit above this was
            removed the same evening. */}
        <div className="about-columns">
          <div className="flex-[0_1_560px] max-w-[560px]">
            <img
              src="/about/studio-1.jpg"
              alt=""
              className="block w-full h-auto"
            />
          </div>

          <MarketsSection />
        </div>

        {/* Row 2: bio + the studio gallery. The gallery takes the place of
            the sticky note, which she removed from the About page entirely
            (her call, 2026-12-03); the gallery no longer sits at the foot
            of the page. */}
        <div className="about-columns mt-14">
          <aside className="about-bio-column">
            <h2 className="about-bio-heading">{t.about.artistLabel}</h2>
            <p
              className="about-bio-text whitespace-pre-line"
              dangerouslySetInnerHTML={{ __html: t.about.bio }}
            />
          </aside>

          <div className="min-w-0 flex-1">
            <AboutGallery />
          </div>
        </div>

        {/* The Works Timeline banner closes the page below the bio and
            gallery row, as a full-width band before the footer. With the
            sticky note gone it no longer takes its position from the note;
            checked in the new layout, it blocks nothing and reads as the
            page's closing link out to the artist site. */}
        <WorksTimelineBanner
          sectionClassName="mt-14 border-y border-white/25 text-left"
          innerClassName="flex items-center justify-between gap-6 py-8"
        />
      </div>
    </section>
  );
};

export default AboutSection;
