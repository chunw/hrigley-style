export const catalogMeta = {
  en: "In the Spirit of the 21st Century",
  zh: "21世纪精神",
  medium: "Mixed Media",
  mediumZh: "综合媒材",
  description: `In the Spirit of the 21st Century is a series of mixed media paintings, each built on a piece of academic or journalistic research, translating social forces that are enormous and largely invisible into images that can be seen and felt. The subjects span the defining crises of the early 21st century, including themes of Consumerism, The Attention Economy, Digital Life & Being Alone Together, Climate Collapse, Black Mirror, Information Overload & Surveillance Capitalism, Generative AI, etc. The book would expand on each of these research foundations with accompanying essays, giving readers both the visual work and the intellectual depth behind it, so that art and argument speak to each other on the page. In the Spirit of the 21st Century translates core contemporary social issues and research data into figures and scenes, attempting to salvage, in an era of rapid flux, a portrait of the 21st century spirit that can be seen and felt. <a href="https://www.licc.uk/winners/winner.php?id=122553" target="_blank">2021 London International Creative Competition (LICC) Finalist · Create/Art</a>.`,
  descriptionZh: `《21世纪精神》是一系列综合媒材绘画，每件作品均建立在一项学术或新闻研究的基础之上，将那些庞大而几乎无形的社会力量转译为可被观看、被感受的图像。主题涵盖21世纪初的核心危机，包括：消费主义、注意力经济、数字生活与孤独在一起、气候崩溃、黑镜、信息过载与监控资本主义、生成式人工智能等。随附的文章将在每个研究基础上进一步延伸，《21世纪精神》将当代核心社会议题与研究数据转译为人物与场景，试图在快速流动的时代里，打捞一种可被观看、被共感的21世纪精神图景。<a href="https://www.licc.uk/winners/winner.php?id=122553" target="_blank">2021年伦敦国际创意大赛（LICC）决赛入围 · 艺术创作类</a>。`,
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
];

export function getSpiritWork(id: string): SpiritWork | undefined {
  return spiritWorks.find((w) => w.id === id);
}
