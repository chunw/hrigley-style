import { DELIVERY_TIERS, type DeliveryTier } from "@/lib/deliveryTiers";

/**
 * Estimated delivery date ranges shown in the cart, one per delivery
 * tier. The day counts come from DELIVERY_TIERS in
 * src/lib/deliveryTiers.ts, the same source the About page and the
 * cart table read, so the dates can never drift from the stated
 * tiers. The United States tier counts business days, skipping
 * Saturdays and Sundays; public holidays are not modelled. The
 * international tier counts calendar weeks. The cart has no destination country yet (that is
 * chosen at PayPal checkout), so both tiers are shown.
 */
function addCalendarDays(date: Date, days: number): Date {
  const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  result.setDate(result.getDate() + days);
  return result;
}

function addBusinessDays(date: Date, days: number): Date {
  const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  let remaining = days;
  while (remaining > 0) {
    result.setDate(result.getDate() + 1);
    if (result.getDay() !== 0 && result.getDay() !== 6) {
      remaining -= 1;
    }
  }
  return result;
}

export interface TierDeliveryRange {
  tier: DeliveryTier;
  start: Date;
  end: Date;
}

/** The estimated delivery date range per tier if ordered today. */
export function estimatedDeliveryRanges(from: Date = new Date()): TierDeliveryRange[] {
  return DELIVERY_TIERS.map((tier) => {
    const add = tier.businessDays ? addBusinessDays : addCalendarDays;
    return {
      tier,
      start: add(from, tier.minDays),
      end: add(from, tier.maxDays),
    };
  });
}

export function formatDeliveryRange(range: { start: Date; end: Date }, lang: "en" | "zh" | "bi"): string {
  if (lang === "zh" || lang === "bi") {
    const fmtZh = (d: Date) => `${d.getMonth() + 1}月${d.getDate()}日`;
    const zhText = `${fmtZh(range.start)} 至 ${fmtZh(range.end)}`;
    if (lang === "zh") return zhText;
    const fmtEn = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    return `${zhText} / ${fmtEn(range.start)} – ${fmtEn(range.end)}`;
  }
  const fmt = (d: Date) =>
    d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  return `${fmt(range.start)} – ${fmt(range.end)}`;
}
