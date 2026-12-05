import { useLanguage } from "@/contexts/LanguageContext";

// Estimated arrival by destination region, shown in the cart under the
// estimated-delivery date range. The windows are USPS transit times (carrier settled
// 2026-12-04: USPS, labels via Pirate Ship; the four merged tiers are
// hers); international windows do not include customs clearance time.
const ROWS: { en: string; zh: string; daysEn: string; daysZh: string }[] = [
  { en: "United States", zh: "美国境内", daysEn: "7–10 business days", daysZh: "7–10 个工作日" },
  { en: "Canada & Mexico", zh: "加拿大与墨西哥", daysEn: "7–20 business days", daysZh: "7–20 个工作日" },
  { en: "United Kingdom & Europe", zh: "英国与欧洲", daysEn: "10–20 business days", daysZh: "10–20 个工作日" },
  { en: "Asia, Australia, New Zealand & everywhere else", zh: "亚洲、澳大利亚、新西兰及其他地区", daysEn: "14–30 business days", daysZh: "14–30 个工作日" },
];

export default function DeliveryEstimateTable() {
  const { lang } = useLanguage();
  const zh = lang === "zh";
  return (
    <div className="border-t border-border pt-3">
      <p className="uppercase tracking-[0.15em] text-muted-foreground font-helvetica text-sm mb-2">
        {zh ? "各地区预计送达" : "Estimated arrival by region"}
      </p>
      <div className="space-y-1.5">
        {ROWS.map((row) => (
          <div key={row.en} className="flex justify-between items-baseline gap-4 font-helvetica text-sm">
            <span className="text-muted-foreground">{zh ? row.zh : row.en}</span>
            <span className="tracking-wide text-right">{zh ? row.daysZh : row.daysEn}</span>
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
