export const catalogMeta = {
  en: "Visions in Watercolor",
  zh: "水彩视界",
  medium: "Watercolor",
  mediumZh: "水彩",
  description: "",
  descriptionZh: "",
  descriptionHtml: "",
  descriptionHtmlZh: "",
};

export interface WatercolorSeries {
  id: string;
  /** Hidden series are not listed or routed in the shop (data kept for the book). */
  hidden?: boolean;
  slug: string;
  englishName: string;
  chineseName: string;
  subtitle?: string;
  subtitleZh?: string;
  description?: string;
  descriptionZh?: string;
  intro?: string;
  introZh?: string;
  /** Render the intro as a quotation (quote marks around it). */
  introQuote?: boolean;
  /** Source line shown under a quoted intro, smaller than the quote. */
  introAttribution?: string;
  introAttributionZh?: string;
  introAttributionUrl?: string;
  /** Exhibition credit lines for the series catalog page (her CV and
   *  exhibitions records; name, venue, year per line). */
  exhibitions?: { en: string; zh: string }[];
  /** Background text (Notes from the Road travel notes), shown on the detail page. */
  background?: string;
  backgroundZh?: string;
  // Printed postcard front for this work (the physical card, with its
  // location text), uploaded by the artist 2026-12-04. Shop surfaces
  // (catalog cards, detail hero, the postcard packet, room preview) show
  // it instead of the painting scan; the book keeps main.jpg.
  cardImage?: string;
  // Optional captions for individual detail-page gallery images, keyed
  // by image file name (e.g. "1.jpg"); shown under the main image when
  // that image is selected. Either language may be left empty, in which
  // case that language shows no caption.
  imageCaptions?: Record<string, { en: string; zh: string }>;
}

export const seriesList: WatercolorSeries[] = [
  {
    id: "IV",
    slug: "notes-from-the-road",
    englishName: "Notes from the Road",
    chineseName: "行旅拾记",
    intro: `Journeys end, one after another. An experience is never left whole, only in fragments: a color, an object too ordinary to be a souvenir, a slew of adjacencies: what chanced to lie beside what, touching for a brief moment. That is how history actually exists. Beneath it, people shop, eat, drive, and leave, most of them never bothering to look back.`,
    introZh: `旅程一次次散场。
一段经历不会整段留下来，而总是以碎片的方式：
一个颜色，一件普通到成不了纪念品的东西，
一组相邻的关系：什么恰好挨着什么
也只挨了那么一会儿，就散了。
历史实际就是这样存在的，
人们在它底下买东西、吃饭、开车、离开，
多半头都不抬。`,
    exhibitions: [
      { en: "RWS Open 2027 Longlist, Royal Watercolour Society, London, UK, 2026", zh: "RWS Open 2027 长名单，Royal Watercolour Society，伦敦，英国，2026" },
    ],
  },
  {
    id: "I",
    slug: "residuals",
    englishName: "Residuals",
    chineseName: "残留",
    intro: `Chun Wang's *Breakfast Residuals* focuses on the minutest remnants of daily life: stains left after breakfast, and marks on tableware and tabletops. These ostensibly insignificant leftovers are transformed by the artist into physical evidence of the passage of time. Through an intensely quiet act of observation, the work allows ‘what remains after disappearance’ to reveal itself step by step.`,
    introZh: `王淳的《早餐残留》聚焦日常生活里最细微的残余：早餐后留下的污渍，餐具和桌面上的痕迹。这些看似微不足道的残余，被艺术家转化成了时间流逝的实物证据。凭借一种极为安静的观察，这件作品让「消失之后还剩下的东西」一步步显现出来。`,
    introQuote: true,
    introAttribution: `Excerpted from Maria Hill, “Forms Before Dissolving: An Exhibition on Perceptual Structures,” Artist Weekly, May 29, 2026.`,
    introAttributionZh: `节选自 Maria Hill《Forms Before Dissolving: An Exhibition on Perceptual Structures》，Artist Weekly，2026 年 5 月 29 日。`,
    introAttributionUrl: "https://artistweekly.com/forms-before-dissolving-an-exhibition-on-perceptual-structures/",
    exhibitions: [
      { en: "RWS Open 2027 Longlist, Royal Watercolour Society, London, UK, 2026", zh: "RWS Open 2027 长名单，Royal Watercolour Society，伦敦，英国，2026" },
      { en: "Forms Before Dissolving, Apsara Studio Gallery, London, UK, 2026", zh: "Forms Before Dissolving，Apsara Studio Gallery，伦敦，英国，2026" },
      { en: "Global Horizons 2026, online, 2026", zh: "《全球视野 2026》，线上，2026" },
    ],
  },
  {
    id: "II",
    slug: "still-things",
    englishName: "Still Things",
    chineseName: "静物",
  },
  {
    id: "III",
    slug: "studio-cards",
    hidden: true,
    englishName: "Chun Wang Studio Cards",
    chineseName: "王淳工作室卡片",
  },
];

export interface Watercolor {
  id: string;
  title: string;
  titleZh?: string;
  /** Shop listing title when it differs from the work's own title
      (her call, 2026-12-12: the Breakfast Residuals No. 1 original
      listing reads "Breakfast Residuals No. 1 Original" so it is not
      confused with the print listing of the same work). Shop
      surfaces use this; the book and print catalog keep the work
      title. */
  shopTitle?: string;
  shopTitleZh?: string;
  /** City/place the work is of (Notes from the Road postcards show it on
      their catalog cards in place of the series number). Taken from the
      work's own recorded location in its description. */
  city?: string;
  cityZh?: string;
  /** Country of the city above, from the same recorded place line, for
   *  the road catalog's "City, Country" card titles (her call,
   *  2026-12-04). The middle state/region segment of the place line is
   *  not carried onto the card. */
  country?: string;
  countryZh?: string;
  /** The work's place is recorded (city/country above) but its road
   *  catalog card keeps the work title itself instead of the
   *  "City, Country" place title (the two Rest Stop works, her call
   *  2026-12-04). */
  keepTitleOnCard?: boolean;
  /** Also sold as a single 4x6 postcard print at this price, on top of
      the work's regular print option (her call, 2026-12-04, for the two
      Still Things works moved into Notes from the Road). */
  postcardPrice?: number;
  /** Sold and labelled as a postcard / stationery (her call,
      2026-12-14, for Still Things #14 and #18): the grid card
      category is Stationery, the detail page carries the Postcards
      chip, and the 10 x 15 option reads as a postcard. The work
      title stays the work title. */
  postcard?: boolean;
  series: string;
  printInCatalog?: boolean;
  printInCatalogImage?: string;
  showInStorefront?: boolean;
  includeInArtbox?: boolean;
  year: string;
  medium?: string;
  mediumZh?: string;
  dimensions?: string;
  dimensionsZh?: string;
  description?: string;
  descriptionZh?: string;
  /** Invisible search aliases (former titles, subject words), matched
      by site search in the matching language only; never displayed.
      Renamed works keep their old names findable this way. */
  searchKeywords?: string;
  searchKeywordsZh?: string;
  /** Travel-note text (Notes from the Road), shown on the detail page
      under the series-name heading. */
  background?: string;
  backgroundZh?: string;
  /** Date the travel note was written, shown above the note text on
      the detail page. This is the note's date, not the work's year. */
  noteDate?: string;
  noteDateZh?: string;
  /** Instagram post embedded in the detail page's context section
   * (official embed). */
  instagramPost?: string;
  /** Put the Instagram post last on the detail page, after the
   * 参展信息 block, instead of inside the background section (her
   * call, 2026-12-17, for Breakfast Residuals No. 1). */
  instagramLast?: boolean;
  /** 参展信息 / Exhibition Information block HTML, same format
   * as products.ts context_html: exhibition sentence, quoted
   * excerpt in italic, attribution only at the end (her call,
   * 2026-12-16). Rendered by the shared ProvenanceSection. When set,
   * the detail page does not repeat the description under the title
   * (the exhibition sentence stands in this block instead); grid,
   * search and print catalog keep reading the description. */
  contextHtml?: string;
  contextHtmlZh?: string;
  /** Printed postcard front image; shop surfaces prefer it over the
      painting scan (see the note on the series interface). */
  cardImage?: string;
  /** Numbered gallery files to keep off the detail page (the file
      itself stays in place). */
  hiddenGalleryImages?: string[];
  /** Extra gallery photos beyond the numbered scans, shown right
      after the cover (her call, 2026-12-12: the framed 4x6 print
      photo she sent for Breakfast Residuals No. 3). */
  extraGalleryImages?: string[];
  printInfo?: string;
  printInfoZh?: string;
  /** Frame type and framed size line for the details block, when the
      frame itself is part of the offer (her call, 2026-12-17, Lunch
      Residuals No. 1: say what kind of frame it is). */
  frameInfo?: string;
  frameInfoZh?: string;
  // Optional override for the print option's button label on multi-option
  // works (defaults to the 23 × 30 cm print label in WatercolorDetail).
  printOptionLabel?: string;
  printOptionLabelZh?: string;
  // Full override for the "Available as ..." line on the detail page, used
  // when the piece's availability doesn't fit that template (e.g. original
  // art for sale rather than a print).
  availabilityText?: string;
  availabilityTextZh?: string;
  printPrice?: number;
  price?: number;
  // Shown instead of `price` on the product grid / vendor catalog when a piece
  // has more than one price (e.g. print vs. framed original), e.g. "$10 / $35".
  priceLabel?: string;
  // Two-price works whose second price is a larger print, not an original
  // (her call, 2026-12-06: Still Things #14 sells as 4x6 + 9x12 prints only).
  printOnlyOptions?: boolean;
  // Suppress the "Fine Art Prints" chip on the detail page (her call,
  // 2026-12-07 for watercolors/25, which sells as a framed original).
  noPrintChip?: boolean;
  // Option keys (as in ArtworkCartOption, e.g. "framed-original") that are
  // sold out on their own - set only from real sales data (her call,
  // 2026-12-06). Other options on the same work keep selling.
  soldOutOptions?: string[];
  // Explicit purchase options for works whose offers do not fit the
  // two-price template (her call, 2026-12-06 for watercolors/3: four
  // print offers). When set, the detail page sells exactly these, in
  // this order, each with its own per-option note.
  purchaseOptions?: { key: string; labelEn: string; labelZh: string; price: number }[];
  // Purchase option preselected on the detail page, by key. Unset
  // keeps the first option as the default; option order is unchanged.
  defaultPurchaseOptionKey?: string;
  paylink?: string;
  framed?: boolean;
  // Adds the Original Art category label (shop grid filter + detail-page
  // chips) for a work that is sold as a single option, not print +
  // framed original.
  originalArt?: boolean;
  // Framed size of the original, shown on the framed-original purchase
  // button (e.g. "20 × 25 cm"). Leave unset when the size is not on
  // record; the button then shows no dimensions.
  framedDimensions?: string;
  framedDimensionsZh?: string;
  soldOut?: boolean;
  // Whole-listing sold unique original (her call, 2026-12-22): label
  // reads SOLD / 已售, not SOLD OUT / 售罄. Option-level original sales
  // derive the same label from soldOutOptions framed-original.
  soldOriginal?: boolean;
  // Not for sale (her call, 2026-12-18, Lunch Residuals No. 5): the
  // listing stays visible in its series catalog with a NOT FOR SALE
  // badge, the detail page shows no purchase entry, same pattern as
  // photography notForSale works. Price data stays on the record.
  notForSale?: boolean;
  // When set, the detail page shows one "Various options available" button
  // linking here instead of a single price, e.g. print vs. framed original.
  multiOptionsPaylink?: string;

  /** Hidden from shop grids; detail page redirects to mergedInto when set. */
  hidden?: boolean;
  mergedInto?: string;
  /** Highlighted work: pink star on its card, sorted first in its series. */
  highlight?: boolean;
  /** Pinned ahead of the other highlighted works in its series. */
  pinFirst?: boolean;}

export const PRINT_9X12_PAYLINK = "https://www.paypal.com/ncp/payment/PHRVNL65LDTX2";
export const PRINT_FRAMED_PAYLINK = "https://www.paypal.com/ncp/payment/WCB5Q7U8XM9TS";

// Legacy per-item PayPal link kept on cart items for reference only:
// since 2026-10-24 the shop checks out through the cart, and PayPal
// charges the cart total, so no per-item button amount exists to update.
const STUDIO_CARD_PAYPAL_TOKEN = "5G7K5WX5THNN8";

export function studioCardPayLink(title: string): string {
  return `https://www.paypal.com/ncp/payment/${STUDIO_CARD_PAYPAL_TOKEN}?custom_id=${encodeURIComponent(title)}`;
}

export const watercolors: Watercolor[] = [
  // 行旅拾记 / Notes from the Road

  {
    id: "45",

    background: `The Maya Indigenous Region of Chiapas, Mexico

The exquisite textiles before us are the accumulation of more than ten years of labor by the women of the village; one piece takes a month to finish. When one is done, the next begins, one after another. The guide said these "family lives" are a plunder of women's personal freedom. A piece of cloth can sell for over 1,000 pesos, but the big companies come, copy the patterns outright, and machine-weave identical pieces that sell for 80 pesos. The "double violence" of Latin American theory takes visible form here.

The colonizers tore down the pyramids, so the villagers took the mountain that could not be torn down as their pyramid. The colonizers said only Catholicism could save their lives, so the villagers built a church: inside, no pews, but a floor covered in pine needles, candlelight, smoke, chickens, Coca-Cola and pox liquor: cultural camouflage and hidden resistance (as a scene, quite startling). Before the Spanish colonizers arrived, the trade routes of the Zinacantán villagers reached the Aztecs in the north and Guatemala in the south; of that past glory, no trace remains in this small valley village. The frenzied plunder of people and resources produced the paradox described in Open Veins of Latin America: the richer the land, the poorer its people. Chiapas is one of Mexico's most resource-rich states (fresh water, hydropower, coffee, oil palm are all here) yet it is the poorest region in the country.

The Zapatista movement, the EZLN, is made up mainly of Maya farmers (Tzotzil, Tzeltal, Ch'ol, Tojolabal, Mam) who prepared in secret in the jungle and the mountains for ten years. On the day the North American Free Trade Agreement took effect in 1994, thousands of EZLN members occupied San Cristóbal de las Casas and several other towns, demanding work, land, housing, food, health care, education, independence, freedom, democracy, justice and peace, the very things promised in the constitution but never delivered.`,
    backgroundZh: `《墨西哥恰帕斯州玛雅原住民区》

眼前这些极其精美的纺织品，是村中妇女十余年劳动的累积，一个月只能做完一件。做完一件接着做第二件，一件又一件。导游说，这些"家庭生活"是对女性人身自由的掠夺。一件织物能卖1000多比索，但是大公司过来，把纹样直接抄走，用机器织出一模一样的，一件卖80比索。拉美理论中的"双重暴力"，如此显形。

殖民者拆了金字塔，村民便把拆不毁的山当做金字塔。殖民者说信天主教才能保住性命，村民便建起教堂，堂里没有长椅，但有满地松针、烛火、烟雾、鸡、可乐、pox酒这些文化伪装与隐秘抵抗（作为场景相当触目惊心）。西班牙殖民者到来之前，锡纳坎坦村民的商路北抵阿兹特克，南至危地马拉，那种昔日辉煌的面影，在这山谷间的小村落里踪迹已无。对人力物力的疯狂掠夺，造成《拉丁美洲被切开的血管》里描述的悖谬：越是富饶之地，越是赤贫之乡。恰帕斯是墨西哥资源最丰沛的州之一，淡水、水电、咖啡、油棕都在这里，却是全国最穷困的地区。

萨帕塔运动EZLN的主体是tzotzil、tzeltal、ch'ol、tojolabal、mam等玛雅族裔农民，他们在丛林和山区里秘密筹备了10年。1994年北美自贸协定生效当天，数千名EZLN成员占领了San Cristóbal de Las Casas等几个城镇，要求工作、土地、住房、粮食、医疗、教育、独立、自由、民主、正义、和平，这些，就是宪法里许诺，但从没兑现过的东西。`,
    noteDate: "July 25, 2026",
    noteDateZh: "2026 年 7 月 25 日",
    title: "San Cristóbal de las Casas, Mexico",
    titleZh: "圣克里斯托瓦尔-德拉斯卡萨斯，墨西哥",
    city: "San Cristóbal de las Casas",
    cityZh: "圣克里斯托瓦尔-德拉斯卡萨斯",
    country: "Mexico",
    countryZh: "墨西哥",
    cardImage: "/watercolors/45/card-front-wm-20261219.jpg",
    series: "IV",
    printInCatalog: true,
    showInStorefront: false,
    year: "2026",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "",
    dimensionsZh: "",
    description: "San Cristóbal de las Casas, Chiapas, Mexico.<br />墨西哥，恰帕斯州，圣克里斯托瓦尔-德拉斯卡萨斯。",
    descriptionZh: "墨西哥，恰帕斯州，圣克里斯托瓦尔-德拉斯卡萨斯。",
    printInfo: `10 × 15 cm print on matte fine art paper`,
    printInfoZh: "10 × 15 厘米哑光艺术微喷",
    price: 4,
  },
  {
    id: "46",

    background: `The Maya Indigenous Region of Chiapas, Mexico

The exquisite textiles before us are the accumulation of more than ten years of labor by the women of the village; one piece takes a month to finish. When one is done, the next begins, one after another. The guide said these "family lives" are a plunder of women's personal freedom. A piece of cloth can sell for over 1,000 pesos, but the big companies come, copy the patterns outright, and machine-weave identical pieces that sell for 80 pesos. The "double violence" of Latin American theory takes visible form here.

The colonizers tore down the pyramids, so the villagers took the mountain that could not be torn down as their pyramid. The colonizers said only Catholicism could save their lives, so the villagers built a church: inside, no pews, but a floor covered in pine needles, candlelight, smoke, chickens, Coca-Cola and pox liquor: cultural camouflage and hidden resistance (as a scene, quite startling). Before the Spanish colonizers arrived, the trade routes of the Zinacantán villagers reached the Aztecs in the north and Guatemala in the south; of that past glory, no trace remains in this small valley village. The frenzied plunder of people and resources produced the paradox described in Open Veins of Latin America: the richer the land, the poorer its people. Chiapas is one of Mexico's most resource-rich states (fresh water, hydropower, coffee, oil palm are all here) yet it is the poorest region in the country.

The Zapatista movement, the EZLN, is made up mainly of Maya farmers (Tzotzil, Tzeltal, Ch'ol, Tojolabal, Mam) who prepared in secret in the jungle and the mountains for ten years. On the day the North American Free Trade Agreement took effect in 1994, thousands of EZLN members occupied San Cristóbal de las Casas and several other towns, demanding work, land, housing, food, health care, education, independence, freedom, democracy, justice and peace, the very things promised in the constitution but never delivered.`,
    backgroundZh: `《墨西哥恰帕斯州玛雅原住民区》

眼前这些极其精美的纺织品，是村中妇女十余年劳动的累积，一个月只能做完一件。做完一件接着做第二件，一件又一件。导游说，这些"家庭生活"是对女性人身自由的掠夺。一件织物能卖1000多比索，但是大公司过来，把纹样直接抄走，用机器织出一模一样的，一件卖80比索。拉美理论中的"双重暴力"，如此显形。

殖民者拆了金字塔，村民便把拆不毁的山当做金字塔。殖民者说信天主教才能保住性命，村民便建起教堂，堂里没有长椅，但有满地松针、烛火、烟雾、鸡、可乐、pox酒这些文化伪装与隐秘抵抗（作为场景相当触目惊心）。西班牙殖民者到来之前，锡纳坎坦村民的商路北抵阿兹特克，南至危地马拉，那种昔日辉煌的面影，在这山谷间的小村落里踪迹已无。对人力物力的疯狂掠夺，造成《拉丁美洲被切开的血管》里描述的悖谬：越是富饶之地，越是赤贫之乡。恰帕斯是墨西哥资源最丰沛的州之一，淡水、水电、咖啡、油棕都在这里，却是全国最穷困的地区。

萨帕塔运动EZLN的主体是tzotzil、tzeltal、ch'ol、tojolabal、mam等玛雅族裔农民，他们在丛林和山区里秘密筹备了10年。1994年北美自贸协定生效当天，数千名EZLN成员占领了San Cristóbal de Las Casas等几个城镇，要求工作、土地、住房、粮食、医疗、教育、独立、自由、民主、正义、和平，这些，就是宪法里许诺，但从没兑现过的东西。`,
    noteDate: "July 25, 2026",
    noteDateZh: "2026 年 7 月 25 日",
    title: "San Cristóbal de las Casas, Mexico",
    titleZh: "圣克里斯托瓦尔-德拉斯卡萨斯，墨西哥",
    city: "San Cristóbal de las Casas",
    cityZh: "圣克里斯托瓦尔-德拉斯卡萨斯",
    country: "Mexico",
    countryZh: "墨西哥",
    cardImage: "/watercolors/46/card-front-wm-20261219.jpg",
    series: "IV",
    printInCatalog: true,
    showInStorefront: false,
    year: "2026",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "",
    dimensionsZh: "",
    description: "San Cristóbal de las Casas, Chiapas, Mexico.<br />墨西哥，恰帕斯州，圣克里斯托瓦尔-德拉斯卡萨斯。",
    descriptionZh: "墨西哥，恰帕斯州，圣克里斯托瓦尔-德拉斯卡萨斯。",
    printInfo: `10 × 15 cm print on matte fine art paper`,
    printInfoZh: "10 × 15 厘米哑光艺术微喷",
    price: 4,
  },
  {
    id: "47",

    background: `The Maya Indigenous Region of Chiapas, Mexico

The exquisite textiles before us are the accumulation of more than ten years of labor by the women of the village; one piece takes a month to finish. When one is done, the next begins, one after another. The guide said these "family lives" are a plunder of women's personal freedom. A piece of cloth can sell for over 1,000 pesos, but the big companies come, copy the patterns outright, and machine-weave identical pieces that sell for 80 pesos. The "double violence" of Latin American theory takes visible form here.

The colonizers tore down the pyramids, so the villagers took the mountain that could not be torn down as their pyramid. The colonizers said only Catholicism could save their lives, so the villagers built a church: inside, no pews, but a floor covered in pine needles, candlelight, smoke, chickens, Coca-Cola and pox liquor: cultural camouflage and hidden resistance (as a scene, quite startling). Before the Spanish colonizers arrived, the trade routes of the Zinacantán villagers reached the Aztecs in the north and Guatemala in the south; of that past glory, no trace remains in this small valley village. The frenzied plunder of people and resources produced the paradox described in Open Veins of Latin America: the richer the land, the poorer its people. Chiapas is one of Mexico's most resource-rich states (fresh water, hydropower, coffee, oil palm are all here) yet it is the poorest region in the country.

The Zapatista movement, the EZLN, is made up mainly of Maya farmers (Tzotzil, Tzeltal, Ch'ol, Tojolabal, Mam) who prepared in secret in the jungle and the mountains for ten years. On the day the North American Free Trade Agreement took effect in 1994, thousands of EZLN members occupied San Cristóbal de las Casas and several other towns, demanding work, land, housing, food, health care, education, independence, freedom, democracy, justice and peace, the very things promised in the constitution but never delivered.`,
    backgroundZh: `《墨西哥恰帕斯州玛雅原住民区》

眼前这些极其精美的纺织品，是村中妇女十余年劳动的累积，一个月只能做完一件。做完一件接着做第二件，一件又一件。导游说，这些"家庭生活"是对女性人身自由的掠夺。一件织物能卖1000多比索，但是大公司过来，把纹样直接抄走，用机器织出一模一样的，一件卖80比索。拉美理论中的"双重暴力"，如此显形。

殖民者拆了金字塔，村民便把拆不毁的山当做金字塔。殖民者说信天主教才能保住性命，村民便建起教堂，堂里没有长椅，但有满地松针、烛火、烟雾、鸡、可乐、pox酒这些文化伪装与隐秘抵抗（作为场景相当触目惊心）。西班牙殖民者到来之前，锡纳坎坦村民的商路北抵阿兹特克，南至危地马拉，那种昔日辉煌的面影，在这山谷间的小村落里踪迹已无。对人力物力的疯狂掠夺，造成《拉丁美洲被切开的血管》里描述的悖谬：越是富饶之地，越是赤贫之乡。恰帕斯是墨西哥资源最丰沛的州之一，淡水、水电、咖啡、油棕都在这里，却是全国最穷困的地区。

萨帕塔运动EZLN的主体是tzotzil、tzeltal、ch'ol、tojolabal、mam等玛雅族裔农民，他们在丛林和山区里秘密筹备了10年。1994年北美自贸协定生效当天，数千名EZLN成员占领了San Cristóbal de Las Casas等几个城镇，要求工作、土地、住房、粮食、医疗、教育、独立、自由、民主、正义、和平，这些，就是宪法里许诺，但从没兑现过的东西。`,
    noteDate: "July 25, 2026",
    noteDateZh: "2026 年 7 月 25 日",
    title: "San Cristóbal de las Casas, Mexico",
    titleZh: "圣克里斯托瓦尔-德拉斯卡萨斯，墨西哥",
    city: "San Cristóbal de las Casas",
    cityZh: "圣克里斯托瓦尔-德拉斯卡萨斯",
    country: "Mexico",
    countryZh: "墨西哥",
    cardImage: "/watercolors/47/card-front-wm-20261219.jpg",
    contextHtml: `<p>Longlisted for <a href="https://www.royalwatercoloursociety.co.uk/competition/" target="_blank" rel="noreferrer">RWS Open 2027</a>, Royal Watercolour Society, London, UK.</p>`,
    contextHtmlZh: `<p>入选英国伦敦 Royal Watercolour Society《<a href="https://www.royalwatercoloursociety.co.uk/competition/" target="_blank" rel="noreferrer">RWS Open 2027</a>》长名单。</p>`,
    series: "IV",
    printInCatalog: true,
    showInStorefront: false,
    year: "2026",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "23 × 15 cm",
    dimensionsZh: "23 × 15 厘米",
    description: "San Cristóbal de las Casas, Chiapas, Mexico.<br />墨西哥，恰帕斯州，圣克里斯托瓦尔-德拉斯卡萨斯。",
    descriptionZh: "墨西哥，恰帕斯州，圣克里斯托瓦尔-德拉斯卡萨斯。",
    printInfo: `10 × 15 cm print on matte fine art paper`,
    printInfoZh: "10 × 15 厘米哑光艺术微喷",
    price: 4,
  },
  {
    id: "49",

    background: `This is the new promised land of digital nomads: Medellín. Cafés and co-working spaces of every kind: spacious, finely decorated, plants dense and lush, growing with tropical brute force, vying to show off their greens. After rain in the mountains, a wistful gaze over wild fields; the citizens ride a unique cable-car system; the broad slopes run up to the peaks, roof tiles in rows like fish scales, homes spreading without end; in the sunlight, reggaeton and street-dance rhythms fill the ears, and life proceeds as usual.

And yet the order of a visit decides the undertone of what you perceive. On the very first day we went to Comuna 13. As we squeezed into the lively crowds of commerce at its entrance, the guide said: no one used to be able to enter here, because the illegal guerrillas watched from the brick houses up high, and anyone who came in was shot dead. In 2002, in "Operation Orion," government forces entered the Comuna 13 slum en masse to fight the guerrillas. The houses here are mostly self-built on steep slopes, stacked layer upon layer, so the government helicopters fired directly onto the roofs; the roofs were extremely thin, the bullets passed through easily, and many civilians were killed or wounded in their sleep.

This is the coldest and most dramatically charged side of Medellín's transformation; the records are full of suffocating detail. Only thirty years ago, in Medellín's street wars, drug lords hired large numbers of teenagers from the slums; they rode motorcycles in pairs, the passenger spraying targets with a submachine gun before vanishing into the mountain city's maze of alleys. These assassinations could happen anytime, anywhere (at traffic lights, at restaurant doors, even at school gates) and their unpredictability caused a social panic far beyond ordinary war. Today's much-praised innovation district, Perpetuo Socorro, was a car-repair quarter decades ago; because no one lived there at night, and it had ready tools and sealed, soundproof spaces, it sometimes became the gangs' hell for dealing with trouble.

What can thirty years do, and what can it not do? Rebuilding civilization from ruins is by no means impossible. That is why, in Medellín, simply walking through a quiet neighborhood is a profound shock to the soul. The government planted escalators, cable cars and libraries with great force at the street corners where gunfire was once densest, performing urban surgery with enormous will. The murals all over the streets, weapons of memory, have long since turned history into narrative art, against the culture of silence that once was.

I cannot help thinking of the Uber driver who picked us up from the airport a few days ago. Two years ago he tried to enter the United States through the scorching desert; of the group of twenty, only five survived to the end, and he was one of the five. In the dim twilight I looked out the window at the lovely silhouette of the mountain city and could not speak. The greatness of a city, in the end, comes down to how it shelters these children (tough as silk thread, fragile as paper) and returns to them the calm after the ordeal.`,
    backgroundZh: `这里是新晋数字游民的乐土。麦德林。各式各样的咖啡馆、共创区空间舒阔，精致装潢，植物稠密葱茏，以热带的蛮力生长，争相展示苍绿碧翠。山中雨歇野田怅望，市民以独特的缆车系统交通，广大坡面延伸向上及于峰峦，万瓦鳞次，民居连绵，阳光下雷鬼顿与街舞节奏贯耳，生活进行如仪。

然而，游览顺序决定了感知的底色。第一天我们就去了13区。当我们跻身13区入口处热闹非凡的商业人潮，导游却说，这里以前无人能进，因为非法游击队就在高处的砖房里盯着，一旦有人进来就将其开枪击毙。2002年"猎户座行动"，政府军大规模进入13区贫民窟对战游击队。这里的房屋大多是私搭乱建在陡峭的山坡上的，层叠错落，于是政府军的直升机直接向屋顶开火，屋顶极薄，子弹轻易穿透，造成大量平民在睡梦中伤亡。

这是麦德林转型史中最冷酷、也最具戏剧张力的一个侧面，资料里全是令人窒息的细节。仅仅三十年前，麦德林的巷战中，毒枭雇佣大批来自贫民窟的青少年，两人一组骑摩托车，后座的枪手使用冲锋枪对目标进行扫射，然后迅速消失在错综复杂的山城小巷中。这种暗杀随时随地发生，红绿灯前、餐馆门口、甚至学校门口，不可预见性造成的社会恐慌远超常规战争。如今令人赞叹的创新特区(Perpetuo Socorro)，几十年前的汽修厂区，由于夜晚无人居住，且拥有现成的工具和密闭的隔音空间，有时会沦为黑帮处理麻烦的地狱。

三十年的时间能发生什么，不能发生什么。从废墟中重塑文明，绝非不可能。正因如此，在麦德林，仅仅只是在宁静的社区里走路，心灵也是极受震撼的。政府将扶梯、缆车、图书馆等资源强力落脚在当年枪声最密的街角，以极大的意志力完成了城市手术。满街壁画作为记忆的武器，早已将历史转化为叙事艺术，对抗曾经的沉默文化。

不由想起几天前从机场接我们的Uber司机，两年前，他尝试经由酷热的沙漠进入美国，二十人的队伍，走到最后竟只幸存五人，他是五人之一。冥冥薄暮，我望着车窗外山城可爱的剪影说不出话，城市的伟大，最终归于其如何庇佑这些坚韧如丝、亦脆弱如纸的赤子，还他们劫后的平静。`,
    noteDate: "March 21, 2026",
    noteDateZh: "2026 年 3 月 21 日",
    title: "Medellín, Colombia",
    titleZh: "麦德林，哥伦比亚",
    city: "Medellín",
    cityZh: "麦德林",
    country: "Colombia",
    countryZh: "哥伦比亚",
    cardImage: "/watercolors/49/card-front-wm-20261219.jpg",
    series: "IV",
    printInCatalog: true,
    showInStorefront: false,
    year: "2026",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "",
    dimensionsZh: "",
    description: "Comuna 13, Medellín, Colombia.<br />哥伦比亚，麦德林十三区。",
    descriptionZh: "哥伦比亚，麦德林十三区。",
    printInfo: `10 × 15 cm print on matte fine art paper`,
    printInfoZh: "10 × 15 厘米哑光艺术微喷",
    price: 4,
  },
  {
    id: "50",

    background: `Ancient temples share the frame with night-market swimwear; Maitreya Buddha competes with Ultraman; rock-and-roll youths keep company with dragon-dance troupes, within the absurdity, something profound shows through. Without these mixtures of different layers, Thailand would not be an ideal place to live and travel. Like a child's toy box, it holds everything at once, and that is exactly the endless fun it offers the curious among us.`,
    backgroundZh: `古刹与夜市泳衣同框，弥勒佛与奥特曼相竞，摇滚乐青年与舞龙大队为伍，无稽之中透露一种深刻。如果没有这些不同层次的混搭，泰国就不会是一个理想的旅居地，它像小朋友的玩具筐般兼容并蓄，刚好能够提供我们这些好奇心分子所看中的趣味迭出。`,
    noteDate: "November 28, 2024",
    noteDateZh: "2024 年 11 月 28 日",
    title: "Chiang Mai, Thailand",
    titleZh: "清迈，泰国",
    city: "Chiang Mai",
    cityZh: "清迈",
    country: "Thailand",
    countryZh: "泰国",
    cardImage: "/watercolors/50/card-front-wm-20261219.jpg",
    series: "IV",
    printInCatalog: true,
    showInStorefront: false,
    year: "2024",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "8 × 12 cm",
    dimensionsZh: "8 × 12 厘米",
    description: "Ratchadamnoen Road, Chiang Mai, Thailand.<br />泰国清迈，拉差丹嫩路。",
    descriptionZh: "泰国清迈，拉差丹嫩路。",
    printInfo: `10 × 15 cm print on matte fine art paper`,
    printInfoZh: "10 × 15 厘米哑光艺术微喷",
    price: 4,
  },
  {
    id: "51",

    background: `Ancient temples share the frame with night-market swimwear; Maitreya Buddha competes with Ultraman; rock-and-roll youths keep company with dragon-dance troupes, within the absurdity, something profound shows through. Without these mixtures of different layers, Thailand would not be an ideal place to live and travel. Like a child's toy box, it holds everything at once, and that is exactly the endless fun it offers the curious among us.`,
    backgroundZh: `古刹与夜市泳衣同框，弥勒佛与奥特曼相竞，摇滚乐青年与舞龙大队为伍，无稽之中透露一种深刻。如果没有这些不同层次的混搭，泰国就不会是一个理想的旅居地，它像小朋友的玩具筐般兼容并蓄，刚好能够提供我们这些好奇心分子所看中的趣味迭出。`,
    noteDate: "November 28, 2024",
    noteDateZh: "2024 年 11 月 28 日",
    title: "Chiang Mai, Thailand",
    titleZh: "清迈，泰国",
    city: "Chiang Mai",
    cityZh: "清迈",
    country: "Thailand",
    countryZh: "泰国",
    cardImage: "/watercolors/51/card-front-wm-20261219.jpg",
    series: "IV",
    printInCatalog: true,
    showInStorefront: false,
    year: "2024",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "9 × 20 cm",
    dimensionsZh: "9 × 20 厘米",
    description: "Night Market, Chiang Mai, Thailand.<br />夜市，泰国清迈。",
    descriptionZh: "夜市，泰国清迈。",
    printInfo: `10 × 15 cm print on matte fine art paper`,
    printInfoZh: "10 × 15 厘米哑光艺术微喷",
    price: 4,
  },
  {
    id: "52",

    background: `This is the new promised land of digital nomads: Medellín. Cafés and co-working spaces of every kind: spacious, finely decorated, plants dense and lush, growing with tropical brute force, vying to show off their greens. After rain in the mountains, a wistful gaze over wild fields; the citizens ride a unique cable-car system; the broad slopes run up to the peaks, roof tiles in rows like fish scales, homes spreading without end; in the sunlight, reggaeton and street-dance rhythms fill the ears, and life proceeds as usual.

And yet the order of a visit decides the undertone of what you perceive. On the very first day we went to Comuna 13. As we squeezed into the lively crowds of commerce at its entrance, the guide said: no one used to be able to enter here, because the illegal guerrillas watched from the brick houses up high, and anyone who came in was shot dead. In 2002, in "Operation Orion," government forces entered the Comuna 13 slum en masse to fight the guerrillas. The houses here are mostly self-built on steep slopes, stacked layer upon layer, so the government helicopters fired directly onto the roofs; the roofs were extremely thin, the bullets passed through easily, and many civilians were killed or wounded in their sleep.

This is the coldest and most dramatically charged side of Medellín's transformation; the records are full of suffocating detail. Only thirty years ago, in Medellín's street wars, drug lords hired large numbers of teenagers from the slums; they rode motorcycles in pairs, the passenger spraying targets with a submachine gun before vanishing into the mountain city's maze of alleys. These assassinations could happen anytime, anywhere (at traffic lights, at restaurant doors, even at school gates) and their unpredictability caused a social panic far beyond ordinary war. Today's much-praised innovation district, Perpetuo Socorro, was a car-repair quarter decades ago; because no one lived there at night, and it had ready tools and sealed, soundproof spaces, it sometimes became the gangs' hell for dealing with trouble.

What can thirty years do, and what can it not do? Rebuilding civilization from ruins is by no means impossible. That is why, in Medellín, simply walking through a quiet neighborhood is a profound shock to the soul. The government planted escalators, cable cars and libraries with great force at the street corners where gunfire was once densest, performing urban surgery with enormous will. The murals all over the streets, weapons of memory, have long since turned history into narrative art, against the culture of silence that once was.

I cannot help thinking of the Uber driver who picked us up from the airport a few days ago. Two years ago he tried to enter the United States through the scorching desert; of the group of twenty, only five survived to the end, and he was one of the five. In the dim twilight I looked out the window at the lovely silhouette of the mountain city and could not speak. The greatness of a city, in the end, comes down to how it shelters these children (tough as silk thread, fragile as paper) and returns to them the calm after the ordeal.`,
    backgroundZh: `这里是新晋数字游民的乐土。麦德林。各式各样的咖啡馆、共创区空间舒阔，精致装潢，植物稠密葱茏，以热带的蛮力生长，争相展示苍绿碧翠。山中雨歇野田怅望，市民以独特的缆车系统交通，广大坡面延伸向上及于峰峦，万瓦鳞次，民居连绵，阳光下雷鬼顿与街舞节奏贯耳，生活进行如仪。

然而，游览顺序决定了感知的底色。第一天我们就去了13区。当我们跻身13区入口处热闹非凡的商业人潮，导游却说，这里以前无人能进，因为非法游击队就在高处的砖房里盯着，一旦有人进来就将其开枪击毙。2002年"猎户座行动"，政府军大规模进入13区贫民窟对战游击队。这里的房屋大多是私搭乱建在陡峭的山坡上的，层叠错落，于是政府军的直升机直接向屋顶开火，屋顶极薄，子弹轻易穿透，造成大量平民在睡梦中伤亡。

这是麦德林转型史中最冷酷、也最具戏剧张力的一个侧面，资料里全是令人窒息的细节。仅仅三十年前，麦德林的巷战中，毒枭雇佣大批来自贫民窟的青少年，两人一组骑摩托车，后座的枪手使用冲锋枪对目标进行扫射，然后迅速消失在错综复杂的山城小巷中。这种暗杀随时随地发生，红绿灯前、餐馆门口、甚至学校门口，不可预见性造成的社会恐慌远超常规战争。如今令人赞叹的创新特区(Perpetuo Socorro)，几十年前的汽修厂区，由于夜晚无人居住，且拥有现成的工具和密闭的隔音空间，有时会沦为黑帮处理麻烦的地狱。

三十年的时间能发生什么，不能发生什么。从废墟中重塑文明，绝非不可能。正因如此，在麦德林，仅仅只是在宁静的社区里走路，心灵也是极受震撼的。政府将扶梯、缆车、图书馆等资源强力落脚在当年枪声最密的街角，以极大的意志力完成了城市手术。满街壁画作为记忆的武器，早已将历史转化为叙事艺术，对抗曾经的沉默文化。

不由想起几天前从机场接我们的Uber司机，两年前，他尝试经由酷热的沙漠进入美国，二十人的队伍，走到最后竟只幸存五人，他是五人之一。冥冥薄暮，我望着车窗外山城可爱的剪影说不出话，城市的伟大，最终归于其如何庇佑这些坚韧如丝、亦脆弱如纸的赤子，还他们劫后的平静。`,
    noteDate: "March 21, 2026",
    noteDateZh: "2026 年 3 月 21 日",
    title: "Medellín, Colombia",
    titleZh: "麦德林，哥伦比亚",
    city: "Medellín",
    cityZh: "麦德林",
    country: "Colombia",
    countryZh: "哥伦比亚",
    cardImage: "/watercolors/52/card-front-wm-20261219.jpg",
    series: "IV",
    printInCatalog: true,
    showInStorefront: false,
    year: "2026",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "10 × 18 cm",
    dimensionsZh: "10 × 18 厘米",
    description: "Medellín, Colombia.<br />哥伦比亚，麦德林。",
    descriptionZh: "哥伦比亚，麦德林。",
    printInfo: `10 × 15 cm print on matte fine art paper`,
    printInfoZh: "10 × 15 厘米哑光艺术微喷",
    price: 4,
  },
  {
    id: "53",
    title: "Oaxaca, Mexico",
    titleZh: "瓦哈卡，墨西哥",
    city: "Oaxaca",
    cityZh: "瓦哈卡",
    country: "Mexico",
    countryZh: "墨西哥",
    cardImage: "/watercolors/53/card-front-wm-20261219.jpg",
    series: "IV",
    printInCatalog: true,
    showInStorefront: false,
    year: "2023",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "",
    dimensionsZh: "",
    description: "Oaxaca, Mexico.<br />墨西哥，瓦哈卡。",
    descriptionZh: "墨西哥，瓦哈卡。",
    background: `Thanks to the daily drizzle, the city's plants all look fresh and new, and even the climate refugees have a livelier glow. Mexico truly has too many beautiful things, objects, and people; any selective arrangement of paintings, photographs, and sentences can only be a crude dilution and framing. Its refinement is in its bones, grounded and masterful, only it often shows up low-key, within easy reach.`,
    backgroundZh: `受惠于每日小雨，全城植物簇新，气候难民也面色活润起来。墨西哥好看的事、物、人，委实太多，画、照片、文句的选择性编排只能是粗鲁的稀释与框限 —- 它的精致其实是骨子里的、有底蕴的、高超的，只是常常以低调唾手可得之姿出现。`,
    noteDate: "August 3, 2023",
    noteDateZh: "2023 年 8 月 3 日",
    printInfo: `10 × 15 cm print on matte fine art paper`,
    printInfoZh: "10 × 15 厘米哑光艺术微喷",
    price: 4,
  },
  {
    id: "55",
    title: "New York City, United States",
    titleZh: "纽约市，美国",
    city: "New York City",
    cityZh: "纽约市",
    country: "United States",
    countryZh: "美国",
    cardImage: "/watercolors/55/card-front-wm-20261219.jpg",
    series: "IV",
    printInCatalog: true,
    showInStorefront: false,
    year: "2026",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "",
    dimensionsZh: "",
    description: "New York City, USA.<br />纽约市，美国。",
    descriptionZh: "纽约市，美国。",
    background: `An ordinary weekend afternoon. On my way to play taiko, I happened upon a large Orthodox Jewish neighborhood, and on the subway back I talked the whole way with a new drumming partner, an Azerbaijani girl who plays the Turkish version of the zheng, about each other's folk music. Like this, every so often, I am quietly amazed by the feeling of New York as a melting pot. Seeing a way of life, wondering about a way of life, understanding a way of life: all of it seems to happen without my noticing, and it makes me feel I can dare to do a great many things.`,
    backgroundZh: `一个普普通通的周末下午，去玩太鼓的路上偶遇一大片正统犹太教徒居民区，并在回程的地铁上与新结识的打鼓搭档 — 一位弹土耳其版’筝‘的阿塞拜疆姑娘 — 一路交流彼此的民族音乐。如此，不时被纽约文化熔炉的感觉小小惊艳。看见一种生活，好奇一种生活，理解一种生活，仿佛都在不经意间发生了，这让人觉得自己能斗胆去做很多事。`,
    noteDate: "December 7, 2019",
    noteDateZh: "2019 年 12 月 7 日",
    printInfo: `10 × 15 cm print on matte fine art paper`,
    printInfoZh: "10 × 15 厘米哑光艺术微喷",
    price: 4,
  },
  {
    // The Hawaii watercolor: long a book-only plate (ROAD_EXTRA_PLATES in
    // seriesPlates.ts, interleaved into the book's road chapter after #10).
    // She directed it into the shop catalog too (2026-12-06), titled by its
    // place alone, as every work in this series is named (her ruling,
    // 2026-12-06). printInCatalog stays false: the book keeps its own
    // plate, and this record must not add a second one.
    id: "66",
    title: "Hawaii, United States",
    titleZh: "夏威夷，美国",
    cardImage: "/watercolors/66/main-wm-20261219.jpg",
    city: "Hawaii",
    cityZh: "夏威夷",
    country: "United States",
    countryZh: "美国",
    series: "IV",
    printInCatalog: false,
    showInStorefront: false,
    year: "2026",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "15 × 18 cm",
    dimensionsZh: "15 × 18 厘米",
    description: "Hawaii, USA.<br />夏威夷，美国。",
    descriptionZh: "夏威夷，美国。",
    printInfo: `10 × 15 cm print on matte fine art paper`,
    printInfoZh: "10 × 15 厘米哑光艺术微喷",
    price: 4,
  },

  {
    id: "56",

    background: `Inside the Arctic Circle, Norway's Lofoten Islands. Living in the mountains and eating from the sea, it is easy to grow a spacious feeling. We stayed in a rorbu, a cabin in the style of the traditional fishermen's lodgings; opening the door, we faced Lofoten's most breathtaking fjord view: where the glaciers passed, pyramid-shaped peaks rise sheer from the sea, their black-grey bodies Precambrian gneiss, ochre-red fishermen's cabins clustered along the shore, gulls crying in the mix, wind, rain and fog beyond prediction day and night. Our unending wonder at the islands' landscape kept driving us back onto the road, all day, never tiring of it.

Always we could return to the dry pine cabin, watching the peaks rise and roll away into the distance, fading vast at the edge of sight, the sea running fast below, the cabin as if sailing; the stove fire licking lazily at the fish pudding on the pot, crackling softly, that is what Norwegian calls kos, a heartfelt coziness. If someone had asked my wish that night, I would have wished only that tomorrow be just like today. The fullest contentment belongs to a blank, quiet wanting-nothing, roughly this: no need to reach some other shore; here is already a complete place to dwell.`,
    backgroundZh: `北极圈内，挪威罗弗敦群岛。山居海食，很容易生出一种辽阔的心情。我们住在传统渔民宿舍形制的"罗布"木屋，推门即见罗弗敦最摄人心魄的峡湾景象：冰川过处，金字塔形高山削立海中，黑灰山体为前寒武纪片麻岩，赭红渔屋沿海密集展开，鸥声杂沓其间，风雨雾日夜不可捉摸。对群岛景观的惊叹不置驱策我们不断上路，竟日不厌。

总能回到干爽的松木小屋，弥望群峰怎样起伏远引，怎样在视线终点苍茫隐去，脚下海水疾走，木屋仿若航行，炉火温吞地舔食锅上的鱼肉布丁，噼啪细响，便是挪威语里的 kos（窝心的惬意）。那晚若有人问我愿望，我只愿明天仍是今天。极致的满足归于无欲无求的空白与平静，大抵如此 - 不必抵达所谓彼岸，此处已是饱满的居留。`,
    noteDate: "October 8, 2026",
    noteDateZh: "2026 年 10 月 8 日",
    title: "Lofoten Islands, Norway",
    titleZh: "罗弗敦群岛，挪威",
    city: "Lofoten Islands",
    cityZh: "罗弗敦群岛",
    country: "Norway",
    countryZh: "挪威",
    cardImage: "/watercolors/56/card-front-wm-20261219.jpg",
    series: "IV",
    printInCatalog: true,
    showInStorefront: false,
    year: "2026",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "",
    dimensionsZh: "",
    description: "Lofoten Islands, Norway.<br />挪威，罗弗敦群岛。",
    descriptionZh: "挪威，罗弗敦群岛。",
    printInfo: `10 × 15 cm print on matte fine art paper`,
    printInfoZh: "10 × 15 厘米哑光艺术微喷",
    price: 4,
  },
  {
    id: "57",

    background: `Upturned eaves like peaks galloping toward the moon, forever setting off at a run, striking at the void. Winding among the pagoda finials, examining the sculptures covering the buildings' surfaces, the yakshas wear solemn expressions, the monkey god shows all the human feelings. From a roadside Hindu temple comes the murmur of chanting. So the immersion that multimedia art labors so hard to seek is only this: four syllables, forever and ever. Bangkok's temples are like climbing a lush fruit tree; the more you pick, the more you find. Their forms and colors are both ethereal and awakened, displaying an appearance beyond the dust of the world.

A thick nostalgia and an unfamiliar air of prosperity fit together seamlessly. Walking in the hot atmosphere of Bangkok's streets, I let the feeling of this city of pagodas, smoke and clouds, at once strange and illusory, brew in my chest. This may be the place to realize the truth of suffering. Or it may simply, when a person needs rest, take him in with tolerance, and let him receive, amid the kindly smoke and fire of daily life, the gift of forgetting.

Some things will still happen,
only where, and what,
when, and who,
in how many forms, with what intent.
If he could choose,
perhaps he would not become his own enemy.

--
Thai food looks pure and innocent, but take care. Green papaya shreds cover a few plump pieces of drunken crab; one chopstickful down, the heat rushes in at once, mouth and tongue swell, the whole body turns transparent. Street stalls sell tender glutinous rice with skewers rich in sweet meat juices; breakfast is settled for a few dozen cents. Fish sauce egg fried rice softly cradles large shrimp, especially fine. Braised rice noodles, the broth fresh and the noodles supple, a delicacy of the moment.`,
    backgroundZh: `飞檐如奔月的群峰，永恒地起跑，向虚空一击。辗转于塔刹间考究建筑表皮布满的雕塑，夜叉神色俨然，神猴七情六欲。路边印度教寺庙中传来诵咒呢喃之声，原来煞费工事的多媒体艺术索寻的沉浸感也不过是这样，永永远远的四个音节而已。曼谷的寺庙如攀缘茂盛的果树，越摘越见其多，造型与色泽皆空灵颍悟，表彰出尘之象。

浓浓的怀旧情绪与陌生的兴旺气象浑然相契，在曼谷街头热力的气氛里走着，任这佛塔烟云之城亦奇亦幻之感在胸中酝酿。这里也许是证悟苦谛的所在，也许只是在一个人需要休息时，宽容地接纳他，使其在慈眉善目的烟火气中领受遗忘的天赋。

一些事情仍会发生，
只是在何地，是何事，
在何时，是何人，
以多少种形式，带着什么意图。
如果可以选择，
或许他不会成为自己的敌人。

——
泰菜长相清纯，却要留神。青木瓜丝掩着几块肥美的醉蟹，一筷子下去，辣意迅速袭来，口舌肿胀，浑体通透。街边摊卖嫩糯米搭配肉汁甜润的烤串，解决早饭不过几十美分。鱼露蛋炒饭松软地扣住大虾，尤美。卤味米线，汤鲜丝柔，乃一时佳味也。`,
    noteDate: "November 16, 2024",
    noteDateZh: "2024 年 11 月 16 日",
    title: "Chiang Mai, Thailand",
    titleZh: "清迈，泰国",
    city: "Chiang Mai",
    cityZh: "清迈",
    country: "Thailand",
    countryZh: "泰国",
    cardImage: "/watercolors/57/card-front-wm-20261219.jpg",
    series: "IV",
    printInCatalog: true,
    showInStorefront: false,
    year: "2025",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "",
    dimensionsZh: "",
    description: "Chiang Mai, Thailand.<br />泰国，清迈。",
    descriptionZh: "泰国，清迈。",
    printInfo: `10 × 15 cm print on matte fine art paper`,
    printInfoZh: "10 × 15 厘米哑光艺术微喷",
    price: 4,
  },
  {
    id: "58",

    background: `Two leaden legs sprawled on the bed, birdsong in long and short phrases.

Head bowed, watching: the trembling symbiosis of the forest, movement blind in the black, leaf-cutter ants precipitating out of the soil. Looking far, the real turns unreal: waterfalls hammering, mist stirring the dense, dense green; between the traveler's palms, a rimless pool is the fat rain weakening frame by frame.

Pastoral is rainforest is the tropical gaze;
form is emptiness, emptiness is form, pure life is
I try with my exhale
to blow up my inhale.`,
    backgroundZh: `两条铅腿床上瘫，鸟鸣长短句。

俯首观，战栗森林共生体系，黑里盲的动，土里析出剪叶蚁。望远实境虚，瀑布捶，雾搅匝匝密的绿，旅人蕉之间无边泳池是帧帧减弱的肥雨。

田园即是 雨林即是 热带的凝视；
色即是 空即是 纯粹生活是
我试图用我的呼
吹鼓我的吸。`,
    noteDate: "April 9, 2024",
    noteDateZh: "2024 年 4 月 9 日",
    title: "Quepos, Costa Rica",
    titleZh: "克波斯，哥斯达黎加",
    searchKeywords: "Manuel Antonio National Park Manuel Antonio",
    searchKeywordsZh: "曼努埃尔安东尼奥国家公园 曼努埃尔安东尼奥",
    city: "Quepos",
    cityZh: "克波斯",
    country: "Costa Rica",
    countryZh: "哥斯达黎加",
    cardImage: "/watercolors/58/card-front-wm-20261219.jpg",
    series: "IV",
    printInCatalog: true,
    showInStorefront: false,
    year: "2024",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "",
    dimensionsZh: "",
    description: "Manuel Antonio National Park, Costa Rica.<br />哥斯达黎加，曼努埃尔安东尼奥国家公园。",
    descriptionZh: "哥斯达黎加，曼努埃尔安东尼奥国家公园。",
    printInfo: `10 × 15 cm print on matte fine art paper`,
    printInfoZh: "10 × 15 厘米哑光艺术微喷",
    price: 4,
  },
  {
    id: "59",
    title: "Mexico City, Mexico",
    titleZh: "墨西哥城，墨西哥",
    city: "Mexico City",
    cityZh: "墨西哥城",
    country: "Mexico",
    countryZh: "墨西哥",
    cardImage: "/watercolors/59/card-front-wm-20261219.jpg",
    series: "IV",
    printInCatalog: true,
    showInStorefront: false,
    year: "2026",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "",
    dimensionsZh: "",
    description: "Mexico City, Mexico.<br />墨西哥，墨西哥城。",
    descriptionZh: "墨西哥，墨西哥城。",
    background: `Thanks to the daily drizzle, the city's plants all look fresh and new, and even the climate refugees have a livelier glow. Mexico truly has too many beautiful things, objects, and people; any selective arrangement of paintings, photographs, and sentences can only be a crude dilution and framing. Its refinement is in its bones, grounded and masterful, only it often shows up low-key, within easy reach.`,
    backgroundZh: `受惠于每日小雨，全城植物簇新，气候难民也面色活润起来。墨西哥好看的事、物、人，委实太多，画、照片、文句的选择性编排只能是粗鲁的稀释与框限 —- 它的精致其实是骨子里的、有底蕴的、高超的，只是常常以低调唾手可得之姿出现。`,
    noteDate: "August 3, 2023",
    noteDateZh: "2023 年 8 月 3 日",
    printInfo: `10 × 15 cm print on matte fine art paper`,
    printInfoZh: "10 × 15 厘米哑光艺术微喷",
    price: 4,
  },
  {
    id: "60",
    title: "Beijing, China",
    titleZh: "北京，中国",
    city: "Beijing",
    cityZh: "北京",
    country: "China",
    countryZh: "中国",
    cardImage: "/watercolors/60/card-front-wm-20261219.jpg",
    series: "IV",
    printInCatalog: true,
    showInStorefront: false,
    year: "2025",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "9 × 15 cm",
    dimensionsZh: "9 × 15 厘米",
    description: "Beijing, China.<br />中国，北京。",
    descriptionZh: "中国，北京。",
    background: `Back in Beijing, I spent a few days living in seclusion in the midst of the human world. Postmodern culture, once meaning has dissolved, no longer tries to rebuild it. As Liang Qichao said of the mood of the Wei and Jin dynasties, this is dangerous: 'for once you have seen through everything, you still cannot find anywhere for the heart to settle and life to stand, and nine times out of ten you drift into decadence.' Whether it is the infinite universe or the sacred in religion, the predicament and absurdity that arise when an authority higher than an individual life presses down on a finite one are bound to accompany humanity through its whole course. A person whose self has awakened still has to look for a way out, even if only at the level of poetry. For me, playing with things for no purpose, trying out different instruments, is one of my ways of working through the crisis. Along the way I happened to meet the guqin. Honestly, it was the first time I had seen an instrument like it. What made me curious was not only its physical character, a deep sound with a long, slow resonance, or the fingertip craft of gou, ti, mo, tiao, yin, nao, dun and cuo, but also the unforced ease of the people who play it, unlike anyone else. Truth be told, I have been indifferent to classical Chinese culture and know little of it; my interest is recent (which of course has to do with how out of touch I am with life in China. Back here, talking with friends, I felt even more that distance makes beauty is a truth that never fails). Yet weariness with the world has flourished since the time of Confucius, and the anxiety of the crisis of existence was sung ten thousand times in ancient China. Searching here, I might find a useful way through.`,
    backgroundZh: `回北京过了几天结庐人境的日子。后现代的文化，意义消解之后不再试图重建，可如梁启超（评两晋时风时）所言，是危险的，’因为万事看破了，实际上仍找不出个安心立命所在，十有八九便趋于颓废’ 。不论无限的宇宙还是宗教神圣，高于人的个体生命的权威之于有限人生的压迫所产生的困境与背谬注定要伴随人类的全部进程。个性觉醒了的人终归也还要寻找解脱方式，哪怕只是诗意层面上的。对我而言，进行无所为而为的玩索，比如体验不同的乐器，是化解危机的努力之一。这过程中刚好碰到古琴，老实讲，还是第一次见到这样的乐器：引人好奇的不仅是其本身音色深沉、余音悠远的物理特性，或者勾踢抹挑、吟猱顿挫的指尖功夫，更包括琴人身上异于旁人的洒落气质。说起来，我对于中国古典文化其实冷漠而无知，产生兴趣还算最近的事（这当然跟我与国内实况脱节有关 — 回国和朋友聊聊，更觉距离产生美是颠扑不破的真理）。然而厌世主义自孔子时代便有盛行，存在危机的焦虑在中国古代也早被吟咏了万遍，在这里寻寻或许能发现有用的解决之道。`,
    noteDate: "June 29, 2019",
    noteDateZh: "2019 年 6 月 29 日",
    printInfo: `10 × 15 cm print on matte fine art paper`,
    printInfoZh: "10 × 15 厘米哑光艺术微喷",
    price: 4,
  },

  // 残留

  

{
    id: "24",
     title: "Lunch Residuals No. 4: Half a Birthday Cake",
    titleZh: "午餐残留 其四：半块生日蛋糕",
    // Sole image: the painting scan, invisible-watermarked. Her edited
    // cover (cover-wm-20261220.jpg, upper knife darkened, 2026-12-20)
    // looked like a duplicate beside the scan; she said delete it
    // 2026-12-22, so no surface references it. File kept in the repo.
    cardImage: "/watercolors/24/main-wm-20261219.jpg",
    series: "I",
    printInCatalog: true,
    showInStorefront: true,
    year: "2026",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "",
    dimensionsZh: "",
    description: "",
    descriptionZh: "",
    framed: true,
    // Gallery shows the painting only: 1.jpg is the black Residuals series
    // cover card, removed from this page at her direction (2026-12-06).
    hiddenGalleryImages: ["1.jpg"],
  },
{
    // Relaunched 2026-12-19 at her direction, renamed to the Lunch
    // Residuals naming (kitchen scraps): 4x6 postcard only at $4, no
    // original, no other sizes. Main image from her original photo,
    // black bars cropped, then invisible-watermarked (2026-12-19).
    // Hidden from the shop entirely later the same day (her call,
    // 2026-12-19): no catalog, grid, search, featured or count, and
    // the detail page redirects to the catalog like other hidden
    // records. Data and image files stay. printInCatalog stays true,
    // so the book keeps its plate (the book build does not exclude
    // shop-hidden works; only the combined print catalog does).
    hidden: true,
    id: "5",
    title: "Lunch Residuals No. 9: Kitchen Scraps",
    titleZh: "午餐残留其九：厨余",
    searchKeywords: "Residuals No.12 Residuals No. 12",
    series: "I",
    includeInArtbox: false,
    printInCatalog: true,
    showInStorefront: false,
    year: "2026",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "",
    dimensionsZh: "",
    description: "",
    descriptionZh: "",
    // Hero / catalog card: sharpened close crop, her final pick
    // (2026-12-19), invisible-watermarked.
    cardImage: "/watercolors/05/residuals12-detail-wm-20261219.jpg",
    hiddenGalleryImages: ["main.jpg"],
    // Full 4x6 postcard crop, second in gallery.
    extraGalleryImages: ["/watercolors/05/residuals12-main-wm-20261219.jpg"],
    postcard: true,
    printInfo: "10 × 15 cm giclée postcard, printed on matte art paper",
    printInfoZh: "10 × 15 厘米艺术微喷明信片，哑光艺术纸印制",
    price: 4,
  },
  {
    id: "25",
    // Hidden 2026-12-07 (her call): this piece sells only as the
    // residuals-25-original product listing ($100); the watercolor
    // page for it is retired.
    hidden: true,
     title: "Residuals #25",
    titleZh: "残留 其二十五",
    series: "I",
    includeInArtbox: false,
    printInCatalog: false,
    showInStorefront: false,
    year: "2026",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "13 × 18 cm",
    dimensionsZh: "13 × 18 厘米",
    description: "",
    descriptionZh: "",
    printInfo: `13 × 18 cm framed print, white frame, matted to 10 × 15 cm`,
    printInfoZh: "13 × 18 厘米装裱印刷品，白色画框，10 × 15 厘米裱装",
    availabilityText: `original art is available, framed, white frame, 13 × 18 cm`,
    availabilityTextZh: "原作现售，已装裱，白色画框，13 × 18 厘米",
    price: 25,
    paylink: PRINT_FRAMED_PAYLINK,
    framed: true,
    noPrintChip: true,
  },
  {
    id: "6",
    hidden: true,
    hiddenGalleryImages: ["1.jpg"],
 title: "Residuals #6",
    titleZh: "残留 其六",
    series: "I",
    includeInArtbox: false,
    printInCatalog: false,
    printInCatalogImage: "1",
    showInStorefront: false,
    year: "2025",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "",
    dimensionsZh: "",
    description: "",
    descriptionZh: "",
  }, {
    id: "1",
    title: "Breakfast Residuals No. 1",
    shopTitle: "Breakfast Residuals No. 1 Original",
    shopTitleZh: "早餐残留 其一 原作",
    searchKeywords: "Breakfast Residuals No. 1",
    searchKeywordsZh: "早餐残留 其一",
    highlight: true,
    titleZh: "早餐残留 其一",
    cardImage: "/watercolors/01/cover-wall-20261208.webp",
    // Her report (2026-12-17): duplicate images in this gallery. The
    // cover photo and numbered 3.jpg are the same wall shot (frame and
    // wall label, same framing); the gallery dedupe only catches the
    // same URL, so 3.jpg hides behind the cover. File stays in place.
    hiddenGalleryImages: ["3.jpg"],
    series: "I",
    printInCatalog: true,
    showInStorefront: true,
    year: "2026",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "23 × 31 cm",
    dimensionsZh: "23 × 31 厘米",
    description: `Longlisted for <a href="https://www.royalwatercoloursociety.co.uk/competition/" target="_blank" rel="noreferrer">RWS Open 2027</a>, Royal Watercolour Society, London, UK. Exhibited in <a href="https://apsarastudio.co.uk/project-space/programme/forms-before-dissolving/" target="_blank" rel="noreferrer">Forms Before Dissolving</a>, Apsara Studio Gallery, London UK, 2026.`,
    descriptionZh: `入选英国伦敦 Royal Watercolour Society《<a href="https://www.royalwatercoloursociety.co.uk/competition/" target="_blank" rel="noreferrer">RWS Open 2027</a>》长名单。曾在英国伦敦 Apsara Studio Gallery 的《<a href="https://apsarastudio.co.uk/project-space/programme/forms-before-dissolving/" target="_blank" rel="noreferrer">Forms Before Dissolving</a>》展览中展出（2026）。`,
    // Provenance block in the After Hours Altar format (her call,
    // 2026-12-16): exhibition sentence, Maria Hill excerpt in
    // italic, attribution only at the end. Excerpt and attribution
    // wording verbatim from RESIDUALS_HILL_REVIEW (bookSeries.ts),
    // as printed in the book; dates from exhibitions.ts.
    contextHtml: `<p>Longlisted for <a href="https://www.royalwatercoloursociety.co.uk/competition/" target="_blank" rel="noreferrer">RWS Open 2027</a>, Royal Watercolour Society, London, UK.</p><p>Exhibited in <a href="https://apsarastudio.co.uk/project-space/programme/forms-before-dissolving/" target="_blank" rel="noreferrer">Forms Before Dissolving</a>, Apsara Studio Gallery, London, UK, May 2026.</p><blockquote style="font-style:italic"><p>Chun Wang’s <em>Breakfast Residuals</em> focuses on the minutest remnants of daily life: stains left after breakfast, and marks on tableware and tabletops. These ostensibly insignificant leftovers are transformed by the artist into physical evidence of the passage of time. Through an intensely quiet act of observation, the work allows ‘what remains after disappearance’ to reveal itself step by step.</p></blockquote><p>Excerpted from: <a href="https://artistweekly.com/forms-before-dissolving-an-exhibition-on-perceptual-structures/" target="_blank" rel="noreferrer">Maria Hill, ‘Forms Before Dissolving: An Exhibition on Perceptual Structures,’ Artist Weekly, May 29, 2026</a>.</p>`,
    contextHtmlZh: `<p>入选英国伦敦 Royal Watercolour Society《<a href="https://www.royalwatercoloursociety.co.uk/competition/" target="_blank" rel="noreferrer">RWS Open 2027</a>》长名单。</p><p>曾在英国伦敦 Apsara Studio Gallery 的《<a href="https://apsarastudio.co.uk/project-space/programme/forms-before-dissolving/" target="_blank" rel="noreferrer">Forms Before Dissolving</a>》展览中展出（2026 年 5 月）。</p><blockquote style="font-style:italic"><p>《早餐残留》关注的是日常生活中最细小的残留：早餐过后留下的污渍，餐具和桌面上的痕迹。这些看似微不足道的残余，被艺术家转化成了时间流逝的实物证据。凭借一种极为安静的观察，这件作品让「消失之后还剩下的东西」一步步显现出来。</p></blockquote><p>节选自：<a href="https://artistweekly.com/forms-before-dissolving-an-exhibition-on-perceptual-structures/" target="_blank" rel="noreferrer">Maria Hill《Forms Before Dissolving: An Exhibition on Perceptual Structures》，Artist Weekly，2026年5月29日</a>。</p>`,
    soldOutOptions: ["framed-original"], // Framed original sold to Chen Gong (PayPal $185 order, 2026-12-05).
    // Her call (2026-12-24, overriding the same-day restore): SOLD
    // stays, price $100 -> $300.
    // Her call (2026-12-07): the print splits off into its own listing
    // (product breakfast-residuals-no-1-print, same 23 x 30 cm print at
    // $10 on the same paylink). This page keeps only the framed original
    // (already sold), so the priceLabel pair and its paylink go,
    // replaced by the single explicit option; noPrintChip drops the
    // Fine Art Prints chip.
    purchaseOptions: [
      { key: "framed-original", labelEn: "Framed original 20 × 28 cm", labelZh: "原作（已装裱）20 × 28 厘米", price: 300 },
    ],
    originalArt: true,
    noPrintChip: true,
    framedDimensions: "20 × 28 cm",
    framedDimensionsZh: "20 × 28 厘米",
    framed: true,
    instagramPost: "https://www.instagram.com/p/DX92uGmOLEm/",
    // IG post goes last on this page, after the 参展信息 block
    // (her call, 2026-12-17).
    instagramLast: true,
  },
  

  {
    id: "8",
     // Her call (2026-12-12): English subtitle Lanzhou Lamian
     // becomes Lanzhou Pulled Noodles. Chinese title unchanged.
     title: "Lunch Residuals No. 3: Lanzhou Pulled Noodles",
    titleZh: "午餐残留 其三：兰州拉面",
    searchKeywords: "Lanzhou Lamian",
    // Her call (2026-12-17): remove this close crop from the gallery.
    // main.jpg and 1.jpg are the same crop, so the gallery showed it
    // twice; 1.jpg hides and main.jpg stays as the cover. File stays.
    hiddenGalleryImages: ["1.jpg"],
   series: "I",
    printInCatalog: true,
    showInStorefront: false,
    year: "2025",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "",
    dimensionsZh: "",
    description: "",
    descriptionZh: "",
  },
  {
    id: "10",
    hidden: true,
    title: "Residuals #6",
    titleZh: "残留 其六",
   series: "I",
    printInCatalog: false,
    printInCatalogImage: "1",
    showInStorefront: false,
    year: "2026",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "",
    dimensionsZh: "",
    description: "",
    descriptionZh: "",
  },
  
 
  {
    id: "3",
     title: "Breakfast Residuals No. 3",
    highlight: true,
    titleZh: "早餐残留 其三",
    series: "I",
    printInCatalog: true,
    showInStorefront: true,
    // Her call (2026-12-12): the unframed painting photo she sent is the
    // cover, and the white frame standing photo (3.jpg) comes off this
    // page. Later the same evening she sent a wider crop of the same
    // painting, signature showing, as the cover instead
    // (cover-20261212b.webp); the earlier portrait cover and main.jpg
    // are the same content, so both hide behind it instead of showing
    // twice. Files stay in place, the book keeps main.jpg.
    // Her call (2026-12-18): the framed photo she sent that day
    // (white frame on the magenta cloth, certificate at the side,
    // 6.jpg) replaces the earlier framed print photo of the same
    // scene everywhere it appeared, and she then made it the
    // listing cover itself. The unframed painting photo that used
    // to lead (cover-20261212b.webp) stays in the gallery right
    // after it. The cardImage points at the watermarked copy of
    // 6.jpg (cover-wm-20261219.jpg, renamed in the 2026-12-19
    // batch), so grid and gallery lead with the same file. The old 5.jpg and the hidden older 1.jpg are
    // removed so the old scene shows nowhere. Caption, her
    // correction the same day: framed giclee print.
    // Her call (2026-12-20): same framed photo cropped vertical 3:4
    // for the grid, watermarked cover-vertical-wm-20261220.jpg; the
    // earlier taller crop of the same photo hides behind it.
    cardImage: "/watercolors/03/cover-vertical-wm-20261220.jpg",
    extraGalleryImages: ["/watercolors/03/cover-20261212b-wm-20261219.jpg"],
    hiddenGalleryImages: ["main.jpg", "3.jpg", "cover-20261212.webp"],
    imageCaptions: {
      "cover-vertical-wm-20261220.jpg": { en: "Framed giclée print (frame included)", zh: "装框微喷（含框）" },
    },
    year: "2025",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "",
    dimensionsZh: "",
    description: "",
    descriptionZh: "",
    framed: true,
    printInfo: "20 × 20 cm square fine art print",
    printInfoZh: "20 × 20 厘米方形艺术微喷印刷品",
    // Her two offers, in her order (2026-12-12): square print 8x8 in
    // $10, framed 4x6 in print $15, raised to $25 her call
    // 2026-12-18. All other options removed the same
    // evening. Chinese labels are Beignet drafts awaiting her review.
    purchaseOptions: [
      { key: "print-square-8x8", labelEn: "20 × 20 cm square fine art print", labelZh: "20 × 20 厘米方形艺术微喷印刷品", price: 10 },
      { key: "framed-print-4x6", labelEn: "10 × 15 cm framed art print", labelZh: "10 × 15 厘米装框艺术微喷印刷品", price: 25 },
    ],
    // Her call (2026-12-18): the framed 4x6 print is the option
    // selected when the page opens.
    defaultPurchaseOptionKey: "framed-print-4x6",
  },
  {
    id: "2",
    // Hidden from the shop entirely (her call, 2026-12-18): no
    // catalog, grid, search, featured or count, and the detail page
    // redirects to the catalog like other hidden records. Data and
    // image files stay. printInCatalog stays true, so the book
    // keeps its plate (the book build does not exclude shop-hidden
    // works; only the combined print catalog does).
    hidden: true,
    title: "Lunch Residuals No. 2: Lingering Hot Pot",
    titleZh: "午餐残留 其二：火锅余韵",
    series: "I",
    includeInArtbox: false,
    printInCatalog: true,
    showInStorefront: false,
    cardImage: "/watercolors/02/1.jpg",
    year: "2026",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "",
    dimensionsZh: "",
    description:
      "",
    descriptionZh:
      "",
    price: 10,
    priceLabel: "$10 / $75",
    paylink: PRINT_9X12_PAYLINK,
    printInfo: `Also available as framed print 20 × 25 cm, $10`,
    printInfoZh: `亦提供20 × 25 厘米装裱印刷品，$10`,
    printPrice: 75,
    framedDimensions: "13 × 18 cm",
    framedDimensionsZh: "13 × 18 厘米",
    framed: true,
  },
 {
    id: "7",
    title: "Breakfast Residuals No. 2: Three Pieces of Fermented Tofu",
    highlight: true,
    titleZh: "早餐残留 其二：三块腐乳",
    searchKeywords: "fermented tofu three pieces of fermented tofu",
    searchKeywordsZh: "腐乳 三块腐乳",
    // Her call (2026-12-14): the unframed original photo she sent is
    // the second gallery image. It is the same content as 4.jpg, so
    // 4.jpg hides instead of showing twice. File stays in place.
    extraGalleryImages: [
      "/watercolors/07/original-20261214.jpg",
      "/watercolors/07/detail-bottom-20261217.webp",
      "/watercolors/07/detail-top-20261217.webp",
      "/watercolors/07/hand-held-20261217.webp",
      "/watercolors/07/framed-certificate-20261217.webp",
    ],
    hiddenGalleryImages: ["4.jpg"],
    imageCaptions: {
      "original-20261214.jpg": { en: "The original watercolor", zh: "水彩原作" },
    },
    series: "I",
    printInCatalog: false,
    showInStorefront: true,
    year: "2025",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "",
    dimensionsZh: "",
    description: "",
    descriptionZh: "",
    background: `In painting food from life, rather than painting the whole container, I prefer to pull my gaze in without limit, staring at those local blocks of color, and let them be the subject of the picture. Freed from the container, the flowing shape of the fermented tofu shows itself. The miniature world made of Indian red and lemon yellow is itself a visual pleasure.`,
    backgroundZh: `在食物写生中，比起画出完整的容器，我更偏好把视线无限拉近，去盯着那些局部的色块看，并且让它们作为画面主体。没有了容器的束缚，腐乳流淌的外型得以彰显。印度红和柠檬黄构成的微型世界，本身就是一种视觉享受。`,
    soldOutOptions: ["framed-original"], // Framed original sold to Chen Gong (PayPal $185 order, 2026-12-05).
    // Her call (2026-12-07): the print option comes off this page. The
    // framed original (already sold) is the only offer left, so the
    // priceLabel pair and its paylink go, replaced by the single
    // explicit option; noPrintChip drops the Fine Art Prints chip.
    purchaseOptions: [
      { key: "framed-original", labelEn: "Framed original 20 × 28 cm", labelZh: "原作（已装裱）20 × 28 厘米", price: 90 },
    ],
    originalArt: true,
    noPrintChip: true,
    framedDimensions: "20 × 28 cm",
    framedDimensionsZh: "20 × 28 厘米",
  },

{
    id: "13",
     // Her call (2026-12-12): this work is Lunch Residuals No. 6.
     title: "Lunch Residuals No. 6: Three Oils",
    titleZh: "午餐残留 其六：三种油",
    searchKeywords: "Oil, Vinegar, Soup",
    searchKeywordsZh: "油、醋、汤 三瓶油",
    series: "I",
    printInCatalog: false,
    showInStorefront: true,
    year: "2025",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "",
    dimensionsZh: "",
    description: "",
    descriptionZh: "",
    background: `Painting from life can also be abstract. When we gaze at this sense of distance and uncertainty, the essence of communication may slowly surface.`,
    backgroundZh: `写生也可以抽象。当我们凝视这种距离感和不确定感的时候，交流的本质也许就会慢慢浮现出来。`,
    // Her call (2026-12-17): do not sell the original. The framed
    // original option added 2026-12-07 comes off; the 23 × 30 cm
    // print at $10 is the only option left.
    price: 10,
  },

{
    id: "26",
     title: "Lunch Residuals No. 5: Thousand-Year Egg",
    titleZh: "午餐残留 其五：皮蛋",
    searchKeywords: "egg fossil preserved egg",
    searchKeywordsZh: "蛋的化石",
    series: "I",
    includeInArtbox: false,
    printInCatalog: false,
    showInStorefront: false,
    year: "2026",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "23 × 31 cm",
    dimensionsZh: "23 × 31 厘米",
    description: "",
    descriptionZh: "",
    price: 100,
    // Her call (2026-12-12): this original is framed (Black Mirrors is
    // not). Frame size is not on record, so the label names no size.
    purchaseOptions: [
      { key: "framed-original", labelEn: "Framed original", labelZh: "装框原作", price: 100 },
    ],
    originalArt: true,
    noPrintChip: true,
    framed: true,
    printInfo: "Framed original",
    printInfoZh: "装框原作",
    // Her call (2026-12-18): not for sale. Listing stays in the
    // Residuals catalog, no purchase entry anywhere.
    notForSale: true,
  },

{
    id: "27",
     title: "Residuals #9",
    titleZh: "残留 其九",
    series: "I",
    includeInArtbox: false,
    printInCatalog: false,
    showInStorefront: false,
    hidden: true,
    year: "2026",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "",
    dimensionsZh: "",
    description: "",
    descriptionZh: "",
  },
  
  {
    id: "54",
    // Her call (2026-12-06): this work sells as a 4x6 print only, at
    // the site-wide $4 for a single 4x6 print; every other offer is off.
    purchaseOptions: [
      { key: "framed-print", labelEn: "16 × 25 cm framed art print, light wood frame with wide white mat", labelZh: "16 × 25 厘米装框艺术微喷印刷品，浅木框，宽白边", price: 40 },
    ],
    cardImage: "/watercolors/54/cover-framed-20261212.webp",
    price: 40,
    printInfo: "16 × 25 cm framed art print, light wood frame with wide white mat",
    printInfoZh: "16 × 25 厘米装框艺术微喷印刷品，浅木框，宽白边",
    frameInfo: "Light wood frame with wide white mat, 16 × 25 cm.",
    frameInfoZh: "浅木框，宽白边，16 × 25 厘米。",
    title: "Lunch Residuals No. 1",
    titleZh: "午餐残留 其一",
    series: "I",
    printInCatalog: true,
    showInStorefront: true,
    highlight: true,
    pinFirst: true,
    year: "2026",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "9 × 16 cm",
    dimensionsZh: "9 × 16 厘米",
    description: "",
    descriptionZh: "",
  },

  {
    id: "69",
    // Her calls (2026-12-12): Lunch Residuals No. 7, original only, no
    // print, and the single offer is the floating frame, sized like
    // the shop's other floating frame (Still Things #8, 13 × 18 cm).
    // Price $90, set by her.
    title: "Lunch Residuals No. 7: Lingering Hot Pot",
    titleZh: "午餐残留 其七：火锅余韵",
    searchKeywords: "Lunch Residuals No. 7 lingering hot pot",
    searchKeywordsZh: "午餐残留 其七 火锅余韵",
    series: "I",
    includeInArtbox: false,
    printInCatalog: true,
    showInStorefront: true,
    // Her order (2026-12-17): the bowl detail with the red seal is the
    // cover, the framed photo on grey fabric second, then the rest.
    cardImage: "/watercolors/69/detail.webp",
    extraGalleryImages: [
      "/watercolors/69/framed-fabric.webp",
      "/watercolors/69/framed-angle.webp",
      "/watercolors/69/framed-topdown.webp",
    ],
    printInCatalogImage: "detail.webp",
    year: "2026",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "13 × 18 cm",
    dimensionsZh: "13 × 18 厘米",
    description: "",
    descriptionZh: "",
    purchaseOptions: [
      { key: "framed-original-floating", labelEn: "Framed original 13 × 18 cm, floating frame", labelZh: "原作（已装裱）13 × 18 厘米，悬浮框", price: 90 },
    ],
    originalArt: true,
    noPrintChip: true,
    framed: true,
    framedDimensions: "13 × 18 cm",
    framedDimensionsZh: "13 × 18 厘米",
    availabilityText: "Original art, floating frame",
    availabilityTextZh: "原作，悬浮框",
  },

  {
    id: "70",
    // Her calls (2026-12-17): Lunch Residuals No. 8, original only, no
    // print, single floating frame offer, 13 × 18 cm like all her
    // floating frames. Price $90, set by her.
    title: "Lunch Residuals No. 8: A Measuring Cup of Sun-Dried Tomatoes",
    titleZh: "午餐残留 其八：一量杯晒干番茄",
    searchKeywords: "Lunch Residuals No. 8 measuring cup sun-dried tomatoes Sun Tom",
    searchKeywordsZh: "午餐残留 其八 量杯 晒干番茄",
    series: "I",
    includeInArtbox: false,
    printInCatalog: true,
    showInStorefront: true,
    // Her order (2026-12-17): the framed work with the red dog is the
    // cover, then the previous cover, close crop, hand, leaning.
    cardImage: "/watercolors/70/red-dog.webp",
    extraGalleryImages: [
      "/watercolors/70/detail.webp",
      "/watercolors/70/hand.webp",
      "/watercolors/70/leather.webp",
    ],
    printInCatalogImage: "red-dog.webp",
    year: "2026",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "13 × 18 cm",
    dimensionsZh: "13 × 18 厘米",
    description: "",
    descriptionZh: "",
    purchaseOptions: [
      { key: "framed-original-floating", labelEn: "Framed original 13 × 18 cm, floating frame", labelZh: "原作（已装裱）13 × 18 厘米，悬浮框", price: 90 },
    ],
    originalArt: true,
    noPrintChip: true,
    framed: true,
    framedDimensions: "13 × 18 cm",
    framedDimensionsZh: "13 × 18 厘米",
    availabilityText: "Original art, floating frame",
    availabilityTextZh: "原作，悬浮框",
  },

  // 静物

  {
    id: "43",
    title: "Still Things #14",
    titleZh: "静物 其十四",
    highlight: true,
    series: "II",
    includeInArtbox: false,
    printInCatalog: true,
    showInStorefront: true,
    year: "2026",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "",
    dimensionsZh: "",
    description: "",
    descriptionZh: "",
    postcard: true,
    printInfo: "10 × 15 cm giclée postcard, printed on matte art paper",
    printInfoZh: "10 × 15 厘米艺术微喷明信片，哑光艺术纸印制",
    price: 4,
    priceLabel: "$4 / $10",
    printPrice: 10,
    printOnlyOptions: true,
    printOptionLabel: "10 × 15 cm giclée postcard, printed on matte art paper",
    printOptionLabelZh: "10 × 15 厘米艺术微喷明信片，哑光艺术纸印制",
  },

{
    id: "9",
    title: "Still Things #7",
    titleZh: "静物 其七",
    hidden: true,
    series: "II",
    printInCatalog: false,
    showInStorefront: false,
    year: "2025",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "",
    dimensionsZh: "",
    description: "",
    descriptionZh: "",
  },

  {
    id: "20",
    title: "Still Things",
    titleZh: "静物 其十四",
    hidden: true,
    series: "II",
    printInCatalog: false,
    showInStorefront: false,
    year: "2025",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "",
    dimensionsZh: "",
    description: "",
    descriptionZh: "",
  },

  {
    id: "21",
    title: "Still Things #15",
    titleZh: "静物 其十五",
    hidden: true,
    series: "II",
    includeInArtbox: false,
    printInCatalog: false,
    showInStorefront: false,
    year: "2025",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "",
    dimensionsZh: "",
    description: "",
    descriptionZh: "",
  },

  {
    id: "22",
    title: "Still Things #16",
    titleZh: "静物 其十六",
    hidden: true,
    series: "II",
    printInCatalog: false,
    showInStorefront: false,
    year: "2025",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "",
    dimensionsZh: "",
    description: "",
    descriptionZh: "",
  },
  
  {
    id: "11",
    title: "Still Things #7",
    titleZh: "静物 其七",
    hidden: true,
    series: "II",
    printInCatalog: false,
    showInStorefront: false,
    year: "2025",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "",
    dimensionsZh: "",
    description: "",
    descriptionZh: "",
  },


  {
    id: "14",
    title: "Still Things #8",
    highlight: true,
    titleZh: "静物 其八",
    series: "II",
    printInCatalog: true,
    showInStorefront: true,
    year: "2026",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "",
    dimensionsZh: "",
    description: "",
    descriptionZh: "",
    price: 10,
    priceLabel: "$10 / $100",
    printPrice: 100,
    printInfo: `Framed original 13 × 18 cm`,
    printInfoZh: "原作（已装裱）13 × 18 厘米",
    originalArt: true,
    framed: true,
    framedDimensions: "13 × 18 cm",
    framedDimensionsZh: "13 × 18 厘米",
    // Her call, 2026-12-09: the framed original gains a second frame
    // option, a floating frame at the same size and the same price.
    // The explicit list reproduces the two offers the price label
    // already made (print, framed original) and adds the third.
    purchaseOptions: [
      { key: "print-9x12", labelEn: '23 × 30 cm fine art print', labelZh: "23 × 30 厘米艺术微喷印刷品", price: 10 },
      { key: "framed-original", labelEn: "Framed original 13 × 18 cm", labelZh: "原作（已装裱）13 × 18 厘米", price: 80 },
      { key: "framed-original-floating", labelEn: "Framed original 13 × 18 cm, floating frame", labelZh: "原作（已装裱）13 × 18 厘米，悬浮框", price: 80 },
    ],
    imageCaptions: {
      "main.jpg": { en: "The original watercolor", zh: "水彩原作" },
      "1.jpg": { en: "Framed original, white frame (frame included)", zh: "原作（已装裱），白框（含框）" },
      "2.jpg": { en: "Framed original, floating frame (frame included)", zh: "原作（已装裱），悬浮框（含框）" },
    },
  },
  // Added 2026-12-04 on her call: a Still Things collage piece sold as a
  // standalone 4 x 6 print at $4. printInCatalog false keeps it out of
  // the book.
  {
    id: "65",
    title: "Still Things #18",
    titleZh: "静物 其十八",
    series: "II",
    printInCatalog: false,
    showInStorefront: true,
    year: "2026",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "",
    dimensionsZh: "",
    description: "",
    descriptionZh: "",
    postcard: true,
    printInfo: "10 × 15 cm giclée postcard, printed on matte art paper",
    printInfoZh: "10 × 15 厘米艺术微喷明信片，哑光艺术纸印制",
    price: 4,
  },
{
    id: "12",
    title: "Still Things #7",
    titleZh: "静物 其七",
    series: "II",
    printInCatalog: false,
    showInStorefront: true,
    year: "2025",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "",
    dimensionsZh: "",
    description: "",
    descriptionZh: "",
    soldOut: true,
    // Sold original (her confirmation, 2026-12-22): label SOLD / 已售.
    soldOriginal: true,
  },

  {
    id: "15",
    title: "Still Things #9",
    titleZh: "静物 其九",
    hidden: true,
    series: "II",
    printInCatalog: false,
    showInStorefront: false,
    year: "2025",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "",
    dimensionsZh: "",
    description: "",
    descriptionZh: "",
  },

  {
    id: "16",
    // Hidden from the shop entirely (her call, 2026-12-18): no
    // catalog, grid, search, featured or count, and the detail page
    // redirects to the catalog like other hidden records. Data and
    // image files stay, and the book keeps its plate (the book build
    // does not exclude shop-hidden works).
    hidden: true,
    title: "Two Guitars",
    titleZh: "双吉他",
    cardImage: "/watercolors/16/cover-framed-20261206.jpg",
    hiddenGalleryImages: ["1.jpg"],
    series: "II",
    printInCatalog: false,
    showInStorefront: false,
    year: "2025",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "20 × 25 cm",
    dimensionsZh: "20 × 25 厘米",
    framed: true,
    description: "",
    descriptionZh: "",
    price: 120,
    originalArt: true,
    noPrintChip: true,
    printInfo: "Set of 2 original watercolor paintings, framed together in one frame, 20 × 25 cm",
    printInfoZh: "一组两幅水彩原作，同框装裱，20 × 25 厘米",
  },

  {
    id: "17",
    title: "Still Things #11",
    titleZh: "静物 其十一",
    series: "II",
    hidden: true,
    mergedInto: "16",
    printInCatalog: false,
    showInStorefront: false,
    year: "2025",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "",
    dimensionsZh: "",
    description: "",
    descriptionZh: "",
  },
  
    {
    id: "18",
    title: "Rest Stop No. 1",
    titleZh: "歇脚 其一",
    series: "IV",
    city: "Tokyo",
    cityZh: "东京",
    country: "Japan",
    countryZh: "日本",
    keepTitleOnCard: true,
    postcardPrice: 4,
    printInCatalog: false,
    showInStorefront: false,
    // Hidden from the shop entirely (her call, 2026-12-06): no grid, no
    // catalog, the detail page redirects to the catalog index. Data is
    // kept; the work was never in the book (printInCatalog false).
    hidden: true,
    year: "2025",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "",
    dimensionsZh: "",
    description: "Painted in Tokyo, Japan, in our temporary Airbnb.",
    descriptionZh: "在日本东京暂住的 Airbnb 里画的。",
  },

  {
    id: "19",
    title: "Rest Stop No. 2",
    titleZh: "歇脚 其二",
    series: "IV",
    city: "Tokyo",
    cityZh: "东京",
    country: "Japan",
    countryZh: "日本",
    keepTitleOnCard: true,
    postcardPrice: 4,
    printInCatalog: false,
    showInStorefront: false,
    // Hidden from the shop entirely (her call, 2026-12-06): no grid, no
    // catalog, the detail page redirects to the catalog index. Data is
    // kept; the work was never in the book (printInCatalog false).
    hidden: true,
    year: "2025",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "",
    dimensionsZh: "",
    description: "Painted in Tokyo, Japan, in our temporary Airbnb.",
    descriptionZh: "在日本东京暂住的 Airbnb 里画的。",
  },

  {
    id: "48",
    title: "Still Things",
    titleZh: "静物",
    hidden: true,
    mergedInto: "43",
    series: "II",
    printInCatalog: true,
    showInStorefront: false,
    year: "2026",
    medium: "Watercolor",
    mediumZh: "水彩",
    dimensions: "",
    dimensionsZh: "",
    description: "",
    descriptionZh: "",
  },

  // Added 2026-11-16 (her direction in chat): three new Residuals
  // plates and one new Still Things plate join the book. The
  // breakfast and hot-pot pieces are new works of 2026; the
  // oil-vinegar-soup piece and the lamp are 2025. English titles
  // follow the house pattern (series title + number, the work's own
  // name in Chinese) so the chapter split by title prefix routes
  // them; the numbers continue the Residuals sequence past #26 and
  // the Still Things sequence past #16.
  {
    id: "61",
    title: "Breakfast Residuals No. 3",
    titleZh: "早餐残留 其三",
    series: "I",
    printInCatalog: true,
    showInStorefront: false,
    hidden: true,
    mergedInto: "3",
    year: "2026",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "",
    dimensionsZh: "",
    description: "",
    descriptionZh: "",
  },
  {
    id: "62",
    title: "Lunch Residuals No. 2: Lingering Hot Pot",
    titleZh: "午餐残留 其二：火锅余韵",
    series: "I",
    printInCatalog: false,
    showInStorefront: false,
    hidden: true,
    mergedInto: "2",
    year: "2026",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "",
    dimensionsZh: "",
    description: "",
    descriptionZh: "",
    availabilityText: "Original art, framed, 20 × 25 cm",
    availabilityTextZh: "原作，已装框，含框 20 × 25 厘米",
    framed: true,
  },
  {
    id: "63",
    // Same work as record 13 (merged into it); the book's facsimile
    // caption reads this record, so the 2026-12-12 Lunch Residuals
    // No. 6 rename lands here too.
    title: "Lunch Residuals No. 6: Three Oils",
    titleZh: "午餐残留 其六：三种油",
    series: "I",
    printInCatalog: false,
    showInStorefront: false,
    hidden: true,
    mergedInto: "13",
    year: "2025",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "",
    dimensionsZh: "",
    description: "",
    descriptionZh: "",
  },
  {
    id: "64",
    title: "Table Lamp",
    hidden: true,
    mergedInto: "14",
    titleZh: "台灯",
    series: "II",
    printInCatalog: true,
    showInStorefront: false,
    year: "2025",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "",
    dimensionsZh: "",
    description: "",
    descriptionZh: "",
  },


  // {
  //   id: "23",
  //   title: "Still Things #17",
  //   titleZh: "静物 其十七",
  //   series: "II",
  //   printInCatalog: false,
  //   showInStorefront: false,
  //   year: "2025",
  //   medium: "Watercolor on paper",
  //   mediumZh: "纸本水彩",
  //   dimensions: "",
  //   dimensionsZh: "",
  //   description: "",
  //   descriptionZh: "",
  // },

  // {
  //   id: "4",
  //   title: "Still Things #2",
  //   titleZh: "静物 其二",
  //   series: "II",
  //   printInCatalog: false,
  //   showInStorefront: false,
  //   year: "2025",
  //   medium: "Watercolor on paper",
  //   mediumZh: "纸本水彩",
  //   dimensions: "",
  //   dimensionsZh: "",
  //   description: "Exploring the dual qualities of everyday objects, simultaneously grotesque and tender.",
  //   descriptionZh: "探索日常物件兼具怪诞与温柔的双重气质。",
  // },



  // Cards

  { id: "29", title: "Chun Wang Studio Card #02", titleZh: "王淳工作室卡片 #02", series: "III", showInStorefront: false, year: "2026", printInfo: `10 × 15 cm print on matte fine art paper`, printInfoZh: "10 × 15 厘米哑光艺术微喷", printPrice: 4 },
  { id: "30", title: "Chun Wang Studio Card #03", titleZh: "王淳工作室卡片 #03", series: "III", showInStorefront: false, year: "2026", printInfo: `10 × 15 cm print on matte fine art paper`, printInfoZh: "10 × 15 厘米哑光艺术微喷", printPrice: 4 },
  { id: "31", title: "Chun Wang Studio Card #04", titleZh: "王淳工作室卡片 #04", series: "III", showInStorefront: false, year: "2026", printInfo: `10 × 15 cm print on matte fine art paper`, printInfoZh: "10 × 15 厘米哑光艺术微喷", printPrice: 4 },
  { id: "32", title: "Chun Wang Studio Card #05", titleZh: "王淳工作室卡片 #05", series: "III", showInStorefront: false, year: "2026", printInfo: `10 × 15 cm print on matte fine art paper`, printInfoZh: "10 × 15 厘米哑光艺术微喷", printPrice: 4 },
  { id: "33", title: "Chun Wang Studio Card #06", titleZh: "王淳工作室卡片 #06", series: "III", showInStorefront: false, year: "2026", printInfo: `10 × 15 cm print on matte fine art paper`, printInfoZh: "10 × 15 厘米哑光艺术微喷", printPrice: 4 },
  { id: "34", title: "Chun Wang Studio Card #07", titleZh: "王淳工作室卡片 #07", series: "III", showInStorefront: false, year: "2026", printInfo: `10 × 15 cm print on matte fine art paper`, printInfoZh: "10 × 15 厘米哑光艺术微喷", printPrice: 4 },
  { id: "35", title: "Chun Wang Studio Card #08", titleZh: "王淳工作室卡片 #08", series: "III", showInStorefront: false, year: "2026", printInfo: `10 × 15 cm print on matte fine art paper`, printInfoZh: "10 × 15 厘米哑光艺术微喷", printPrice: 4 },
  { id: "36", title: "Chun Wang Studio Card #09", titleZh: "王淳工作室卡片 #09", series: "III", showInStorefront: false, year: "2026", printInfo: `10 × 15 cm print on matte fine art paper`, printInfoZh: "10 × 15 厘米哑光艺术微喷", printPrice: 4 },
  { id: "37", title: "Chun Wang Studio Card #10", titleZh: "王淳工作室卡片 #10", series: "III", showInStorefront: false, year: "2026", printInfo: `10 × 15 cm print on matte fine art paper`, printInfoZh: "10 × 15 厘米哑光艺术微喷", printPrice: 4 },
  { id: "38", title: "Chun Wang Studio Card #11", titleZh: "王淳工作室卡片 #11", series: "III", showInStorefront: false, year: "2026", printInfo: `10 × 15 cm print on matte fine art paper`, printInfoZh: "10 × 15 厘米哑光艺术微喷", printPrice: 4 },
  { id: "39", title: "Chun Wang Studio Card #12", titleZh: "王淳工作室卡片 #12", series: "III", showInStorefront: false, year: "2026", printInfo: `10 × 15 cm print on matte fine art paper`, printInfoZh: "10 × 15 厘米哑光艺术微喷", printPrice: 4 },

  // Added 2026-12-06 (her direction): two more Japan works join the
  // shop's Notes from the Road catalog. Shop only: printInCatalog
  // stays false, neither enters the book. Like the other road works
  // they sell as the 10 × 15 cm print alone, no original.
  {
    id: "67",
    title: "Rest Stop, Tokyo, Japan",
    titleZh: "休憩所，东京，日本",
    cardImage: "/watercolors/67/main-wm-20261219.jpg",
    city: "Tokyo",
    cityZh: "东京",
    country: "Japan",
    countryZh: "日本",
    keepTitleOnCard: true,
    series: "IV",
    printInCatalog: false,
    showInStorefront: false,
    year: "",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "",
    dimensionsZh: "",
    description: "Tokyo, Japan.<br />东京，日本。",
    descriptionZh: "东京，日本。",
    background: `Living in Tokyo for a while can call back one's sincere feelings for big-city life. The crowds and the look of the neighborhoods here resemble Beijing's at first glance. From the four hundred and thirty-sixth floor of the Skytree, looking down at clusters of buildings like fish roe, the camera stays intent on catching the expressions of the densely ranked architecture, too busy to keep up. The most unforgettable meal was probably at an izakaya a Japanese friend had found, where I finally saw Japanese people warm and boisterous. After we paid the bill and ducked out through a dim, narrow doorway, Ikebukuro Station's bustle was right before my eyes, bright as daylight.

Tokyo in the last New Year season of the Heisei era shut many doors in my face. On New Year's Day I took a turn around the streets of Shinjuku; everywhere was deserted, and only a few billboards were still singing cheerfully to themselves. I checked on more than a dozen exhibition halls, and every one of them was closed for the holiday, which left me rather downcast. But the bitterness of seeking and not obtaining, interwoven with the surprise of the unhoped-for encounter, is just the true face of life.

This hybrid city makes it easy to observe how foreign cultures of all kinds are digested and transformed. In the atmosphere around Tokyo Station one can feel the urgency of Japan's drive, in those years, to leave Asia and enter Europe; yet in pursuing European and American learning and technology, Japan seems not to have abandoned its own consistent taste. Setting aside the anime-centered 'superflat' Japanese modern art and culture that Murakami Takashi summed up, some of the top Japanese artists and architects, such as Sugimoto Hiroshi, Ando Tadao and Kuma Kengo, still practice the philosophy of Zen, a small slice of the ancient Chinese culture that the Japanese studied so carefully.

The benefits of exchange and fusion still deserve praise. In Tetsugakudo Park one can see how the drift of words within the Chinese-character cultural sphere brings interaction and sharing of knowledge; in the photography books that bookstores promote, one can see the resonance that Nordic restraint and suppression have stirred in Japanese photography circles; the Zen studies that Suzuki brought to America at the beginning of the twentieth century led a whole generation of new artistic movements in the West, and today the work of Sugimoto, who studied abroad, mixes Ma Yuan with Duchamp, quietly presenting, in simple and plain form, the rational thought that Western modern art exalts. But what is it, in the end, that moves the heart so spontaneously: the Zen spirit, or the minimalism born in the West? At a first look, the two are hard to separate cleanly... The tangled roots and blurred continuities of culture are always fascinating.`,
    backgroundZh: `在东京暂住能唤回自己对大都市生活的真挚情感。这里人潮和社区的模样乍看与北京相若，从晴空塔第四百三十六层俯览鱼籽般的楼群，镜头专注地捕捉建筑鳞次栉比的表情，忙不过来。最难忘的饮食大概在一家日本友人找的居酒屋 — 这里才见到热络喧嚣的日本人 — 付了账，经由昏暗的狭小门洞一钻出，池袋车站繁华在眼，明亮如白昼。

‘平成最後の年末年始’的东京使人吃了不少闭门羹。元旦在新宿街头踅一圈，处处冷落，唯几个广告牌子兀自唱得欢快；查了十余个展馆都一一放假歇业，未免怏怏然，但求而不得的酸楚与不期而遇的惊喜交错的，本就是生活的实在面貌。

这座混血城市便于观察种种外来文化如何被消化改观。从东京站附近的氛围中能感受到当年日本脱亚入欧的急切，不过日本似乎并未在追逐欧美学说和技术的过程中舍弃自己一贯的品味。抛开村上隆所总结的，以动漫为中心的‘超扁平化’日本现代艺术与文化，顶尖的一些日本艺术家、建筑师，诸如杉本博司、安藤忠雄、隈研吾，践行的仍是禅宗的理念 — 日本人所仔细研究的古老中国文化的小枚切片。

还是要表彰交流与融合的好处。哲学堂公园里可见汉字文化圈中词语的漂移带来知识的互动与共有；书店推销的写真集可见北欧系的克制与压抑在日本摄影圈激起的共鸣；20世纪初被铃木带到美国的禅学引领了西方一整个世代的艺术新风潮，如今留洋的杉本博司作品里搅拌着马远和杜尚，以简素的形式静静呈现西方现代艺术所推举的理性思考 — 可究竟那令人油然动衷的，是禅意还是诞生于西方的极简主义？两者乍看亦难分截然...文化的盘根错节与含混相沿，总是令人着迷。`,
    noteDate: "January 4, 2019",
    noteDateZh: "2019 年 1 月 4 日",
    printInfo: `10 × 15 cm print on matte fine art paper`,
    printInfoZh: "10 × 15 厘米哑光艺术微喷",
    price: 4,
  },

  {
    id: "68",
    // Titled by its place alone, as the Hawaii work is (her ruling,
    // 2026-12-06); the title is provisional, pending her review.
    title: "Nagano, Japan",
    titleZh: "长野，日本",
    cardImage: "/watercolors/68/main-wm-20261219.jpg",
    city: "Nagano",
    cityZh: "长野",
    country: "Japan",
    countryZh: "日本",
    series: "IV",
    printInCatalog: false,
    showInStorefront: false,
    year: "",
    medium: "Watercolor on paper",
    mediumZh: "纸本水彩",
    dimensions: "",
    dimensionsZh: "",
    description: "Nagano, Japan.<br />长野，日本。",
    descriptionZh: "长野，日本。",
    background: `Wintering in the old way in Nagano, Shibu Onsen, Takayama and the Hida region, I stumbled into the undisturbed peace of a Japan of folk crafts, wide robes and large sleeves, few traces of people, and a slow sense of time.`,
    backgroundZh: `在长野 / 涩温泉 / 高山 / 飞騨地区古法过冬，闯入一种民艺、宽袍大袖、人迹鲜至、缓慢时间感的日本那未受搅扰的安宁。`,
    noteDate: "December 29, 2025",
    noteDateZh: "2025 年 12 月 29 日",
    printInfo: `10 × 15 cm print on matte fine art paper`,
    printInfoZh: "10 × 15 厘米哑光艺术微喷",
    price: 4,
  },

  ];

export function watercolorMainImage(work: Watercolor): string {
  return work.cardImage ?? `/watercolors/${work.id.padStart(2, "0")}/main.jpg`;
}

/** The description to show for one language. The shop renders one
    language at a time (her rule, 2026-11-19: no mixing, no fallback to
    the other language). The road records' `description` is the book's
    combined place line ("English<br />Chinese"), which the book's
    capPlaceOf parses for its bilingual captions, so the data stays
    combined; the shop picks only the current language's segment.
    Ordinary single-language descriptions pass through untouched: the
    segment picking applies only when every <br /> segment is purely
    one script and both scripts are present. */
export function descriptionForLang(work: Watercolor, lang: "en" | "zh" | "bi"): string | undefined {
  if (lang === "bi") {
    const zhText = descriptionForLang(work, "zh");
    const enText = descriptionForLang(work, "en");
    if (zhText && enText && zhText !== enText) return `${zhText}<br />${enText}`;
    return zhText ?? enText;
  }
  const raw = (lang === "zh" ? work.descriptionZh : work.description) ?? undefined;
  if (!raw) return raw;
  const segs = raw.split(/<br\s*\/?>/i).filter((s) => s.trim());
  if (segs.length < 2) return raw;
  const hasCjk = (s: string) => /[\u3400-\u9fff]/.test(s);
  const hasLatin = (s: string) => /[A-Za-z]/.test(s);
  const bilingualPlaceLine =
    segs.every((s) => !(hasCjk(s) && hasLatin(s))) &&
    segs.some((s) => hasCjk(s)) &&
    segs.some((s) => hasLatin(s));
  if (!bilingualPlaceLine) return raw;
  const picked = segs.filter((s) => (lang === "zh" ? hasCjk(s) : !hasCjk(s)));
  return picked.length ? picked.join("<br />") : raw;
}

/* The place title a Notes from the Road work is known by in the shop:
   "City, Country" from the work's recorded place (her call,
   2026-12-04). The road catalog card has always derived its title
   this way while the detail page showed the recorded work title
   ("Notes from the Road #N"), so the two never matched (her
   correction, 2026-12-08). Both surfaces now share this one
   derivation. Works without a recorded place, and works flagged
   keepTitleOnCard, keep their work title. */
export function watercolorPlaceTitle(work: Watercolor, zh: boolean): string | undefined {
  if (work.keepTitleOnCard) return undefined;
  const city = zh ? work.cityZh : work.city;
  if (!city) return undefined;
  const country = zh ? work.countryZh : work.country;
  if (!country) return city;
  return zh ? `${city}，${country}` : `${city}, ${country}`;
}

/* The title a work carries on shop surfaces: its shop listing title
   when one is set, otherwise the work title. The book keeps reading
   the work title directly. */
export function watercolorShopTitle(work: Watercolor, zh: boolean): string {
  if (zh) return work.shopTitleZh ?? work.titleZh ?? "";
  return work.shopTitle ?? work.title;
}

export function watercolorThumbImage(work: Watercolor): string {
  return work.cardImage ?? `/watercolors/${work.id.padStart(2, "0")}/thumb.jpg`;
}

export function getWatercolor(id: string): Watercolor | undefined {
  return watercolors.find((w) => w.id === id);
}
