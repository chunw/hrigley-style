import { useLanguage } from "@/contexts/LanguageContext";

/**
 * A catalog page's Exhibitions block: the series' exhibition credit
 * lines, one per line, in the page's current language. Data lives with
 * each catalog's own meta (catalogMeta.exhibitions, or the watercolor
 * series entry), sourced from her CV and exhibitions records. Lines
 * follow the shop's credit format: exhibition name, venue, year.
 */
const CatalogExhibitions = ({ lines }: { lines?: { en: string; zh: string }[] }) => {
  const { lang } = useLanguage();
  if (!lines || lines.length === 0) return null;
  return (
    <section className="mt-16 border-t border-border pt-10 max-w-3xl">
      <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        {lang === "zh" ? "展览" : "Exhibitions"}
      </h2>
      <ul className="mt-6 space-y-2">
        {lines.map((line, i) => (
          <li key={i} className="font-helvetica text-base leading-relaxed text-muted-foreground">
            {lang === "zh" ? line.zh : line.en}
          </li>
        ))}
      </ul>
    </section>
  );
};

export default CatalogExhibitions;
