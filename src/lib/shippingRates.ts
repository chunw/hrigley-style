/**
 * Single source of truth for shipping charges (Scheme A, her final
 * decisions 2026-12-19 evening: international free over $75, flat
 * $9.99 under with no framed or object distinction, pure paper
 * orders at letter rates, tax and duties included in the price).
 *
 * The About shipping list, the cart summary, the cart drawer and the
 * PayPal order amounts (api/paypal/create-order.ts and
 * api/paypal/update-order-tax.ts) all read from here. Change a rate
 * here and every surface follows. Do not restate these numbers
 * anywhere else.
 *
 * Rules:
 * - United States: free shipping on orders of $35 or more, otherwise
 *   a flat $4.95. Pure paper orders ship at a $1.95 letter rate with
 *   no tracking.
 * - Outside the United States: free shipping on orders of $75 or
 *   more, otherwise a flat $9.99 whatever the order holds, framed
 *   pieces and objects included. Pure paper orders ship at a $3.95
 *   letter rate with no tracking. She subsidizes the difference
 *   against the Pirate Ship Simple Export Rate cost.
 * - Tax and duties are included in the price (her call,
 *   2026-12-19): checkout adds neither. She absorbs NY sales tax
 *   and duties, prepaying duties where Pirate Ship supports it
 *   (EU through Zonos) and covering buyer charges elsewhere.
 */

export const US_FREE_SHIPPING_THRESHOLD = 35;
export const US_FLAT_SHIPPING = 4.95;
export const US_PAPER_SHIPPING = 1.95;
export const INTERNATIONAL_FREE_SHIPPING_THRESHOLD = 75;
export const INTERNATIONAL_FLAT_SHIPPING = 9.99;
export const INTERNATIONAL_PAPER_SHIPPING = 3.95;

/**
 * How an item ships: "flat" is paper (unframed prints, cards,
 * postcards), "parcel" is objects and framed pieces. An order of
 * paper only ships at the letter rate; one parcel item puts the
 * whole order on the flat parcel rate.
 */
export type ShippingClass = "flat" | "parcel";

export type ShippingDestination = "us" | "international";

export interface ShippingItem {
  shippingClass?: ShippingClass | null;
}

const roundCents = (n: number) => Math.round(n * 100) / 100;

/** True when every item is paper, so the order ships as a letter. */
export function isPaperOnly(items: ShippingItem[]): boolean {
  return items.length > 0 && items.every((item) => item.shippingClass !== "parcel");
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
  const paperOnly = isPaperOnly(items);
  if (destination === "us") {
    if (itemTotal >= US_FREE_SHIPPING_THRESHOLD) return 0;
    return paperOnly ? US_PAPER_SHIPPING : US_FLAT_SHIPPING;
  }
  if (itemTotal >= INTERNATIONAL_FREE_SHIPPING_THRESHOLD) return 0;
  return paperOnly ? INTERNATIONAL_PAPER_SHIPPING : INTERNATIONAL_FLAT_SHIPPING;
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
