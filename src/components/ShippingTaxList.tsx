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
 * Compact shipping and tax table for the About page. Her call,
 * 2026-12-19: the first version was too long (「这说明太冗长了」),
 * so this is keyword lines only, scannable in seconds. Every number
 * comes from src/lib/shippingRates.ts and src/lib/deliveryTiers.ts,
 * the same sources the cart reads. Chinese copy is 拟译待审.
 */
export default function ShippingTaxList() {
  const { lang } = useLanguage();
  const usTier = DELIVERY_TIERS.find((tier) => tier.id === "us");
  const intlTier = DELIVERY_TIERS.find((tier) => tier.id === "international");

  const rows: Array<{
    labelZh: string;
    labelEn: string;
    zh: string;
    en: string;
  }> = [
    {
      labelZh: "寄出",
      labelEn: "Ships from",
      zh: "纽约市",
      en: "New York City",
    },
    {
      labelZh: "美国",
      labelEn: "US",
      zh: `满 ${money(US_FREE_SHIPPING_THRESHOLD)} 免运费，不满运费 ${money(US_FLAT_SHIPPING)}`,
      en: `Free shipping over ${money(US_FREE_SHIPPING_THRESHOLD)}, otherwise ${money(US_FLAT_SHIPPING)} shipping`,
    },
    {
      labelZh: "美国纯纸品",
      labelEn: "US paper only",
      zh: `运费 ${money(US_PAPER_SHIPPING)}`,
      en: `${money(US_PAPER_SHIPPING)} shipping`,
    },
    {
      labelZh: "国际",
      labelEn: "International",
      zh: `满 ${money(INTERNATIONAL_FREE_SHIPPING_THRESHOLD)} 免运费，不满运费 ${money(INTERNATIONAL_FLAT_SHIPPING)}`,
      en: `Free shipping over ${money(INTERNATIONAL_FREE_SHIPPING_THRESHOLD)}, otherwise ${money(INTERNATIONAL_FLAT_SHIPPING)} shipping`,
    },
    {
      labelZh: "国际纯纸品",
      labelEn: "International paper only",
      zh: `运费 ${money(INTERNATIONAL_PAPER_SHIPPING)}`,
      en: `${money(INTERNATIONAL_PAPER_SHIPPING)} shipping`,
    },
    {
      labelZh: "追踪",
      labelEn: "Tracking",
      zh: "美国和国际包裹均含追踪",
      en: "Package tracking included for US and international orders",
    },
    {
      labelZh: "送达",
      labelEn: "Delivery",
      zh: `美国 ${usTier?.daysZh}，国际 ${intlTier?.daysZh}。国际送达时间可能因清关而有所不同`,
      en: `US ${usTier?.daysEn}, international ${intlTier?.daysEn}. International delivery times may vary due to customs processing`,
    },
    {
      labelZh: "关税",
      labelEn: "Duties",
      zh: "已含",
      en: "Included",
    },
    {
      labelZh: "税",
      labelEn: "Tax",
      zh: "已含",
      en: "Included",
    },
  ];

  return (
    <dl className="mt-10 text-left">
      {rows.map((row) => (
        <div
          key={row.labelEn}
          className="flex items-baseline justify-between gap-8 border-b border-border py-3.5 first:border-t"
        >
          <dt className="shrink-0 text-[0.65rem] uppercase tracking-[0.22em] text-muted-foreground">
            {pickLang(lang, row.labelZh, row.labelEn)}
          </dt>
          <dd className="text-right text-sm tabular-nums text-foreground">
            {pickLang(lang, row.zh, row.en)}
          </dd>
        </div>
      ))}
    </dl>
  );
}
