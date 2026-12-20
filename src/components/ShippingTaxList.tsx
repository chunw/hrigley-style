import { pickLang } from "@/lib/bilingual";
import { useLanguage } from "@/contexts/LanguageContext";
import { DELIVERY_TIERS } from "@/lib/deliveryTiers";
import {
  US_FREE_SHIPPING_THRESHOLD,
  US_FLAT_SHIPPING,
  US_PAPER_SHIPPING,
  INTERNATIONAL_FREE_SHIPPING_THRESHOLD,
  INTERNATIONAL_FLAT_SHIPPING,
  INTERNATIONAL_PAPER_SHIPPING,
} from "@/lib/shippingRates";

const money = (n: number) => `$${n.toFixed(2).replace(/\.00$/, "")}`;

/**
 * Detailed shipping and tax list for the About page (her ask,
 * 2026-12-19: 「写个详细点的说明列表在网站about」). Every number
 * comes from src/lib/shippingRates.ts and src/lib/deliveryTiers.ts,
 * the same sources the cart reads, so the list can never drift from
 * what checkout charges. The Chinese copy is a draft rendering
 * （拟译待审）.
 */
export default function ShippingTaxList() {
  const { lang } = useLanguage();
  const usTier = DELIVERY_TIERS.find((tier) => tier.id === "us");
  const intlTier = DELIVERY_TIERS.find((tier) => tier.id === "international");

  const items: Array<{ zh: string; en: string }> = [
    {
      zh: "所有订单在纽约市的工作室打包，经 USPS 寄出，面单走 Pirate Ship。",
      en: "Every order is packed in the studio in New York City and shipped via USPS, with labels through Pirate Ship.",
    },
    {
      zh: `美国境内：订单满 ${money(US_FREE_SHIPPING_THRESHOLD)} 包邮，不满收固定运费 ${money(US_FLAT_SHIPPING)}。只买纸品的订单走信件价 ${money(US_PAPER_SHIPPING)}，无追踪。预计送达 ${usTier?.daysZh}。`,
      en: `United States: free shipping on orders of ${money(US_FREE_SHIPPING_THRESHOLD)} or more. Orders under ${money(US_FREE_SHIPPING_THRESHOLD)} ship for a flat ${money(US_FLAT_SHIPPING)}. Paper only orders ship at a ${money(US_PAPER_SHIPPING)} letter rate with no tracking. Estimated arrival ${usTier?.daysEn}.`,
    },
    {
      zh: `美国以外：订单满 ${money(INTERNATIONAL_FREE_SHIPPING_THRESHOLD)} 包邮，不满收固定运费 ${money(INTERNATIONAL_FLAT_SHIPPING)}，装框作品和物件也一样。只买纸品的订单走信件价 ${money(INTERNATIONAL_PAPER_SHIPPING)}，无追踪。预计送达 ${intlTier?.daysZh}，不含海关清关时间。`,
      en: `Outside the United States: free shipping on orders of ${money(INTERNATIONAL_FREE_SHIPPING_THRESHOLD)} or more. Orders under ${money(INTERNATIONAL_FREE_SHIPPING_THRESHOLD)} ship for a flat ${money(INTERNATIONAL_FLAT_SHIPPING)}, framed pieces and objects included. Paper only orders ship at a ${money(INTERNATIONAL_PAPER_SHIPPING)} letter rate with no tracking. Estimated arrival ${intlTier?.daysEn}, not including customs clearance.`,
    },
    {
      zh: "关税：寄往欧盟的订单，关税和进口税由我预付，收货时不用再付。寄往其他国家和地区的订单，关税和进口税由买家承担，不包含在商品价格和运费里，包裹到达时当地海关或邮政可能会向你收取。",
      en: "Duties: on orders shipped to the European Union, duties and import taxes are prepaid by me, so nothing is due on delivery. On orders shipped to other countries, duties and import taxes are the buyer's responsibility. They are not included in the item price or the shipping charge, and your local customs or postal service may collect them when the parcel arrives.",
    },
    {
      zh: "税费：收货地址在纽约州的订单，按收货地税率在结账时加收销售税，纽约市为 8.875%。运费计入应税金额。其他州和美国以外的订单不收美国销售税。",
      en: "Tax: orders shipped to a New York State address are charged sales tax at the destination rate at checkout, 8.875% in New York City. The shipping charge is part of the taxable amount. Orders shipped to other states or outside the United States are not charged US sales tax.",
    },
    {
      zh: "购物车会先按你选的收货地区显示运费。结账时再按你在 PayPal 里选的收货地址确认最终运费和税费，确认后才付款。",
      en: "The cart shows the shipping charge for the region you pick. At checkout, the final shipping and tax are confirmed from the shipping address you select in PayPal before you approve payment.",
    },
  ];

  return (
    <ul className="mx-auto mt-8 max-w-2xl space-y-3 text-left">
      {items.map((item) => (
        <li
          key={item.en}
          className="whitespace-pre-line border-l border-white/25 pl-4 text-sm leading-relaxed text-white/75"
        >
          {pickLang(lang, item.zh, item.en)}
        </li>
      ))}
    </ul>
  );
}
