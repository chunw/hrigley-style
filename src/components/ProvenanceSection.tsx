import { pickLang } from "@/lib/bilingual";
import { withInches } from "@/lib/dimensions";
import { useLanguage } from "@/contexts/LanguageContext";

/**
 * 参展信息 / Exhibition Information section for detail pages:
 * exhibition sentence, quoted excerpt in italic, attribution only
 * at the end (format her call, 2026-12-16, first set on After Hours
 * Altar, then Breakfast Residuals No. 1 in the same format; heading
 * renamed from 源起 / Provenance on both pages, her call,
 * 2026-12-17). A record whose block is not exhibition info keeps
 * the old heading by passing headingZh / headingEn (the Remains
 * packet's Anahuacalli clay-figure text stays 源起 / Provenance,
 * her call, 2026-12-17). The HTML lives in the
 * work's own record (products.ts context_html, watercolors.ts
 * contextHtml); this component only renders it, shared so every
 * detail page shows the block the same way.
 */
export const ProvenanceSection = ({
  htmlEn,
  htmlZh,
  headingEn = "Exhibition Information",
  headingZh = "参展信息",
}: {
  htmlEn?: string;
  htmlZh?: string;
  headingEn?: string;
  headingZh?: string;
}) => {
  const { lang } = useLanguage();
  const html = pickLang(lang, htmlZh, htmlEn);
  if (!html) return null;
  return (
    <section className="mt-20 border-t border-border pt-10">
      <div className="max-w-3xl space-y-2">
        <h3 className="font-helvetica text-[11px] uppercase tracking-[0.15em] text-muted-foreground">{pickLang(lang, headingZh, headingEn)}</h3>
        <div
          className="text-base leading-relaxed text-muted-foreground font-helvetica whitespace-pre-wrap product-details-html exhibition-info-html"
          dangerouslySetInnerHTML={{ __html: withInches(html, pickLang(lang, "zh", "en")) }}
        />
      </div>
    </section>
  );
};
