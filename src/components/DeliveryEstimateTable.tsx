import { pickLang } from "@/lib/bilingual";
import { useLanguage } from "@/contexts/LanguageContext";

// Estimated arrival by destination region, shown in the cart under the
// estimated-delivery date range. USPS transit times (carrier settled
// 2026-12-04: USPS, labels via Pirate Ship). Her final call, 2026-12-04:
// two tiers only, superseding the earlier four-tier table. International
// windows do not include customs clearance time.
export const DELIVERY_TIERS: { en: string; zh: string; daysEn: string; daysZh: string }[] = [
  { en: "United States", zh: "美国境内", daysEn: "5–7 business days", daysZh: "5–7 个工作日" },
  { en: "Outside the United States", zh: "美国以外", daysEn: "7–14 business days", daysZh: "7–14 个工作日" },
];

export default function DeliveryEstimateTable() {
  const { lang } = useLanguage();
  const zh = lang === "zh";
  return (
    <div className="border-t border-border pt-3">
      <p className="uppercase tracking-[0.15em] text-muted-foreground font-helvetica text-sm mb-2">
        {pickLang(lang, "各地区预计送达", "Estimated arrival by region")}
      </p>
      <div className="space-y-1.5">
        {DELIVERY_TIERS.map((row) => (
          <div key={row.en} className="flex justify-between items-baseline gap-4 font-helvetica text-sm">
            <span className="text-muted-foreground">{pickLang(lang, row.zh, row.en)}</span>
            <span className="tracking-wide text-right">{pickLang(lang, row.daysZh, row.daysEn)}</span>
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted-foreground font-helvetica">
        {zh
          ? "国际送达时间不含海关清关。"
          : "International estimates do not include customs clearance."}
      </p>
    </div>
  );
}
