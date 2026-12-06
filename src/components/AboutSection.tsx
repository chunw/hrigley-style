import { useLanguage } from "@/contexts/LanguageContext";
import MarketsSection from "@/components/MarketsSection";
import AboutGallery from "@/components/AboutGallery";
import ArtistPortrait from "@/components/ArtistPortrait";
import WorksTimelineBanner from "@/components/WorksTimelineBanner";
import { DELIVERY_TIERS } from "@/components/DeliveryEstimateTable";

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

        {/* Row 1: the artist bio on its own. Markets & pop-ups used to
            share this row; they close the page now (her call,
            2026-12-04, see the bottom of this section). */}
        <div className="about-columns">
          <aside className="about-bio-column">
            {/* Her photo opens the bio column, the same small round
                portrait as the homepage Meet the artist band (her
                call, 2026-12-04). */}
            <ArtistPortrait className="mb-6" />
            <h2 className="about-bio-heading">{t.about.artistLabel}</h2>
            <p
              className="about-bio-text whitespace-pre-line"
              dangerouslySetInnerHTML={{ __html: t.about.bio }}
            />
          </aside>
        </div>

        {/* The Works Timeline banner sits between the two rows. */}
        <WorksTimelineBanner
          sectionClassName="mt-14 border-y border-white/25 text-left"
          innerClassName="flex items-center justify-between gap-6 py-8"
        />

        {/* Row 2: studio photo + the studio gallery, two columns max (her
            layout call, 2026-11-24). The delivery GIF that used to sit
            above this was removed the same evening. */}
        <div className="about-columns mt-14">
          <div className="flex-[0_1_560px] max-w-[560px]">
            <img
              src="/about/studio-1.jpg"
              alt=""
              className="block w-full h-auto"
            />
          </div>

          <div className="min-w-0 flex-1">
            <AboutGallery />
          </div>
        </div>

        {/* Shipping & delivery (her call, 2026-12-04): the two settled
            USPS tiers, at the end of the page just above Markets. The
            tier data is shared with the cart's delivery table. */}
        <div className="mt-14 max-w-3xl">
          <h2 className="small-title text-2xl text-white sm:text-3xl">
            {lang === "zh" ? "寄送与送达" : "Shipping & delivery"}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-white/75">
            {lang === "zh"
              ? "订单自纽约市经 USPS 寄出。预计送达："
              : "Orders ship from New York City via USPS. Estimated arrival:"}
          </p>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {DELIVERY_TIERS.map((row) => {
              const days = lang === "zh" ? row.daysZh : row.daysEn;
              const split = days.match(/^([\d\u2013-]+)\s*(.*)$/);
              const num = split ? split[1] : days;
              const unit = split ? split[2] : "";
              return (
                <div
                  key={row.en}
                  className="rounded-md border border-white/20 bg-white/5 px-6 py-5"
                >
                  <p className="text-xs uppercase tracking-[0.18em] text-white/50">
                    {lang === "zh" ? row.zh : row.en}
                  </p>
                  <p className="mt-3 flex items-baseline gap-2 text-white">
                    <span className="gloria-title text-4xl leading-none sm:text-5xl">
                      {num}
                    </span>
                    <span className="font-helvetica text-sm text-white/75">
                      {unit}
                    </span>
                  </p>
                </div>
              );
            })}
          </div>
          <p className="mt-4 text-xs leading-relaxed text-white/45">
            {lang === "zh"
              ? "国际送达时间不含海关清关。"
              : "International estimates do not include customs clearance."}
          </p>
        </div>

        {/* Markets & pop-ups close the page (her call, 2026-12-04): the
            popup list is the last block on the About page, below the
            studio photo and the gallery. */}
        <div className="about-markets-bottom">
          <MarketsSection />
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
