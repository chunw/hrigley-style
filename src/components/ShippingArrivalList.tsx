import { pickLang } from "@/lib/bilingual";
import { useLanguage } from "@/contexts/LanguageContext";
import { DELIVERY_CUSTOMS_NOTE } from "@/lib/deliveryTiers";
import { estimatedDeliveryRanges, formatDeliveryRange } from "@/lib/deliveryEstimate";
import {
  computeShipping,
  INTERNATIONAL_FREE_SHIPPING_THRESHOLD,
  US_FREE_SHIPPING_THRESHOLD,
  type ShippingDestination,
  type ShippingItem,
} from "@/lib/shippingRates";

/**
 * Shipping options list for the cart page and cart drawer. Each row
 * pairs the charge for this cart with the arrival estimate for the
 * same region. Charges read src/lib/shippingRates.ts and arrival
 * tiers read src/lib/deliveryTiers.ts, so the list cannot drift from
 * checkout or the About page. Chinese copy is 拟译待审.
 */
export default function ShippingArrivalList({
  total,
  items,
  destination,
}: {
  total: number;
  items: ShippingItem[];
  destination: ShippingDestination;
}) {
  const { lang } = useLanguage();
  const ranges = estimatedDeliveryRanges();

  return (
    <div className="mt-3 border-t border-border/70 pt-3">
      <p className="font-helvetica text-[0.7rem] uppercase tracking-[0.14em] text-muted-foreground">
        {pickLang(lang, "运费与预计送达", "Shipping and arrival estimate")}
      </p>
      <ul className="mt-2 space-y-2.5">
        {ranges.map(({ tier, start, end }) => {
          const charge = computeShipping(tier.id, total, items);
          const threshold =
            tier.id === "us"
              ? US_FREE_SHIPPING_THRESHOLD
              : INTERNATIONAL_FREE_SHIPPING_THRESHOLD;
          const selected = destination === tier.id;
          return (
            <li
              key={tier.id}
              className={`font-helvetica text-sm ${selected ? "text-foreground" : "text-muted-foreground"}`}
            >
              <div className="flex items-baseline justify-between gap-4">
                <span>{pickLang(lang, tier.zh, tier.en)}</span>
                <span className="shrink-0 text-right tabular-nums">
                  {charge === 0
                    ? pickLang(lang, "包邮", "Free")
                    : `$${charge.toFixed(2)}`}
                  <span className="block text-xs text-muted-foreground">
                    {pickLang(
                      lang,
                      `满 $${threshold} 包邮`,
                      `Free over $${threshold}`
                    )}
                  </span>
                </span>
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {pickLang(lang, "预计送达", "Arrival estimate")}{" "}
                {pickLang(lang, tier.daysZh, tier.daysEn)}
                {" · "}
                {formatDeliveryRange({ start, end }, lang)}
              </p>
            </li>
          );
        })}
      </ul>
      <p className="mt-2.5 font-helvetica text-xs text-muted-foreground">
        {pickLang(lang, DELIVERY_CUSTOMS_NOTE.zh, DELIVERY_CUSTOMS_NOTE.en)}
      </p>
    </div>
  );
}
