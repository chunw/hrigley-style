// Works Timeline data for the book's front-matter timeline spread
// (her direction, 2026-12-02). Source: the Works Timeline on her
// personal site (chunw/chunwangart, timeline.html) — the series and
// their year spans as she settled them there, grouped by the book's
// five parts. "The Loss of Childhood" is NOT included: she ordered
// it removed from the timeline (2026-12-02), leaving 18 series.
// Series names follow the book's own chapter titles where the book
// has one (e.g. the road chapter is "Notes from the Road" / 行旅拾记 in
// the book; the Death Valley chapter's Chinese title is 死亡谷倒影).
// Year rulings she gave for the timeline: In the Spirit of the 21st
// Century runs to 2024; Theater 2019–2023, ended (her correction 2026-12-21, by the works: 2019, 2021, 2023); Cave
// Dance 2022–2024. Every series whose span reaches 2026 carries the
// ongoing mark (her ruling, 2026-12-02): Residuals, Still Things,
// Notes from the Road, Negotiated Intelligence and Slightly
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
   * ZH is her bookSeries text verbatim. Format rulings she gave the
   * same day: no "Submission Friday" wording; the SFMOMA feature
   * counts as a publication credit and reads simply "Featured on
   * SFMOMA"; exhibition lines carry the
   * exhibition name plus the venue, or the venue only (as
   * "Exhibited at [venue]") where the record names no exhibition;
   * and no line names a specific work, only the exhibition, the
   * venue, the publication, or the award itself. */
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
  { chapterKey: "remains", part: 1, en: "Remains", zh: "遗迹", start: 2024, end: 2025, credits: { en: ["London International Creative Competition (LICC) 2024 Official Selection, Create/Art", "Fun In Progress, HMVC Gallery, New York, USA"], zh: ["2024年伦敦国际创意大赛（LICC）官方入选 艺术创作类", "《进行中的乐趣》，HMVC Gallery，纽约，美国"] } },
  { chapterKey: "residuals", part: 1, en: "Residuals", zh: "残留", start: 2025, end: 2026, ongoing: true, credits: { en: ["RWS Open 2027 Longlist, Royal Watercolour Society, London, UK", "Forms Before Dissolving, Apsara Studio Gallery, London, UK", "Global Horizons 2026, online"], zh: ["RWS Open 2027 长名单，Royal Watercolour Society，伦敦，英国", "Forms Before Dissolving，Apsara Studio Gallery，伦敦，英国", "《全球视野 2026》，线上"] } },
  { chapterKey: "stillthings", part: 1, en: "Still Things", zh: "静物", start: 2025, end: 2026, ongoing: true },
  { chapterKey: "road", part: 1, en: "Notes from the Road", zh: "行旅拾记", start: 2023, end: 2026, ongoing: true, credits: { en: ["RWS Open 2027 Longlist, Royal Watercolour Society, London, UK"], zh: ["RWS Open 2027 长名单，Royal Watercolour Society，伦敦，英国"] } },
  { chapterKey: "spirit", part: 1, en: "In the Spirit of the 21st Century", zh: "21世纪精神", start: 2021, end: 2024, credits: { en: ["London International Creative Competition (LICC) 2021 Finalist, Create/Art", "Online Flat File, Deanna Evans Projects, online", "Drawings In A Time Of Social Distancing, Plaxall Gallery, Long Island City, USA", "LIC-A@Atlantic 2020, Atlantic Gallery, New York, USA", "Imprints: Past & Present, Vacant Museum, online", "Light of Day, Lodger Gallery, Kansas City, USA", "We Are Sorry To Inform You That, LAPSUS, Timișoara, Romania"], zh: ["2021 伦敦国际创意大赛（LICC）决赛入围，艺术创作类", "Online Flat File，Deanna Evans Projects，线上", "《社交距离时代的绘画》，Plaxall Gallery，长岛市，美国", "LIC-A@Atlantic 2020，Atlantic Gallery，纽约，美国", "《印迹：过去与现在》，Vacant Museum，线上", "《日光》，Lodger Gallery，堪萨斯城，美国", "《我们很抱歉地通知您》，LAPSUS，蒂米什瓦拉，罗马尼亚"] } },
  // Part 2 — Inner Wilderness
  { chapterKey: "innerwilderness", part: 2, en: "Inner Wilderness", zh: "内在荒原", start: 2017, end: 2025, credits: { en: ["Passepartout Photo Prize 2021: Catalogue Prize winner", "Publication: 2021 Passepartout Photo Prize Catalogue, 2022", "Publication: 5×7 Photo Book Volume I, Artsin Square, 2025", "Publication: 5×7 Photo Book Volume II, Artsin Square, 2026", "London International Creative Competition (LICC) 2021 Official Selection, Photo/Video", "IPA 2022 Official Selection", "International Color Awards: Winner & Honorable Mention, 2022; Nominee, 2022 and 2023; Honorable Mention, 2025", "Moscow International Foto Awards 2022: Honorable Mention", "Siena International Photo Awards 2022: Finalist", "Personality: Contemporary Portrait, PH21 Gallery, Budapest, Hungary"], zh: ["2021 Passepartout 摄影奖图录奖得主", "出版：《2021 Passepartout 摄影奖图录》，2022", "出版：《5×7 Photo Book Volume I》，Artsin Square，2025", "出版：《5×7 Photo Book Volume II》，Artsin Square，2026", "2021 伦敦国际创意大赛（LICC）官方入选，摄影/视频类", "2022 国际摄影奖（IPA）官方入选", "国际色彩奖：2022 获奖与荣誉奖；2022、2023 提名；2025 荣誉奖", "2022 莫斯科国际摄影奖荣誉奖", "2022 锡耶纳国际摄影奖决赛入围", "《个性：当代肖像》，PH21 Gallery，布达佩斯，匈牙利"] } },
  { chapterKey: "deathvalley", part: 2, en: "Reflections in the Death Valley", zh: "死亡谷倒影", start: 2017, end: 2017, credits: { en: ["Featured on San Francisco Museum of Modern Art (SFMOMA), San Francisco, USA", "Featured on San Francisco Museum of Modern Art (SFMOMA) LensCulture, San Francisco, USA"], zh: ["曾获 San Francisco Museum of Modern Art (SFMOMA) 专题推荐 收录于 LensCulture"] } },
  { chapterKey: "sahara", part: 2, en: "Sahara from 6 to 10: An Archive", zh: "撒哈拉晚六时至早十时", start: 2021, end: 2021 },
  { chapterKey: "highlands", part: 2, en: "Scottish Highlands: Heroism of the Vista", zh: "苏格兰高地：视域的英雄主义", start: 2024, end: 2025, credits: { en: ["London International Creative Competition (LICC) 2024 Shortlist, Photo/Video"], zh: ["入围伦敦国际创意大赛（LICC）候选名单。"] } },
  { chapterKey: "theater", part: 2, en: "Theater", zh: "剧院", start: 2019, end: 2023 },
  // Part 3 — The Unfinished Archive
  { chapterKey: "series:unfinished", part: 3, en: "Unfinished Archive", zh: "未完成的档案", start: 2023, end: 2023, credits: { en: ["Creating Beyond Words, :iidrr Gallery, New York, USA"], zh: ["《超越文字的创造》，:iidrr Gallery，纽约，美国"] } },
  { chapterKey: "series:google", part: 3, en: "Google Searches", zh: "谷歌搜索", start: 2019, end: 2022, credits: { en: ["İz Dünyası: The Waste Land, Akbank Sanat and Open Dialogue İstanbul, Istanbul, Turkey", "Infected Instructions, online"], zh: ["《İz Dünyası：荒原》，Akbank Sanat 与 Open Dialogue İstanbul，伊斯坦布尔，土耳其", "Infected Instructions，线上"] } },
  { chapterKey: "series:feedscanner", part: 3, en: "Feed Scanner", zh: "信息流扫描仪", start: 2018, end: 2018, credits: { en: ["Stanford Arts Departmental Show, Stanford Art Gallery, Stanford, USA"], zh: ["斯坦福艺术系展，Stanford Art Gallery，斯坦福，美国"] } },
  { chapterKey: "series:artempath", part: 3, en: "Art.empath.io", start: 2018, end: 2018, credits: { en: ["Art.empath.io, San Francisco Museum of Modern Art (SFMOMA), San Francisco, USA", "Art.empath.io, Anderson Collection at Stanford University, Stanford, USA"], zh: ["Art.empath.io，San Francisco Museum of Modern Art (SFMOMA)，旧金山，美国", "Art.empath.io，斯坦福大学 Anderson Collection，斯坦福，美国"] } },
  // Part 4 — Rooms, Scores, Decisions
  { chapterKey: "series:immemory", part: 4, en: "IMMEMORY", zh: "IMMEMORY", start: 2019, end: 2022, credits: { en: ["Webby Awards 2021 Official Nominee, Cultural Websites"], zh: ["2021 Webby 奖官方提名，文化网站类"] } },
  { chapterKey: "series:cavedance", part: 4, en: "Cave Dance", zh: "窟舞", start: 2022, end: 2024, credits: { en: ["Exhibited at CAMLab Cave, Harvard University, Cambridge, USA", "Kaimu Theater: Form, Shadow, Mind, Cheng's Ancestral Hall, Panlong Tiandi, Shanghai, China", "Civilizations in Fusion: Silk Road Art Exhibition, Beijing Minsheng Art Museum, Beijing, China"], zh: ["展出于哈佛大学 CAMLab Cave，剑桥，美国", "《开目剧场：形·影·神》，程祠故里，蟠龙天地，上海，中国", "《文明的融合：驼铃声响》丝绸之路艺术大展，北京民生现代美术馆，北京，中国"] } },
  { chapterKey: "series:negotiated", part: 4, en: "Negotiated Intelligence", zh: "协商智能", start: 2025, end: 2026, credits: { en: ["Negotiated Intelligence Pavilion, The Wrong Biennale", "w3 Awards 2026: Silver, Arts & Culture Websites"], zh: ["《协商智能》馆，The Wrong Biennale", "第 21 届 w3 Awards 艺术与文化类网站银奖"] } },
  // Part 5 — Slightly Useful Objects
  { chapterKey: "shop", part: 5, en: "Slightly Useful Objects", zh: "微用之物", start: 2026, end: 2026, ongoing: true, credits: { en: ["Leaky Boundaries, LIC Open 13th Edition, Metropolitan Building, Long Island City, USA", "NYC Resistor, Brooklyn, USA, 2026", "Lately Cafe, Long Island City, USA, 2026"], zh: ["Leaky Boundaries，LIC Open 第 13 届，Metropolitan Building，长岛城，USA", "NYC Resistor，布鲁克林，美国，2026", "Lately Cafe，长岛市，美国，2026"] } },
];
