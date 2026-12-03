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
  { chapterKey: "remains", part: 1, en: "Remains", zh: "遗迹", start: 2024, end: 2025 },
  { chapterKey: "residuals", part: 1, en: "Residuals", zh: "残留", start: 2025, end: 2026, ongoing: true },
  { chapterKey: "stillthings", part: 1, en: "Still Things", zh: "静物", start: 2025, end: 2026, ongoing: true },
  { chapterKey: "road", part: 1, en: "Notes from the Road", zh: "出发", start: 2023, end: 2026, ongoing: true },
  { chapterKey: "spirit", part: 1, en: "In the Spirit of the 21st Century", zh: "21世纪精神", start: 2021, end: 2024 },
  // Part 2 — Inner Wilderness
  { chapterKey: "innerwilderness", part: 2, en: "Inner Wilderness", zh: "内在荒原", start: 2017, end: 2025 },
  { chapterKey: "deathvalley", part: 2, en: "Reflections in the Death Valley", zh: "死亡谷倒影", start: 2017, end: 2017 },
  { chapterKey: "sahara", part: 2, en: "Sahara from 6 to 10: An Archive", zh: "撒哈拉晚六时至早十时", start: 2021, end: 2021 },
  { chapterKey: "highlands", part: 2, en: "Scottish Highlands - Heroism of the Vista", zh: "苏格兰高地：视域的英雄主义", start: 2024, end: 2025 },
  { chapterKey: "theater", part: 2, en: "Theater", zh: "登场", start: 2019, end: 2026, ongoing: true },
  // Part 3 — The Unfinished Archive
  { chapterKey: "series:unfinished", part: 3, en: "Unfinished Archive", zh: "未完成的档案", start: 2023, end: 2023 },
  { chapterKey: "series:google", part: 3, en: "Google Searches", zh: "谷歌搜索", start: 2019, end: 2022 },
  { chapterKey: "series:feedscanner", part: 3, en: "Feed Scanner", zh: "信息流扫描仪", start: 2018, end: 2018 },
  { chapterKey: "series:artempath", part: 3, en: "Art.empath.io", start: 2018, end: 2018 },
  // Part 4 — Rooms, Scores, Decisions
  { chapterKey: "series:immemory", part: 4, en: "IMMEMORY", zh: "IMMEMORY", start: 2019, end: 2022 },
  { chapterKey: "series:cavedance", part: 4, en: "Cave Dance", zh: "窟舞", start: 2022, end: 2024 },
  { chapterKey: "series:negotiated", part: 4, en: "Negotiated Intelligence", zh: "协商智能", start: 2025, end: 2026, ongoing: true },
  // Part 5 — Slightly Useful Objects
  { chapterKey: "shop", part: 5, en: "Slightly Useful Objects", zh: "微用之物", start: 2026, end: 2026, ongoing: true },
];
