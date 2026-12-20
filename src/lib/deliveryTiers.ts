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
 * Her call, 2026-12-20: the cart shipping list shows the arrival
 * estimate beside each charge, United States 5 to 7 business days
 * and international 7 to 14 business days. Shipping charges live in
 * src/lib/shippingRates.ts.
 */
export interface DeliveryTier {
  id: "us" | "international";
  en: string;
  zh: string;
  /** Business day counts for the estimated date range. */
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
    maxDays: 14,
    businessDays: true,
    daysEn: "7–14 business days",
    daysZh: "7–14 个工作日",
  },
];

export const DELIVERY_CUSTOMS_NOTE = {
  en: "International estimates do not include customs clearance.",
  zh: "国际送达时间不含海关清关。",
};
