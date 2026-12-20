/**
 * Single source of truth for delivery estimate tiers.
 *
 * The About page shipping table, the cart delivery table and the cart
 * estimated date ranges all read from here. Change a tier here and
 * every surface follows. Do not restate these numbers or labels
 * anywhere else.
 *
 * USPS transit times (carrier settled 2026-12-04: USPS, labels via
 * Pirate Ship). Her final call, 2026-12-04: two tiers only,
 * superseding the earlier four-tier table. International windows do
 * not include customs clearance time.
 *
 * Scheme A update, her approval 2026-12-19: international orders
 * ship at the Pirate Ship Simple Export Rate (Asendia), so the
 * international estimate is 1 to 4 weeks instead of 7 to 14 business
 * days. The United States tier stays 5 to 7 business days. Shipping
 * charges live in src/lib/shippingRates.ts.
 */
export interface DeliveryTier {
  id: "us" | "international";
  en: string;
  zh: string;
  /** Day counts for the estimated date range: business days for the
   *  United States tier, calendar days for the international tier. */
  minDays: number;
  maxDays: number;
  businessDays: boolean;
  daysEn: string;
  daysZh: string;
}

export const DELIVERY_TIERS: DeliveryTier[] = [
  {
    id: "us",
    en: "United States",
    zh: "美国境内",
    minDays: 5,
    maxDays: 7,
    businessDays: true,
    daysEn: "5–7 business days",
    daysZh: "5–7 个工作日",
  },
  {
    id: "international",
    en: "Outside the United States",
    zh: "美国以外",
    minDays: 7,
    maxDays: 28,
    businessDays: false,
    daysEn: "1–4 weeks",
    daysZh: "1–4 周",
  },
];

export const DELIVERY_CUSTOMS_NOTE = {
  en: "International estimates do not include customs clearance.",
  zh: "国际送达时间不含海关清关。",
};
