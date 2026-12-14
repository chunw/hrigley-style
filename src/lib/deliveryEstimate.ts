/**
 * Estimated delivery window shown in the cart.
 *
 * The window is 7 to 10 business days from the order date (her call,
 * 2026-12-03: "7-10 days is good", matching the shop's existing
 * "7-10 business days" wording). Business days skip Saturdays and
 * Sundays; public holidays are not modelled. Both knobs live here so
 * the estimate can be retuned in one place.
 */
export const DELIVERY_MIN_DAYS = 7;
export const DELIVERY_MAX_DAYS = 10;
export const DELIVERY_BUSINESS_DAYS = true;

function addDays(date: Date, days: number, businessDays: boolean): Date {
  const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  let remaining = days;
  while (remaining > 0) {
    result.setDate(result.getDate() + 1);
    if (!businessDays || (result.getDay() !== 0 && result.getDay() !== 6)) {
      remaining -= 1;
    }
  }
  return result;
}

/** The estimated delivery date range if the order were placed today. */
export function estimatedDeliveryRange(from: Date = new Date()): { start: Date; end: Date } {
  return {
    start: addDays(from, DELIVERY_MIN_DAYS, DELIVERY_BUSINESS_DAYS),
    end: addDays(from, DELIVERY_MAX_DAYS, DELIVERY_BUSINESS_DAYS),
  };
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
