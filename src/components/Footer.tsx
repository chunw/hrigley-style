import { pickLang } from "@/lib/bilingual";
import { useState } from "react";
import { Instagram, Linkedin } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { INSTAGRAM_URL, STUDIO_NAME } from "@/lib/constants";
import EmailDialog from "@/components/EmailDialog";
import { openPrintCatalog } from "@/lib/openPrintCatalog";

const LINKEDIN_URL = "https://www.linkedin.com/company/107686784/";

// Footer styled after doublestandard.nyc (her call, 2026-11-24): always a
// pure-black block with white type, big italic serif lowercase group
// headings, small uppercase wide-tracked links, social icons top-right, a
// centered copyright line, and a giant wordmark filling the full
// width at the very bottom. Explore carries "View catalog" opening
// the shop print catalog (Print Shop Catalog) in a new tab (her call
// 2027-01-02, moved there from beside Browse by series).
const Footer = () => {
  const { t, lang } = useLanguage();
  const [showEmail, setShowEmail] = useState(false);
  const exploreLinks = [
    { href: "/#products", label: t.footer.navShop },
    { href: "/index", label: pickLang(lang, "索引", "Index") },
    { href: "/about", label: t.footer.navAbout },
    { href: "/cart", label: t.footer.navCart },
    { href: "/room-preview", label: t.footer.navPreviewRoom },
  ];

  const headingClass =
    "small-title lowercase leading-none text-[20px] lg:text-[24px]";
  const linkClass =
    "text-[14px] uppercase leading-[1.4] tracking-[0.14em] underline-offset-[3px] transition-opacity hover:underline lg:text-[14px]";

  return (
    <footer className="site-footer">
      <div className="mx-auto max-w-[1400px] px-5 pb-[42px] pt-[52px] sm:px-10">
        <div className="grid gap-10 lg:grid-cols-[1fr_1fr_1.4fr] lg:gap-8">
          <nav
            aria-label="Footer"
            className="pt-5 lg:pt-0"
          >
            <div className={headingClass}>{t.footer.exploreTitle}</div>
            <ul className="mt-5 flex flex-col gap-3">
              {exploreLinks.map(({ href, label }) => (
                <li key={href}>
                  <a href={href} className={linkClass}>
                    {label}
                  </a>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => openPrintCatalog("vendor", lang)}
                  className={`${linkClass} text-left`}
                >
                  {t.footer.viewCatalog}
                </button>
              </li>
            </ul>
          </nav>

          <div className="pt-5 lg:pt-0">
            <div className={headingClass}>{t.footer.contactTitle}</div>
            <ul className="mt-5 flex flex-col gap-3">
              <li>
                <button type="button" onClick={() => setShowEmail(true)} className={linkClass}>
                  {t.footer.emailLabel}
                </button>
              </li>
            </ul>
          <div className="mt-6 flex items-start gap-4">
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noreferrer"
            aria-label={t.footer.instagramLabel}
            className="transition-opacity hover:opacity-70"
          >
            <Instagram className="h-[26px] w-[26px]" />
          </a>
          <a
            href={LINKEDIN_URL}
            target="_blank"
            rel="noreferrer"
            aria-label={t.footer.linkedinLabel}
            className="transition-opacity hover:opacity-70"
          >
            <Linkedin className="h-[26px] w-[26px]" />
          </a>
        </div>
          </div>

          <div className="pt-5 lg:pt-0">
            <p className="font-body max-w-[380px] text-[20px] italic leading-[1.15] tracking-[-0.03em] lg:text-[24px]">
              {t.footer.locationShipping}
            </p>
            <p className="f-faint mt-4 max-w-[380px] text-[13px] leading-[1.55]">
              {t.footer.deliveryEstimate}
            </p>
          </div>

        </div>
      </div>

      <div className="overflow-hidden px-2.5" aria-hidden="true">
        <div className="whitespace-nowrap pb-[0.07em] text-center font-extrabold leading-[1.05] tracking-[-0.04em] text-[10.5vw]">
          {STUDIO_NAME}
        </div>
      </div>

      <div className="px-5 pt-10 text-center text-[16px] leading-[1.6] lg:text-[17px]">
        {(lang === "zh" || lang === "bi") && (
          <p>
            © 2026 王淳。作品和设计均为原创，受版权保护，未经许可不得以任何形式复制或商用，违者必究。
          </p>
        )}
        {(lang === "en" || lang === "bi") && (
          <p className={lang === "bi" ? "mt-2" : undefined}>
            © 2026 Chun Wang. All works and designs are original and
            protected by copyright. Unauthorized reproduction or commercial use
            in any form is prohibited.
          </p>
        )}
      </div>

      <div className="f-faint px-5 pb-20 pt-8 text-center text-[14px] uppercase tracking-[0.18em] lg:text-[14px]">
        © <span className="normal-case">{STUDIO_NAME}</span> 2026 {t.footer.copyright}
      </div>

      {showEmail && <EmailDialog onClose={() => setShowEmail(false)} />}
    </footer>
  );
};

export default Footer;
