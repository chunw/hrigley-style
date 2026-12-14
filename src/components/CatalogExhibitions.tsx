import { pickLang } from "@/lib/bilingual";
import { useLanguage } from "@/contexts/LanguageContext";

export interface CatalogCreditLine {
  en: string;
  zh: string;
  href?: string;
}

/**
 * A catalog page's credit blocks: Awards & Recognition first, then
 * Exhibitions, each line in the page's current language. Data lives
 * with each catalog's own meta (catalogMeta.awards / .exhibitions, or
 * the watercolor series entry), sourced from her CV and exhibitions
 * records. Award lines carry their links from the CV; exhibition
 * lines follow the shop's credit format: exhibition name, venue,
 * year. A block with no lines renders nothing.
 */
const CreditBlock = ({
  title,
  titleZh,
  lines,
  lang,
}: {
  title: string;
  titleZh: string;
  lines?: CatalogCreditLine[];
  lang: string;
}) => {
  if (!lines || lines.length === 0) return null;
  return (
    <section className="mt-16 pt-2 max-w-3xl">
      <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        {pickLang(lang, titleZh, title)}
      </h2>
      <ul className="mt-6 space-y-2">
        {lines.map((line, i) => {
          const text = pickLang(lang, line.zh, line.en);
          return (
            <li key={i} className="font-helvetica text-base leading-relaxed text-muted-foreground">
              {line.href ? (
                <a href={line.href} target="_blank" rel="noreferrer" className="hover:text-foreground">
                  {text}
                </a>
              ) : (
                text
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
};

const CatalogExhibitions = ({
  lines,
  awards,
}: {
  lines?: CatalogCreditLine[];
  awards?: CatalogCreditLine[];
}) => {
  const { lang } = useLanguage();
  return (
    <>
      <CreditBlock title="Awards & Recognition" titleZh="奖项与荣誉" lines={awards} lang={lang} />
      <CreditBlock title="Exhibitions" titleZh="展览" lines={lines} lang={lang} />
    </>
  );
};

export default CatalogExhibitions;
