import { pickLang } from "@/lib/bilingual";
import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import MarketsSection from "@/components/MarketsSection";
import AboutGallery from "@/components/AboutGallery";
import ArtistPortrait from "@/components/ArtistPortrait";
import AboutWorksTimeline from "@/components/AboutWorksTimeline";
import { DELIVERY_TIERS } from "@/lib/deliveryTiers";
import EmailDialog from "@/components/EmailDialog";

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

          {/* The Works Timeline stands as a side-by-side column with
              the artist bio (her layout call, 2026-12-06; it used to
              sit full-width between the two rows). The link-out banner
              it replaced on this page still serves the homepage. */}
          <div className="min-w-0 flex-1">
            <AboutWorksTimeline />
          </div>
        </div>

        {/* Row 2: the studio gallery at full width (her layout call,
            2026-12-19: stacked, so the gallery takes all the width;
            the Breakfast Residuals No. 1 wall photo that stood above
            it moved into the gallery itself the same evening). */}
        <div className="mt-16 text-left sm:mt-24">
          <div className="w-full min-w-0">
            <AboutGallery />
          </div>
        </div>

        {/* Shipping & delivery (her call, 2026-12-04): the two settled
            USPS tiers, at the end of the page just above Markets. The
            tier data is shared with the cart's delivery table. */}
        <div className="mx-auto mt-16 max-w-3xl text-center sm:mt-24">
          <h2 className="small-title text-2xl text-white sm:text-3xl">
            {pickLang(lang, "寄送与送达", "Shipping & delivery")}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-white/75">
            {lang === "zh"
              ? "订单自纽约市经 USPS 寄出。预计送达："
              : "Orders ship from New York City via USPS. Estimated arrival:"}
          </p>
          <table className="mt-6 w-full border-collapse font-helvetica">
            <tbody>
              {DELIVERY_TIERS.map((row) => (
                <tr key={row.en}>
                  <td className="border border-white/25 px-5 py-4 text-left text-sm text-white/75">
                    {pickLang(lang, row.zh, row.en)}
                  </td>
                  <td className="border border-white/25 px-5 py-4 text-left text-base font-semibold text-white">
                    {pickLang(lang, row.daysZh, row.daysEn)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-4 text-xs leading-relaxed text-white/45">
            {lang === "zh"
              ? "国际送达时间不含海关清关。"
              : "International estimates do not include customs clearance."}
          </p>
          {/* Who to contact with questions (her ask, 2026-12-06): her
              settled contact wording, but the address itself is not
              printed (her correction). The link opens the same email
              dialog popup as the footer (her call, 2026-12-07). */}
          <p className="mt-4 text-sm leading-relaxed text-white/75">
            {pickLang(lang, (
              <>
                有问题，或者打个招呼？
                <button type="button" onClick={() => setShowEmail(true)} className="underline underline-offset-4">
                  发邮件给我
                </button>
                ，或者在 Instagram 上找我{" "}
                <a href="https://www.instagram.com/chunwang.art/" target="_blank" rel="noreferrer" className="underline underline-offset-4">
                  @chunwang.art
                </a>
                。预计 2 个工作日内回复。
              </>
            ), (
              <>
                Questions, or say hi? Please{" "}
                <button type="button" onClick={() => setShowEmail(true)} className="underline underline-offset-4">
                  email me
                </button>
                , or find me on Instagram{" "}
                <a href="https://www.instagram.com/chunwang.art/" target="_blank" rel="noreferrer" className="underline underline-offset-4">
                  @chunwang.art
                </a>{" "}
                (please expect a reply within 2 business days).
              </>
            ))}
          </p>
        </div>

        {/* Markets & pop-ups close the page (her call, 2026-12-04): the
            popup list is the last block on the About page, below the
            studio photo and the gallery. */}
        <div className="about-markets-bottom">
          <MarketsSection />
        </div>
      </div>
      {showEmail && <EmailDialog onClose={() => setShowEmail(false)} />}
    </section>
  );
};

export default AboutSection;
