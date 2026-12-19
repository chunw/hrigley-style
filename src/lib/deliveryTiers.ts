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
 */
export interface DeliveryTier {
  id: "us" | "international";
  en: string;
  zh: string;
  minBusinessDays: number;
  maxBusinessDays: number;
  daysEn: string;
  daysZh: string;
}

const tier = (
  id: DeliveryTier["id"],
  en: string,
  zh: string,
  minBusinessDays: number,
  maxBusinessDays: number
): DeliveryTier => ({
  id,
  en,
  zh,
  minBusinessDays,
  maxBusinessDays,
  daysEn: `${minBusinessDays}–${maxBusinessDays} business days`,
  daysZh: `${minBusinessDays}–${maxBusinessDays} 个工作日`,
});

export const DELIVERY_TIERS: DeliveryTier[] = [
  tier("us", "United States", "美国境内", 5, 7),
  tier("international", "Outside the United States", "美国以外", 7, 14),
];

export const DELIVERY_CUSTOMS_NOTE = {
  en: "International estimates do not include customs clearance.",
  zh: "国际送达时间不含海关清关。",
};
