import { pickLang } from "@/lib/bilingual";
import { useLanguage } from "@/contexts/LanguageContext";
import { DELIVERY_CUSTOMS_NOTE } from "@/lib/deliveryTiers";
import { estimatedDeliveryRanges, formatDeliveryRange } from "@/lib/deliveryEstimate";

// Estimated arrival by destination region, shown in the cart. Tier
// labels and day counts come from src/lib/deliveryTiers.ts, shared
// with the About page. With showDates, each tier also shows the
// estimated date range for an order placed today, computed from the
// same tier day counts.
export default function DeliveryEstimateTable({ showDates = false }: { showDates?: boolean }) {
  const { lang } = useLanguage();
  const ranges = estimatedDeliveryRanges();
  return (
    <div className="border-t border-border pt-3">
      <p className="uppercase tracking-[0.15em] text-muted-foreground font-helvetica text-sm mb-2">
        {pickLang(lang, "各地区预计送达", "Estimated arrival by region")}
      </p>
      <div className="space-y-1.5">
        {ranges.map(({ tier: row, start, end }) => (
          <div key={row.id} className="flex justify-between items-baseline gap-4 font-helvetica text-sm">
            <span className="text-muted-foreground">{pickLang(lang, row.zh, row.en)}</span>
            <span className="tracking-wide text-right">
              {pickLang(lang, row.daysZh, row.daysEn)}
              {showDates && (
                <span className="block text-xs text-muted-foreground">
                  {formatDeliveryRange({ start, end }, lang)}
                </span>
              )}
            </span>
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted-foreground font-helvetica">
        {pickLang(lang, DELIVERY_CUSTOMS_NOTE.zh, DELIVERY_CUSTOMS_NOTE.en)}
      </p>
    </div>
  );
}
