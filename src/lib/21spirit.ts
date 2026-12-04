export const catalogMeta = {
  en: "In the Spirit of the 21st Century",
  zh: "21世纪精神",
  medium: "Mixed Media",
  mediumZh: "综合媒材",
  description: `In the Spirit of the 21st Century series translates the defining crises of the early 21st century into figures and scenes, attempting to salvage, in an era of rapid flux, a portrait of the spirit of contemporary people that can be seen and felt.`,
  descriptionZh: `《21世纪精神》系列将21世纪初的标志性危机转化为人物与场景，在急速变化的时代里，试图打捞一幅看得见、感受得到的当代人精神肖像。`,
};

export interface SpiritWork {
  id: string;
  title: string;
  titleZh?: string;
  showInStorefront?: boolean;
  printInCatalog?: boolean;
  printInCatalogImage?: string;
  includeInArtbox?: boolean;
  year: string;
  medium: string;
  mediumZh?: string;
  dimensions?: string;
  dimensionsZh?: string;
  description?: string;
  descriptionZh?: string;
  price?: number;
  priceLabel?: string;
  paylink?: string;
  /** Background essay in spiritEssays.ts, shown on the detail page. */
  essayId?: string;
  /** Catalog-only works (migrated from her portfolio): shown in the catalog, never sold. */
  catalogOnly?: boolean;
  /** Highlighted works: pink star, sorted first in the catalog, part of the site-wide highlighted set. */
  highlight?: boolean;
  /** Extra media shown with the essay: a local GIF or an embedded video player. */
  extraMedia?: { kind: "gif" | "video"; src: string }[];
}

export const spiritWorks: SpiritWork[] = [
  {
    id: "1",
    title: "Alone Together",
    titleZh: "我们之间的距离",
    printInCatalog: true,
    year: "2021",
    medium: "Mixed Media",
    mediumZh: "综合媒材",
    dimensions: "",
    dimensionsZh: "",
    description: "",
    descriptionZh: "",
    priceLabel: "$4 / $10",
    paylink: "https://www.paypal.com/ncp/payment/KBERHU8XPCPAL",
    essayId: "alonetogether",
  },
  {
    id: "2",
    title: "Climate Collapse & The War Against Powered Interest",
    essayId: "climate",
    extraMedia: [{ kind: "gif", src: "/21spirit/02/anim.gif" }],
    titleZh: "最后的交易",
    showInStorefront: false,
    printInCatalog: true,
    year: "2021",
    medium: "Mixed Media",
    mediumZh: "综合媒材",
    dimensions: "",
    dimensionsZh: "",
    description: "",
    descriptionZh: "",
  },
  {
    id: "3",
    title: "Information Overload & Surveillance Capitalism",
    essayId: "surveillance",
    titleZh: "数字画像",
    showInStorefront: false,
    printInCatalog: true,
    year: "2021",
    medium: "Mixed Media",
    mediumZh: "综合媒材",
    dimensions: "",
    dimensionsZh: "",
    description: "",
    descriptionZh: "",
  },
  {
    id: "4",
    title: "The Attention Economy",
    essayId: "attention",
    titleZh: "被俘",
    showInStorefront: false,
    printInCatalog: true,
    year: "2021",
    medium: "Mixed Media",
    mediumZh: "综合媒材",
    dimensions: "",
    dimensionsZh: "",
    description: "",
    descriptionZh: "",
  },  {
    id: "5",
    title: "Consumerism",
    titleZh: "消费主义",
    showInStorefront: false,
    catalogOnly: true,
    essayId: "consumerism",
    extraMedia: [
      {
        kind: "video",
        src: "https://www-ccv.adobe.io/v1/player/ccv/3ULStci9j5t/embed?bgcolor=%23191919&lazyLoading=true&api_key=BehancePro2View",
      },
    ],
    year: "",
    medium: "Mixed Media",
    mediumZh: "综合媒材",
    dimensions: "",
    dimensionsZh: "",
    description: "",
    descriptionZh: "",
  },
  {
    id: "6",
    title: "Black Mirror",
    titleZh: "黑镜",
    showInStorefront: false,
    catalogOnly: true,
    essayId: "blackmirror",
    year: "",
    medium: "Mixed Media",
    mediumZh: "综合媒材",
    dimensions: "",
    dimensionsZh: "",
    description: "",
    descriptionZh: "",
  },
  {
    id: "7",
    title: "From COVID-19 To The End of Neoliberalism",
    titleZh: "从新冠疫情到新自由主义的终结",
    showInStorefront: false,
    catalogOnly: true,
    essayId: "covid",
    year: "",
    medium: "Mixed Media",
    mediumZh: "综合媒材",
    dimensions: "",
    dimensionsZh: "",
    description: "",
    descriptionZh: "",
  },
  {
    id: "8",
    title: "In the Cold Embrace of GenAI Art",
    titleZh: "在生成式 AI 艺术的冷拥抱中",
    showInStorefront: false,
    catalogOnly: true,
    essayId: "genai",
    extraMedia: [
      {
        kind: "video",
        src: "https://www-ccv.adobe.io/v1/player/ccv/IZ7jAq7gBA_/embed?bgcolor=%23191919&lazyLoading=true&api_key=BehancePro2View",
      },
    ],
    year: "",
    medium: "Mixed Media",
    mediumZh: "综合媒材",
    dimensions: "",
    dimensionsZh: "",
    description: "",
    descriptionZh: "",
  },
  // printInCatalog: false for ids 9 and 10: the book carries these two
  // works as its own plates (SPIRIT_NEW_PLATES in seriesPlates.ts, her
  // direction 2026-12-03: keep the plates, drop the catalog-fed
  // duplicates). The flag only governs the book's section builder
  // (printCatalog.ts artItems); the shop catalog reads spiritWorks
  // directly and keeps selling both.
  {
    id: "9",
    title: "Air Strike",
    titleZh: "空袭",
    printInCatalog: false,
    highlight: true,
    year: "",
    medium: "",
    mediumZh: "",
    dimensions: "",
    dimensionsZh: "",
    description: "",
    descriptionZh: "",
    price: 4,
  },
  {
    id: "10",
    title: "Bubbles on Red",
    titleZh: "红上的相位",
    printInCatalog: false,
    highlight: true,
    year: "2026",
    medium: "Mixed media on paper",
    mediumZh: "纸上综合媒材",
    dimensions: "",
    dimensionsZh: "",
    description: "",
    descriptionZh: "",
    price: 4,
  },
];

export function getSpiritWork(id: string): SpiritWork | undefined {
  return spiritWorks.find((w) => w.id === id);
}
