// Works Timeline data for the book's front-matter timeline spread
// (her direction, 2026-12-02). Source: the Works Timeline on her
// personal site (chunw/chunwangart, timeline.html) — the series and
// their year spans as she settled them there, grouped by the book's
// five parts. "The Loss of Childhood" is NOT included: she ordered
// it removed from the timeline (2026-12-02), leaving 18 series.
// Series names follow the book's own chapter titles where the book
// has one (e.g. the road chapter is "Notes from the Road" / 出发 in
// the book; the Death Valley chapter's Chinese title is 死亡谷倒影).
// Year rulings she gave for the timeline: In the Spirit of the 21st
// Century runs to 2024; Theater 2019–2026 and still running; Cave
// Dance 2022–2024. Every series whose span reaches 2026 carries the
// ongoing mark (her ruling, 2026-12-02): Residuals, Still Things,
// Notes from the Road, Theater, Negotiated Intelligence and Slightly
// Useful Objects.

export interface TimelineSeries {
  /** The book chapter this series opens at (click-through target). */
  chapterKey: string;
  part: 1 | 2 | 3 | 4 | 5;
  en: string;
  /** Chinese series name; omit when the name is the same in both
   * languages (Art.empath.io). */
  zh?: string;
  start: number;
  end: number;
  ongoing?: boolean;
  /** Exhibition, publication and award lines for the About page
   * timeline, small type under the year span (her direction,
   * 2026-12-07). Only lines her own records pin to the series: her
   * CV, the book's exhibition credits (exhibitions.ts), and the
   * lanes of her personal-site timeline. Series with no pinned
   * record carry no credits. The book's own timeline spread does
   * not render this field. ZH lines are draft translations pending
   * her review, except Death Valley and Scottish Highlands, whose
   * ZH is her bookSeries text verbatim. */
  credits?: { en: string[]; zh: string[] };
}

export const TIMELINE_YEARS = { first: 2017, last: 2026 };

export const TIMELINE_PARTS: { part: number; en: string; zh: string }[] = [
  { part: 1, en: "Afterimages", zh: "余像" },
  { part: 2, en: "Inner Wilderness", zh: "内在荒原" },
  { part: 3, en: "The Unfinished Archive", zh: "未完成的档案" },
  { part: 4, en: "Rooms, Scores, Decisions", zh: "房间、舞谱、决定" },
  { part: 5, en: "Slightly Useful Objects", zh: "微用之物" },
];

// In each part the series stand in the book's chapter order.
export const TIMELINE_SERIES: TimelineSeries[] = [
  // Part 1 — Afterimages
  { chapterKey: "remains", part: 1, en: "Remains", zh: "遗迹", start: 2024, end: 2025, credits: { en: ["LICC 2024 Official Selection, Create/Art", "Fun In Progress, HMVC Gallery & Times Square, New York, 2026"], zh: ["2024年伦敦国际创意大赛（LICC）官方入选 艺术创作类", "《进行中的乐趣》，HMVC Gallery 与时代广场，纽约，2026"] } },
  { chapterKey: "residuals", part: 1, en: "Residuals", zh: "残留", start: 2025, end: 2026, ongoing: true, credits: { en: ["Forms Before Dissolving, Apsara Studio Gallery, London, 2026", "Global Horizons 2026, online"], zh: ["Forms Before Dissolving，Apsara Studio Gallery，伦敦，2026", "《全球视野 2026》，线上，2026"] } },
  { chapterKey: "stillthings", part: 1, en: "Still Things", zh: "静物", start: 2025, end: 2026, ongoing: true },
  { chapterKey: "road", part: 1, en: "Notes from the Road", zh: "出发", start: 2023, end: 2026, ongoing: true },
  { chapterKey: "spirit", part: 1, en: "In the Spirit of the 21st Century", zh: "21世纪精神", start: 2021, end: 2024, credits: { en: ["LICC 2021 Finalist, Create/Art", "Drawings In A Time Of Social Distancing, Plaxall Gallery, New York, 2020", "LIC-A@Atlantic 2020, Atlantic Gallery, New York", "LiC-A@Atlantic Spring 2021, Atlantic Gallery, New York", "Imprints: Past & Present, Vacant Museum, online, 2020", "Light of Day, Lodger Gallery, online, 2022 (Black Mirror)", "We Are Sorry To Inform You That, LAPSUS, Romania, 2022 (Black Mirror)"], zh: ["2021 伦敦国际创意大赛（LICC）决赛入围，艺术创作类", "《社交距离时代的绘画》，Plaxall Gallery，纽约，2020", "LIC-A@Atlantic 2020，Atlantic Gallery，纽约，2020", "LiC-A@Atlantic Spring 2021，Atlantic Gallery，纽约，2021", "《印迹：过去与现在》，Vacant Museum，线上，2020", "《日光》，Lodger Gallery，线上，2022（《黑镜》）", "《我们很抱歉地通知您》，LAPSUS，罗马尼亚，2022（《黑镜》）"] } },
  // Part 2 — Inner Wilderness
  { chapterKey: "innerwilderness", part: 2, en: "Inner Wilderness", zh: "内在荒原", start: 2017, end: 2025, credits: { en: ["Passepartout Photo Prize 2021: Catalogue Prize winner (The Other, The Same)", "Publication: 2021 Passepartout Photo Prize Catalogue, 2022", "LICC 2021 Official Selection, Photo/Video (The Other, The Same)", "IPA 2022 Official Selection (In The Lonely Hour)", "International Color Awards: Winner & Honorable Mention, 2022 (Self Portrait); Nominee, 2022 (Rebirth); Nominee, 2023 (In The Lonely Hour); Honorable Mention, 2025 (Hours, Minutes, Seconds)", "Moscow International Foto Awards 2022: Honorable Mention (Self Portrait)", "Siena International Photo Awards 2022: Finalist (Self Portrait)", "Personality: Contemporary Portrait, PH21 Gallery, Budapest, 2024 (Hours, Minutes)"], zh: ["2021 Passepartout 摄影奖图录奖得主（《另一个，同一个》）", "出版：《2021 Passepartout 摄影奖图录》，2022", "2021 伦敦国际创意大赛（LICC）官方入选，摄影/视频类（《另一个，同一个》）", "2022 国际摄影奖（IPA）官方入选（《孤独时刻》）", "国际色彩奖：2022 获奖与荣誉奖（Self Portrait）；2022 提名（《重生》）；2023 提名（《孤独时刻》）；2025 荣誉奖（《小时，分钟，秒》）", "2022 莫斯科国际摄影奖荣誉奖（Self Portrait）", "2022 锡耶纳国际摄影奖决赛入围（Self Portrait）", "《个性：当代肖像》，PH21 Gallery，布达佩斯，2024（《时，分》）"] } },
  { chapterKey: "deathvalley", part: 2, en: "Reflections in the Death Valley", zh: "死亡谷倒影", start: 2017, end: 2017, credits: { en: ["Featured by SFMOMA, 2017", "Featured on SFMOMA LensCulture"], zh: ["曾获 SFMOMA 专题推荐 收录于 LensCulture"] } },
  { chapterKey: "sahara", part: 2, en: "Sahara from 6 to 10: An Archive", zh: "撒哈拉晚六时至早十时", start: 2021, end: 2021 },
  { chapterKey: "highlands", part: 2, en: "Scottish Highlands - Heroism of the Vista", zh: "苏格兰高地：视域的英雄主义", start: 2024, end: 2025, credits: { en: ["LICC 2024 Shortlist, Photo/Video"], zh: ["入围 LICC（伦敦国际创意大赛）候选名单。"] } },
  { chapterKey: "theater", part: 2, en: "Theater", zh: "剧院", start: 2019, end: 2026, ongoing: true },
  // Part 3 — The Unfinished Archive
  { chapterKey: "series:unfinished", part: 3, en: "Unfinished Archive", zh: "未完成的档案", start: 2023, end: 2023, credits: { en: ["Creating Beyond Words, :iidrr Gallery, New York, 2023"], zh: ["《超越文字的创造》，:iidrr Gallery，纽约，2023"] } },
  { chapterKey: "series:google", part: 3, en: "Google Searches", zh: "谷歌搜索", start: 2019, end: 2022, credits: { en: ["İz Dünyası: The Waste Land, Istanbul, 2022", "Infected Instructions, online, 2020"], zh: ["《İz Dünyası：荒原》，伊斯坦布尔，2022", "Infected Instructions，线上，2020"] } },
  { chapterKey: "series:feedscanner", part: 3, en: "Feed Scanner", zh: "信息流扫描仪", start: 2018, end: 2018, credits: { en: ["Stanford Arts Departmental Show, Stanford Art Gallery, 2018"], zh: ["斯坦福艺术系展，Stanford Art Gallery，斯坦福，2018"] } },
  { chapterKey: "series:artempath", part: 3, en: "Art.empath.io", start: 2018, end: 2018, credits: { en: ["Art.empath.io at SFMOMA, San Francisco, 2018", "Art.empath.io at Anderson Collection, Stanford University, 2018"], zh: ["Art.empath.io，旧金山现代艺术博物馆，2018", "Art.empath.io，斯坦福大学 Anderson Collection，2018"] } },
  // Part 4 — Rooms, Scores, Decisions
  { chapterKey: "series:immemory", part: 4, en: "IMMEMORY", zh: "IMMEMORY", start: 2019, end: 2022, credits: { en: ["Webby Awards 2021 Official Nominee, Cultural Websites"], zh: ["2021 Webby 奖官方提名，文化网站类"] } },
  { chapterKey: "series:cavedance", part: 4, en: "Cave Dance", zh: "窟舞", start: 2022, end: 2024, credits: { en: ["Cave Dance, CAMLab Cave, Harvard University, 2022", "Kaimu Theater: Form, Shadow, Mind, Shanghai, 2023 – 2024", "Civilizations in Fusion: Silk Road Art Exhibition, Beijing Minsheng Art Museum, 2024"], zh: ["《窟舞》，哈佛大学 CAMLab Cave，2022", "《开目剧场：形·影·神》，上海，2023 – 2024", "《文明的融合：驼铃声响》丝绸之路艺术大展，北京民生现代美术馆，2024"] } },
  { chapterKey: "series:negotiated", part: 4, en: "Negotiated Intelligence", zh: "协商智能", start: 2025, end: 2026, ongoing: true, credits: { en: ["Negotiated Intelligence Pavilion, The Wrong Biennale, 7th Edition, 2025 – 2026", "w3 Awards 2026: Silver, Arts & Culture Websites"], zh: ["《协商智能》馆，The Wrong Biennale 第七届，2025 – 2026", "第 21 届 w3 Awards 艺术与文化类网站银奖"] } },
  // Part 5 — Slightly Useful Objects
  { chapterKey: "shop", part: 5, en: "Slightly Useful Objects", zh: "微用之物", start: 2026, end: 2026, ongoing: true, credits: { en: ["Leaky Boundaries, LIC Arts Open, New York, 2026", "POP UP GALLERY NEW YORK, Hotel Alameda High Line, New York, 2026", "Global Auspicious Zodiac Design Competition Exhibition, United Nations Headquarters, New York, 2026", "2026 Global Auspicious Zodiac Design Competition Winner (It's a Soft Happy Day; Leap Forward)"], zh: ["《泄漏的边界》，LIC Arts Open，纽约，2026", "POP UP GALLERY NEW YORK，Hotel Alameda High Line，纽约，2026", "全球吉祥生肖设计大赛展，联合国总部，纽约，2026", "2026 全球吉祥生肖设计大赛获奖（It's a Soft Happy Day；Leap Forward）"] } },
];
