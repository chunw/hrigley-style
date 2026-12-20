import { SHOP_URL } from "@/lib/constants";

/**
 * The seller and shipping block every offer on the shop carries,
 * shared by the artwork and product JSON-LD builders (her reusable-code
 * rule). US shipping is free on orders of $35 or more and a flat
 * $4.95 under that (src/lib/shippingRates.ts); the structured data
 * states the flat rate, since the free threshold has no schema field.
 * Delivery times are deliberately not stated here, the delivery page
 * owns those.
 */
export const OFFER_SELLER_SHIPPING = {
  seller: { "@type": "Person", name: "Chun Wang" },
  shippingDetails: {
    "@type": "OfferShippingDetails",
    shippingRate: { "@type": "MonetaryAmount", value: 4.95, currency: "USD" },
    shippingDestination: { "@type": "DefinedRegion", addressCountry: "US" },
  },
};

/** JSON-LD for an original artwork (watercolor / remains / spirit / photography piece). */
export function buildArtworkJsonLd(work: {
  title: string;
  medium?: string;
  year?: string;
  image?: string;
  description?: string;
  price?: number;
  soldOut?: boolean;
  path?: string;
}) {
  const base = SHOP_URL.replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "VisualArtwork",
    name: work.title,
    url: work.path ? `${base}${work.path}` : undefined,
    artMedium: work.medium,
    dateCreated: work.year,
    image: work.image ? `${base}${work.image}` : undefined,
    creator: { "@type": "Person", name: "Chun Wang" },
    description: work.description ? work.description.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() : undefined,
    offers: work.price
      ? {
          "@type": "Offer",
          url: work.path ? `${base}${work.path}` : undefined,
          price: work.price,
          priceCurrency: "USD",
          itemCondition: "https://schema.org/NewCondition",
          availability: work.soldOut ? "https://schema.org/SoldOut" : "https://schema.org/InStock",
          ...OFFER_SELLER_SHIPPING,
        }
      : undefined,
  };
}
