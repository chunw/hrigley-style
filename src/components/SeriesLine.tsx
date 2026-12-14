import { pickLang } from "@/lib/bilingual";
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";

/**
 * "Part of the X collection" line for detail pages: states which
 * series a work belongs to and links back to that series' catalog
 * (her call, 2026-12-04: a product says which series it belongs to).
 * The wording is the shop's existing one (translations
 * productDetails.partOfCollectionPrefix/Suffix, first used for the
 * Slightly Useful Object line on product pages), shared here so every
 * detail page states series membership the same way.
 */
export const SeriesLine = ({
  nameEn,
  nameZh,
  path,
  className,
}: {
  nameEn: string;
  nameZh: string;
  path: string;
  className?: string;
}) => {
  const { lang, t } = useLanguage();
  const zh = lang === "zh";
  return (
    <p className={className}>
      {t.productDetails.partOfCollectionPrefix}{" "}
      <Link to={path} className="text-foreground font-semibold">
        {pickLang(lang, nameZh, nameEn)}
      </Link>{" "}
      {t.productDetails.partOfCollectionSuffix}
    </p>
  );
};

/* Product collections that have a catalog page of their own, with the
   collection's Chinese name (products.ts records carry English only). */
export const COLLECTION_CATALOGS: Record<
  string,
  { path: string; nameZh: string; nameEn?: string }
> = {
  "Slightly Useful Object": { path: "/slightlyusefulobject", nameZh: "微用之物" },
  Remains: { path: "/remains-catalog", nameZh: "遗迹" },
  "Still Things": { path: "/watercolor-catalog/still-things", nameZh: "静物" },
  // The collections key is the short "21 Spirit"; the line states the
  // series' full name (her wording, 2026-12-09).
  "21 Spirit": {
    path: "/21spirit-catalog",
    nameZh: "21世纪精神",
    nameEn: "In the Spirit of the 21st Century",
  },
};
