export const catalogMeta = {
  en: "In the Spirit of the 21st Century",
  zh: "21世纪精神",
  medium: "Mixed Media",
  mediumZh: "综合媒材",
  description: `In the Spirit of the 21st Century series translates the defining crises of the early 21st century into figures and scenes, attempting to salvage, in an era of rapid flux, a portrait of the spirit of contemporary people that can be seen and felt.`,
  descriptionZh: `《21世纪精神》系列将21世纪初的标志性危机转化为人物与场景，在急速变化的时代里，试图打捞一幅看得见、感受得到的当代人精神肖像。`,
    awards: [
    { en: "London International Creative Competition (LICC) 2021 Finalist, Create/Art", zh: "伦敦国际创意大赛（LICC）2021 入围决赛，艺术创作类", href: "https://licc.uk/" },
  ],
exhibitions: [
    { en: "Drawings In A Time Of Social Distancing, Plaxall Gallery, Long Island City, USA, 2020", zh: "《社交距离时代的绘画》，Plaxall Gallery，长岛市，美国，2020" },
    { en: "LIC-A@Atlantic 2020, Atlantic Gallery, New York, USA, 2020", zh: "LIC-A@Atlantic 2020，Atlantic Gallery，纽约，美国，2020" },
    { en: "Imprints: Past & Present, Vacant Museum, online, 2020", zh: "《印迹：过去与现在》，Vacant Museum，线上，2020" },
    { en: "Online Flat File, Deanna Evans Projects, online, 2021", zh: "Online Flat File，Deanna Evans Projects，线上，2021" },
    { en: "Light of Day, Lodger Gallery, Kansas City, USA, 2022", zh: "《日光》，Lodger Gallery，堪萨斯城，美国，2022" },
    { en: "We Are Sorry To Inform You That, LAPSUS, Timișoara, Romania, 2022", zh: "《我们很抱歉地通知您》，LAPSUS，蒂米什瓦拉，罗马尼亚，2022" },
  ],
};

export interface SpiritWork {
  id: string;
  title: string;
  titleZh?: string;
  showInStorefront?: boolean;
  printInCatalog?: boolean;
  printInCatalogImage?: string;
  /** Main image override. Most works use /21spirit/<id>/main.jpg; a work
   *  whose image was later cropped or replaced points here instead, so the
   *  original file stays untouched for the book data, which reads the
   *  conventional path. */
  image?: string;
  /** Grid thumbnail override, when the standard thumb.jpg cannot be used
   * (Air Strike: thumb.jpg carries the same white band as the uncropped
   * main, so the grid uses a thumbnail made from the cropped main). */
  thumbImage?: string;
  /** Hide the conventional main.jpg from the detail gallery when the
   *  image override is the same picture (Air Strike: the override is
   *  the cropped version of main.jpg, so the gallery showed the same
   *  work twice; her call, 2026-12-08). The file itself stays: the
   *  book data reads the conventional path. */
  hideMainImage?: boolean;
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
  /** Single-print works sold as the larger 23 × 30 cm print instead of
   *  the standard 10 × 15 cm (the Alone Together poster, her call
   *  2026-12-04). */
  printSize?: "9x12";
  /** Standalone Conceptual Background text on the detail page, under
   * its own heading (the poster record; her text, 2026-12-06). */
  background?: string;
  backgroundZh?: string;
  /** Exhibition Information block HTML for the detail page, rendered
   * by the shared ProvenanceSection the same way as the watercolor
   * and product records (her call, 2026-12-17: Alone Together, its
   * poster version and Black Mirror carry their exhibition lines on
   * their own listings). */
  contextHtml?: string;
  contextHtmlZh?: string;
  /** Instagram post embedded on the detail page (official embed). */
  instagramPost?: string;
  /** Background essay in spiritEssays.ts, shown on the detail page. */
  essayId?: string;
  /** Catalog-only works (migrated from her portfolio): shown in the catalog, never sold. */
  catalogOnly?: boolean;
  /** Hidden works: removed from the shop, the catalog and navigation; the
   * detail URL redirects to the catalog. Book data is untouched. */
  hidden?: boolean;
  /** Sold as the $6 double-sided 4 x 6 print (front and back states of the
   * work on one card) instead of a single-sided print. */
  doubleSidedPrint?: boolean;
  /** Sold as a metallic print (metallic photo paper) instead of the
   * standard matte fine art print. */
  metallicPrint?: boolean;
  /** Sold as a 4 x 6 postcard instead of a fine art print (Air Strike,
   *  her call 2026-12-08, same treatment as the Decay postcard). */
  postcard?: boolean;
  /** The postcard's actual size as a cm pair ("10 × 13"), when it is
   *  not the standard 10 × 15. Air Strike: measured from the inscribed
   *  cover and the print master (both 1525 × 1200 px) at a 4 in
   *  height, her method, 2026-12-09: width 5.08 in, 13 cm rounded. */
  postcardSize?: string;
  /** Per-work purchase-option note (the double-sided prints describe their
   * two sides); defaults to the standard paper note. */
  printNoteEn?: string;
  printNoteZh?: string;

  /** Highlighted works: pink star, sorted first in the catalog, part of the site-wide highlighted set. */
  highlight?: boolean;
  /** Extra media shown with the essay: a local GIF or an embedded video player. */
  extraMedia?: { kind: "gif" | "video"; src: string }[];
}

/** Alone Together's exhibition line, shared by the work (id 1) and
 * its poster version (id 11) so the two listings never drift (her
 * call, 2026-12-17: the poster carries the same entry). Wording and
 * date from exhibitions.ts; the flat file launched January 1, 2021. */
const ALONE_TOGETHER_EXHIBITION_HTML = `<p>Exhibited in <a href="https://www.deannaevansprojects.com/flat-file" target="_blank" rel="noreferrer">Online Flat File</a>, Deanna Evans Projects, online, January 2021.</p>`;
const ALONE_TOGETHER_EXHIBITION_HTML_ZH = `<p>曾在 Deanna Evans Projects 的线上展览《<a href="https://www.deannaevansprojects.com/flat-file" target="_blank" rel="noreferrer">Online Flat File</a>》中展出（2021 年 1 月）。</p>`;

export const spiritWorks: SpiritWork[] = [
  {
    id: "1",
    title: "Alone Together",
    titleZh: "我们之间的距离",
    highlight: true,
    printInCatalog: true,
    doubleSidedPrint: true,
    image: "/21spirit/01/cover-card-wm-20261219.jpg",
    // The conventional main.jpg is the old front image (the painting
    // photo); the front is now the poster image in 1.jpg, so main.jpg
    // leaves the gallery (her call, 2026-12-09). The file stays: the
    // book data reads the conventional path.
    hideMainImage: true,
    // No thumbImage pin: the catalog card takes the collage cover,
    // same as the detail page and both print catalogs (her ruling,
    // 2026-12-07 — the earlier pin to the front thumb made the card
    // show the single front image, which she flagged as wrong).
    price: 6,
    year: "2021",
    medium: "Mixed Media",
    mediumZh: "综合媒材",
    dimensions: "4 × 6 in",
    dimensionsZh: "4 × 6 英寸",
    description: "A double-sided 4 x 6 print: Alone Together on the front, Black Mirror on the back.",
    descriptionZh: "一张双面 4 × 6 印刷品，正面是《我们之间的距离》，背面是《黑镜》。",
    printNoteEn: "Front: Alone Together. Back: Black Mirror. Printed on matte fine art paper.",
    printNoteZh: "正面是《我们之间的距离》，背面是《黑镜》。哑光艺术纸印制。",
    contextHtml: ALONE_TOGETHER_EXHIBITION_HTML,
    contextHtmlZh: ALONE_TOGETHER_EXHIBITION_HTML_ZH,
    essayId: "alonetogether",
  },
  {
    id: "2",
    title: "Climate Collapse & The War Against Powered Interest",
    image: "/21spirit/02/main-wm-20261219.jpg",
    hideMainImage: true,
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
    image: "/21spirit/03/main-wm-20261219.jpg",
    hideMainImage: true,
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
    image: "/21spirit/04/main-wm-20261219.jpg",
    hideMainImage: true,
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
    image: "/21spirit/05/main-wm-20261219.jpg",
    hideMainImage: true,
    showInStorefront: false,
    catalogOnly: true,
    essayId: "consumerism",
    extraMedia: [
      {
        kind: "video",
        src: "https://www-ccv.adobe.io/v1/player/ccv/3ULStci9j5t/embed?bgcolor=%23191919&lazyLoading=true&api_key=BehancePro2View",
      },
    ],
    year: "2019",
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
    image: "/21spirit/06/main-wm-20261219.jpg",
    hideMainImage: true,
    showInStorefront: false,
    catalogOnly: true,
    essayId: "blackmirror",
    year: "",
    medium: "Mixed Media",
    mediumZh: "综合媒材",
    dimensions: "",
    dimensionsZh: "",
    description: `<p><a href="https://www.lodgergallery.com/lightofday" target="_blank" rel="noreferrer">Light of Day</a>, Lodger Gallery, 2022</p><p><a href="https://fabiofon.com/netart-is-doing-well/we-are-sorry-to-inform-you-that/" target="_blank" rel="noreferrer">We Are Sorry To Inform You That</a>, LAPSUS, 2022</p>`,
    descriptionZh: `<p>《<a href="https://www.lodgergallery.com/lightofday" target="_blank" rel="noreferrer">日光</a>》，Lodger Gallery，2022</p><p>《<a href="https://fabiofon.com/netart-is-doing-well/we-are-sorry-to-inform-you-that/" target="_blank" rel="noreferrer">我们很抱歉地通知您</a>》，LAPSUS，2022</p>`,
    // Exhibition lines in the shared format (her call, 2026-12-17);
    // wording and dates from exhibitions.ts, year and month only.
    // The description above keeps its inline links for now.
    contextHtml: `<p>Exhibited in <a href="https://www.lodgergallery.com/lightofday" target="_blank" rel="noreferrer">Light of Day</a>, Lodger Gallery, Kansas City, USA, online, March 2022.</p><p>Exhibited in <a href="https://fabiofon.com/netart-is-doing-well/we-are-sorry-to-inform-you-that/" target="_blank" rel="noreferrer">We Are Sorry To Inform You That</a>, LAPSUS, Timișoara, Romania, and New Art City, August to September 2022.</p>`,
    contextHtmlZh: `<p>曾在美国堪萨斯城 Lodger Gallery 的线上展览《<a href="https://www.lodgergallery.com/lightofday" target="_blank" rel="noreferrer">日光</a>》中展出（2022 年 3 月）。</p><p>曾在罗马尼亚蒂米什瓦拉 LAPSUS 与 New Art City 的《<a href="https://fabiofon.com/netart-is-doing-well/we-are-sorry-to-inform-you-that/" target="_blank" rel="noreferrer">我们很抱歉地通知您</a>》展览中展出（2022 年 8 月至 9 月）。</p>`,
  },
  {
    id: "7",
    title: "From COVID-19 To The End of Neoliberalism",
    titleZh: "从新冠疫情到新自由主义的终结",
    showInStorefront: true,
    // Hidden at her word, 2026-12-09, the same way as /21spirit/8:
    // the selling setup stays in place underneath; the hidden flag
    // governs.
    hidden: true,
    doubleSidedPrint: true,
    image: "/21spirit/07/cover-collage-20261207-wm-20261219.jpg",
    // No thumbImage pin: the catalog card takes the collage cover,
    // same as the detail page and both print catalogs (her ruling,
    // 2026-12-07 — the earlier pin to the front thumb made the card
    // show the single front image, which she flagged as wrong).
    price: 6,
    essayId: "covid",
    year: "2020",
    medium: "Mixed Media",
    mediumZh: "综合媒材",
    dimensions: "",
    dimensionsZh: "",
    description: "A double-sided 4 x 6 print: the statue standing on the front, broken on the back.",
    descriptionZh: "一张双面 4 × 6 印刷品，正面是圣母像完好的一版，背面是圣母像碎裂的一版。",
    printNoteEn: "Front: the statue standing. Back: the statue broken. Printed on matte fine art paper.",
    printNoteZh: "正面是圣母像完好的一版，背面是圣母像碎裂的一版。哑光艺术纸印制。",
  },
  {
    id: "8",
    title: "In the Cold Embrace of GenAI Art",
    titleZh: "在生成式 AI 艺术的冷拥抱中",
    showInStorefront: true,
    // Same-day sequence, 2026-12-07: hidden in the morning, revived at
    // midday ("revive this listing") and put on sale as a 4x6 card at
    // $4, then hidden again at her word that afternoon. The selling
    // setup stays in place underneath; the hidden flag governs.
    hidden: true,
    price: 4,
    essayId: "genai",
    extraMedia: [
      {
        kind: "video",
        src: "https://www-ccv.adobe.io/v1/player/ccv/IZ7jAq7gBA_/embed?bgcolor=%23191919&lazyLoading=true&api_key=BehancePro2View",
      },
    ],
    year: "2026",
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
    // Cropped 2026-12-04 on her call: the original main.jpg carries a
    // 361px pure white band on its right edge (20.1% of its width). The
    // shop shows this cropped copy; the original file stays as is.
    image: "/21spirit/09/cover-inscribed-wm-20261219.jpg",
    hideMainImage: true,
    thumbImage: "/21spirit/09/cover-inscribed-wm-20261219.jpg",
    printInCatalog: false,
    year: "2017",
    medium: "",
    mediumZh: "",
    dimensions: "4 × 6 in",
    dimensionsZh: "4 × 6 英寸",
    description: "",
    descriptionZh: "",
    price: 4,
    postcard: true,
    postcardSize: "10 × 13",
  },
  {
    id: "10",
    title: "Bubbles on Red",
    titleZh: "红上的相位",
    printInCatalog: false,
    // Hidden at her word, 2026-12-09, the same way as /21spirit/7
    // and /21spirit/8: the selling setup stays in place underneath;
    // the hidden flag governs.
    hidden: true,
    doubleSidedPrint: true,
    image: "/21spirit/10/cover-collage-20261207-wm-20261219.jpg",
    year: "2026",
    medium: "Mixed media on paper",
    mediumZh: "纸上综合媒材",
    dimensions: "",
    dimensionsZh: "",
    description: "A double-sided 4 x 6 print: Bubbles on Red on the front, a Meanwhile, Humans image on the back.",
    descriptionZh: "一张双面 4 × 6 印刷品，正面是《红上的相位》，背面是 Meanwhile, Humans 系列的一张。",
    printNoteEn: "Front: Bubbles on Red. Back: a Meanwhile, Humans image. Printed on matte fine art paper.",
    printNoteZh: "正面是《红上的相位》，背面是 Meanwhile, Humans 系列的一张。哑光艺术纸印制。",
    price: 6,
     background: "On Friday [quote needed for the precise date] the market got crushed as the Nvidia accounting scandal kept growing. Over the weekend, Trump forced the board to bring Jensen Huang back. On Monday it was done. Huang was reinstated, and the stock jumped more than 30% in a day. Nobody is even bothering to hide the manipulation.\n\nI work in AI. Honestly, this technology is just hard to make money with. That is not to say it is useless. Generative AI is a step forward in productivity tools. But the gains stay local, while the bill is global: an arms race of heavy building, burning through the Earth's resources. Whether the real economic gains justify a cost this large is, more than anything, a question of capital misallocation. The circular financing exists for essentially the same reason. It is a bad trick, but without it things would not look prosperous. AI industry observers have called this musical chairs for a long time. The music stops sooner or later. Everyone knows it, and everyone is scared. That is why, on the way down, everyone lines up so fast to pop the bubble together. It was always going to end this way.\n\nOn Friday Trump saw how fragile people's faith in this AI based economy has been and made the call.",
    backgroundZh: "周五[此处待补确切日期的引用]，市场大跌，辉达的会计丑闻越滚越大。周末，特朗普逼董事会把黄仁勋请回来。周一，事情办成。黄仁勋复职，股价一天涨了 30% 多。操纵摆在明面上，没人装了。\n\n我在 AI 行业工作。说实话，这项技术就是难赚钱。不是说它没用。生成式 AI 是生产力工具往前走的一步。但收益是局部的，账单是全球的：一场重资产军备竞赛，烧地球的资源。真实的经济收益值不值这么大的代价，说到底，是资本错配的问题。循环融资的存在，本质上是同一个原因。把戏是坏把戏，但没有它，场面撑不起这份繁荣。AI 行业里的人早就管这叫抢椅子。音乐迟早停。人人知道，人人怕。所以往下走的时候，所有人排队排得那么快，一起把泡沫戳破。结局一开始就定了。\n\n周五，特朗普看清了：人们对这个 AI 经济的信心，原来这么脆弱。他打了那个电话。",
  },
  {
    // Poster version of work 1, added 2026-12-04 on her call as a
    // standalone 9 x 12 poster print at $10 (her correction the same
    // day: not a 4 x 6). Shop catalog only: printInCatalog false keeps
    // it out of the book, and the spirit print packet's fixed gallery
    // (works 1-4) does not include it.
    id: "11",
    title: "Alone Together",
    titleZh: "我们之间的距离",
    image: "/21spirit/11/main-wm-20261219.jpg",
    hideMainImage: true,
    highlight: true,
    printInCatalog: false,
    year: "2021",
    medium: "Mixed Media",
    mediumZh: "综合媒材",
    dimensions: "9 × 12 in",
    dimensionsZh: "9 × 12 英寸",
    description: "",
    descriptionZh: "",
    price: 10,
    printSize: "9x12",
    background: "Thirty years ago we asked what we would use computers for. Now the question is what don’t we use them for. Online, we face moments of temptation. Technology promises to let us do anything from anywhere with anyone. But it also drains us as we try to do everything everywhere. In a surprising twist, relentless connection leads to a new solitude. We turn to new technology to fill the void.",
    instagramPost: "https://www.instagram.com/p/C_HcZjkMBOb/",
    backgroundZh: "三十年前，我们问电脑能用来做什么。现在的问题是，还有什么不是用电脑做的。在网上，我们不断面对诱惑的时刻。技术许诺让我们能随地、和任何人、做任何事。但当我们想在每个地方做完每一件事时，它也把我们耗尽。出人意料的是，不停的连接带来了一种新的孤独。我们又转向新技术，去填这个空。",
    contextHtml: ALONE_TOGETHER_EXHIBITION_HTML,
    contextHtmlZh: ALONE_TOGETHER_EXHIBITION_HTML_ZH,
  },
  {
    id: "12",
    title: "Nothing really matters",
    // Chinese title not yet given (2026-12-07); left empty, never invented.
    image: "/21spirit/12/main-wm-20261219.jpg",
    hideMainImage: true,
    titleZh: "",
    highlight: true,
    price: 5,
    metallicPrint: true,
    showInStorefront: true,
    year: "2026",
  },
];

/** The shop-facing main image for a work: its override when one is set. */
export function spiritMainImage(work: SpiritWork): string {
  return work.image ?? `/21spirit/${work.id.padStart(2, "0")}/main-wm-20261219.jpg`;
}

/** The cover a spirit work shows on cards, everywhere: its pinned card
 *  thumb when one is set, else its cover override, else the standard
 *  thumb. The series catalog and the shop grid both read this, so the
 *  cover is what is shown in both (her ruling, 2026-12-07). */
export function spiritCoverImage(work: SpiritWork): string {
  return work.thumbImage ?? work.image ?? `/21spirit/${work.id.padStart(2, "0")}/thumb-wm-20261219.jpg`;
}

/** Catalog order for the series: highlighted works first, and the
 *  double-sided prints last (her ruling, 2026-12-07 — the double-sided
 *  print listings close the catalog). Shared by the catalog grid and
 *  the detail pages' prev/next list so the two never drift. */
export function spiritCatalogOrder(a: SpiritWork, b: SpiritWork): number {
  return (
    Number(b.highlight ?? false) - Number(a.highlight ?? false) ||
    Number(a.doubleSidedPrint ?? false) - Number(b.doubleSidedPrint ?? false)
  );
}

export function getSpiritWork(id: string): SpiritWork | undefined {
  return spiritWorks.find((w) => w.id === id);
}
