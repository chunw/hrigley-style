import { pickLang } from "@/lib/bilingual";
import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import MarketsSection from "@/components/MarketsSection";
import AboutGallery from "@/components/AboutGallery";
import ArtistPortrait from "@/components/ArtistPortrait";
import AboutWorksTimeline from "@/components/AboutWorksTimeline";
import ShippingTaxList from "@/components/ShippingTaxList";
import EmailDialog from "@/components/EmailDialog";
import { sharedLedProject } from "@/lib/sharedAbout";

const AboutSection = () => {
  const { t, lang } = useLanguage();
  const [showEmail, setShowEmail] = useState(false);

  return (
    <section className="cargo-hero about-hero relative">
      <div className="cargo-hero-inner">
        {lang !== "zh" && (
          <>
            <h1 className="shop-title about-hero-title gloria-title !text-white">{t.about.title}</h1>
          </>
        )}

        {/* Row 1: the artist bio on its own. Markets & pop-ups sit
            below this row, above Shipping & delivery (her call,
            2026-12-22). */}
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
            {/* Led project line, from the shared About source
                (~/workspace/shared-about), same line as chunwang.art. */}
            <p className="about-bio-text mt-4">
              {(lang === "zh" || lang === "bi") && (
                <span
                  className="block"
                  dangerouslySetInnerHTML={{ __html: sharedLedProject.zhHtml }}
                />
              )}
              {(lang === "en" || lang === "bi") && (
                <span
                  className="block"
                  dangerouslySetInnerHTML={{ __html: sharedLedProject.enHtml }}
                />
              )}
            </p>
          </aside>

          {/* The Works Timeline stands as a side-by-side column with
              the artist bio (her layout call, 2026-12-06; it used to
              sit full-width between the two rows). The link-out banner
              it replaced on this page still serves the homepage. */}
          <div className="min-w-0 flex-1">
            <AboutWorksTimeline />
          </div>
        </div>

        {/* Markets & pop-ups (her call, 2026-12-22): above Shipping &
            delivery, below the bio and Works Timeline row. */}
        <div className="about-markets-bottom">
          <MarketsSection />
        </div>

        {/* Shipping & delivery (her call, 2026-12-22): moved above the
            studio gallery. The tier data is shared with the cart's
            delivery table. */}
        <div className="mx-auto mt-24 max-w-2xl pt-12 text-left">
          <h2
            className="text-3xl font-normal text-foreground sm:text-4xl"
            style={{
              fontFamily:
                "'Instrument Serif', 'Zhuque Fangsong (technical preview)', Georgia, serif",
            }}
          >
            {pickLang(lang, "寄送与送达", "Shipping & delivery")}
          </h2>
          {/* Compact shipping and tax table (her calls, 2026-12-19:
              shorter copy, quieter presentation). Numbers come from
              shippingRates.ts and deliveryTiers.ts, shared with the
              cart. Chinese copy is 拟译待审. */}
          <ShippingTaxList />
          {/* Who to contact with questions (her ask, 2026-12-06): her
              settled contact wording, but the address itself is not
              printed (her correction). The link opens the same email
              dialog popup as the footer (her call, 2026-12-07). */}
          <p className="mt-10 text-xs leading-relaxed text-muted-foreground">
            {pickLang(lang, (
              <>
                关于订单有问题？请
                <button type="button" onClick={() => setShowEmail(true)} className="underline underline-offset-4">
                  发邮件
                </button>
                ，或在 Instagram 私信{" "}
                <a href="https://www.instagram.com/chunwang.art/" target="_blank" rel="noreferrer" className="underline underline-offset-4">
                  @chunwang.art
                </a>
                。预计 2 个工作日内回复。
              </>
            ), (
              <>
                Questions about your order? Please{" "}
                <button type="button" onClick={() => setShowEmail(true)} className="underline underline-offset-4">
                  email
                </button>
                {" "}or direct message on Instagram{" "}
                <a href="https://www.instagram.com/chunwang.art/" target="_blank" rel="noreferrer" className="underline underline-offset-4">
                  @chunwang.art
                </a>{" "}
                (please expect a reply within 2 business days).
              </>
            ))}
          </p>
        </div>

        {/* The studio gallery at full width, below Shipping & delivery
            (her layout call, 2026-12-22; stacked full width since
            2026-12-19). */}
        <div className="mt-16 text-left sm:mt-24">
          <div className="w-full min-w-0">
            <AboutGallery />
          </div>
        </div>

      </div>
      {showEmail && <EmailDialog onClose={() => setShowEmail(false)} />}
    </section>
  );
};

export default AboutSection;
