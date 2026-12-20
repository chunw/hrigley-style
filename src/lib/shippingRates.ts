/**
 * Single source of truth for shipping charges (Scheme A, her approval
 * 2026-12-19: 「方案A思路很好」 then 「可以」; the numbers below were
 * proposed by Beignet and are pending her final confirmation).
 *
 * The About shipping list, the cart summary, the cart drawer and the
 * PayPal order amounts (api/paypal/create-order.ts and
 * api/paypal/update-order-tax.ts) all read from here. Change a rate
 * here and every surface follows. Do not restate these numbers
 * anywhere else.
 *
 * Rules:
 * - United States: free shipping on orders of $35 or more, otherwise
 *   a flat $4.95.
 * - Outside the United States: flat $14.99 for paper and small flat
 *   items, flat $28 for objects and framed pieces. Duties and import
 *   taxes are paid by the buyer (DDU); the shop does not prepay them.
 *   The $14.99 tier tracks the Pirate Ship Simple Export Rate cost
 *   for parcels up to 0.5 lb (checked 2026-12-19).
 */

export const US_FREE_SHIPPING_THRESHOLD = 35;
export const US_FLAT_SHIPPING = 4.95;
export const INTERNATIONAL_FLAT_SHIPPING = 14.99;
export const INTERNATIONAL_PARCEL_SHIPPING = 28;

/**
 * How an item ships internationally: "flat" is paper and small flat
 * items (prints, cards, postcard sets), "parcel" is objects and
 * framed pieces. One parcel item puts the whole order in the parcel
 * tier.
 */
export type ShippingClass = "flat" | "parcel";

export type ShippingDestination = "us" | "international";

export interface ShippingItem {
  shippingClass?: ShippingClass | null;
}

const roundCents = (n: number) => Math.round(n * 100) / 100;

/** The international tier for a set of items: parcel wins over flat. */
export function internationalShippingClass(items: ShippingItem[]): ShippingClass {
  return items.some((item) => item.shippingClass === "parcel") ? "parcel" : "flat";
}

/**
 * Shipping charge in dollars for an order.
 *
 * destination is the buyer's region: "us" for a United States
 * shipping address, "international" for everywhere else. In the cart
 * the buyer picks the region to preview the charge; at PayPal
 * checkout the server recomputes from the actual shipping address,
 * so the preview can never undercharge.
 */
export function computeShipping(
  destination: ShippingDestination,
  itemTotal: number,
  items: ShippingItem[]
): number {
  if (destination === "us") {
    return itemTotal >= US_FREE_SHIPPING_THRESHOLD ? 0 : US_FLAT_SHIPPING;
  }
  return internationalShippingClass(items) === "parcel"
    ? INTERNATIONAL_PARCEL_SHIPPING
    : INTERNATIONAL_FLAT_SHIPPING;
}

/** Shipping destination from an ISO country code, e.g. "US" or "CA". */
export function shippingDestination(countryCode?: string | null): ShippingDestination {
  return (countryCode || "").trim().toUpperCase() === "US" ? "us" : "international";
}

/**
 * Category based shipping class for shop products. Paper categories
 * ship flat; objects, boxes, books and framed or original pieces
 * ship as parcels. Unknown categories default to flat, matching how
 * most of the shop ships.
 */
const PARCEL_CATEGORIES: ReadonlySet<string> = new Set([
  "Accessories",
  "Art Boxes",
  "Books",
  "Home Decor",
  "Original Art",
]);

export function shippingClassForCategory(category?: string | null): ShippingClass {
  return category && PARCEL_CATEGORIES.has(category) ? "parcel" : "flat";
}

/**
 * Variant based shipping class for catalog works: a framed option or
 * an original ships as a parcel, prints and cards ship flat. Labels
 * are matched in both languages because the cart variant text follows
 * the language mode the buyer added the item in.
 */
export function shippingClassForVariant(labelEn: string, labelZh: string): ShippingClass {
  const text = `${labelEn} ${labelZh}`.toLowerCase();
  if (
    text.includes("framed") ||
    text.includes("original") ||
    text.includes("装框") ||
    text.includes("装裱") ||
    text.includes("原作")
  ) {
    return "parcel";
  }
  return "flat";
}

export { roundCents };
