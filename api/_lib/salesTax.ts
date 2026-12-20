/**
 * Destination sales tax for checkout (her ruling, 2026-12-03).
 *
 * Rules:
 * - Tax is charged on top of the price, based on the shipping address.
 * - New York State addresses: taxed at the destination rate.
 * - Other US states: 0 (no economic nexus reached in any other state).
 * - Outside the US: 0 (exports are not subject to US sales tax).
 *
 * Rate data ("Option 2", chosen by her 2026-12-03):
 * - Combined jurisdiction rates come from the New York State Department
 *   of Taxation and Finance, Publication 718, "Sales and Use Tax Rates
 *   by Jurisdiction", effective March 1, 2025 (revised 2/25).
 * - New York City is exact: every ZIP in the five boroughs is 8.875%.
 * - Everywhere else in New York State is approximated by the primary
 *   county for the ZIP's 3-digit prefix (ZIP-to-county alignment follows
 *   the public HUD USPS ZIP-county crosswalk approach): the county's
 *   combined Publication 718 rate is used for the whole prefix. ZIPs
 *   that straddle county lines, and city-level rates inside a county
 *   (e.g. Yonkers 8.875%), follow the prefix's primary county, so an
 *   individual address can be off by roughly 0.25 to 0.75 points. The
 *   Tax Department does not publish an official ZIP-to-rate table and
 *   warns that ZIP codes do not align with jurisdiction boundaries;
 *   this table is a deliberate, documented approximation, not an
 *   official per-ZIP rate source.
 * - Update this file when a new edition of Publication 718 appears.
 */

export interface ShippingAddressInput {
  /** ISO country code, e.g. "US". */
  countryCode?: string | null;
  /** State / admin area 1, e.g. "NY" or "New York". */
  state?: string | null;
  /** Postal code, e.g. "10001" or "10001-1234". */
  postalCode?: string | null;
}

const NYC_RATE = 0.08875;

/** 3-digit ZIP prefixes that lie wholly inside New York City. */
const NYC_ZIP3: ReadonlySet<string> = new Set([
  "100", "101", "102", // Manhattan
  "103", // Staten Island
  "104", // Bronx
  "111", "113", "114", "116", // Queens
  "112", // Brooklyn
]);

/** Queens ZIPs inside the otherwise-Nassau 110 prefix. */
const NYC_FULL_ZIPS: ReadonlySet<string> = new Set(["11004", "11005"]);

/**
 * Primary-county combined rate per 3-digit ZIP prefix for the rest of
 * New York State (Publication 718 rates; see header for the
 * approximation this embodies).
 */
const NY_ZIP3_RATES: Record<string, { county: string; rate: number }> = {
  "005": { county: "Suffolk", rate: 0.0875 },
  "105": { county: "Westchester", rate: 0.08375 },
  "106": { county: "Westchester", rate: 0.08375 },
  "107": { county: "Westchester", rate: 0.08375 },
  "108": { county: "Westchester", rate: 0.08375 },
  "109": { county: "Orange", rate: 0.08125 },
  "110": { county: "Nassau", rate: 0.08625 },
  "115": { county: "Nassau", rate: 0.08625 },
  "117": { county: "Suffolk", rate: 0.0875 },
  "118": { county: "Suffolk", rate: 0.0875 },
  "119": { county: "Suffolk", rate: 0.0875 },
  "120": { county: "Albany", rate: 0.08 },
  "121": { county: "Albany", rate: 0.08 },
  "122": { county: "Albany", rate: 0.08 },
  "123": { county: "Schenectady", rate: 0.08 },
  "124": { county: "Ulster", rate: 0.08 },
  "125": { county: "Dutchess", rate: 0.08125 },
  "126": { county: "Dutchess", rate: 0.08125 },
  "127": { county: "Sullivan", rate: 0.08 },
  "128": { county: "Warren", rate: 0.07 },
  "129": { county: "Clinton", rate: 0.08 },
  "130": { county: "Onondaga", rate: 0.08 },
  "131": { county: "Onondaga", rate: 0.08 },
  "132": { county: "Onondaga", rate: 0.08 },
  "133": { county: "Madison", rate: 0.08 },
  "134": { county: "Oneida", rate: 0.0875 },
  "135": { county: "Oneida", rate: 0.0875 },
  "136": { county: "Jefferson", rate: 0.08 },
  "137": { county: "Broome", rate: 0.08 },
  "138": { county: "Broome", rate: 0.08 },
  "139": { county: "Broome", rate: 0.08 },
  "140": { county: "Erie", rate: 0.0875 },
  "141": { county: "Erie", rate: 0.0875 },
  "142": { county: "Erie", rate: 0.0875 },
  "143": { county: "Niagara", rate: 0.08 },
  "144": { county: "Monroe", rate: 0.08 },
  "145": { county: "Monroe", rate: 0.08 },
  "146": { county: "Monroe", rate: 0.08 },
  "147": { county: "Chautauqua", rate: 0.08 },
  "148": { county: "Chemung", rate: 0.08 },
  "149": { county: "Chemung", rate: 0.08 },
};

/**
 * The combined destination rate for a shipping address, or null when no
 * tax applies (non-US, non-NY, or a New York ZIP outside every known
 * prefix, which is treated as no-tax rather than guessed).
 */
export function salesTaxRate(address: ShippingAddressInput): number | null {
  const country = (address.countryCode || "").trim().toUpperCase();
  if (country !== "US") return null;

  const state = (address.state || "").trim().toUpperCase();
  if (state !== "NY" && state !== "NEW YORK") return null;

  const zip = (address.postalCode || "").trim().slice(0, 5);
  if (!/^\d{5}$/.test(zip)) return null;

  // Fishers Island (Suffolk County) is the one New York ZIP in the 063
  // prefix; everything else there is Connecticut.
  if (zip === "06390") return NY_ZIP3_RATES["005"].rate;

  if (NYC_FULL_ZIPS.has(zip)) return NYC_RATE;
  const zip3 = zip.slice(0, 3);
  if (NYC_ZIP3.has(zip3)) return NYC_RATE;
  return NY_ZIP3_RATES[zip3]?.rate ?? null;
}

/**
 * Tax in cents-exact dollars for a taxable total at the address's
 * rate. The taxable total is the item total plus the shipping
 * charge: New York taxes delivery charges by the seller as part of
 * the sale, so a charged shipping fee is in the tax base and a free
 * shipping order is taxed on the items alone (Scheme A, 2026-12-19).
 */
export function computeSalesTax(taxableTotal: number, address: ShippingAddressInput): number {
  const rate = salesTaxRate(address);
  if (rate === null) return 0;
  return Math.round(taxableTotal * rate * 100) / 100;
}
