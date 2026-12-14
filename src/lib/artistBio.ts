export const artistBioProjects = {
  negotiatedIntelligence: {
    name: "Negotiated Intelligence: Unearthing Power Dynamics in Human-AI Co-Creation",
    url: "https://negotiated-intelligence.org/",
  },
  immemory: {
    name: "IMMEMORY: On COVID-19",
    url: "https://covid-immemory.com/",
  },
} as const;

export const artistBioSegments = {
  en: {
    intro:
      "Chun Wang is a multidisciplinary artist, technologist, and curator based in New York City, working across painting, photography, art objects, archives, and web-based projects. Her practice focuses on the entanglement of technology, power structures, and lived experience, exploring how individuals perceive, record, and negotiate systemic forces. Through Chun Wang Studio SHOP, she also turns her art into slightly useful objects for everyday life.<br><br>She is the curator and developer of ",
    mid: ", an official pavilion of the 2025-2026 Wrong Biennale and a Silver Award winner in the Arts & Culture Websites category at the <a href=\"https://www.w3award.com/\" target=\"_blank\" rel=\"noreferrer\">21st Annual w3 Awards</a>, and ",
    outro: ", an Official Nominee for Best Cultural Website at the 2021 Webby Awards. Her curatorial work consistently centers on individuals in the midst of the upheavals of their time, tracing how they comprehend, absorb, and transform the disruption around them. She was previously Lead Creative Technologist and Strategy Researcher at Harvard University's CAMLab.<br><br>Her work has been exhibited internationally at venues including the United Nations Headquarters in New York, the San Francisco Museum of Modern Art, the Anderson Collection at Stanford University, PH21 Gallery in Budapest, and the CAVE immersive lab at Harvard University, and has received international recognition including the IPA International Photography Awards, London International Creative Competition, Siena International Photo Awards, International Color Awards, and Moscow International Foto Awards. Her work has also been featured in print, including Artsin Square's 5x7 Photobook (Vol. 1, 2025; Vol. 2, 2026) and the Passepartout Photo Prize Catalogue.",
  },
  zh: {
    intro:
      "王淳 Chun Wang是现居纽约的多学科艺术家、工程师与策展人，创作涵盖绘画、摄影、艺术物件、档案和网络项目。她的创作主要关注技术、权力结构与日常生活经验的交织，探讨个体如何在系统性力量中感知、记录与协商。她也通过 Chun Wang Studio SHOP，把艺术做成日常生活中有点用的小物件。<br><br>她是《",
    mid: "》（2025–2026 The Wrong 双年展的官方单元，并获第 21 届 w3 Awards 艺术与文化类网站银奖）与《",
    outro: "》的策展人兼开发者，后者获得2021年 Webby Awards 最佳文化网站官方提名。她的策展工作始终以时代的动荡中的个体为核心，记录他们理解、吸纳并转化外部冲击的历程。她曾任哈佛大学文理学院 CAMLab首席创意技术专家与战略研究员。<br><br>她的作品曾在国际范围内展出，展出机构包括联合国纽约总部、旧金山现代艺术博物馆、斯坦福大学安德森收藏馆（Anderson Collection at Stanford University）、布达佩斯 PH21 摄影画廊、哈佛大学 CAVE 沉浸式实验室，并获得多项国际荣誉，包括IPA国际摄影奖、伦敦国际创意大赛、锡耶纳国际摄影奖、国际彩色摄影奖及莫斯科国际摄影奖等。她的作品亦收录于多部出版物，包括 Artsin Square《5x7 Photobook》（第一辑，2025；第二辑，2026）与《Passepartout Photo Prize Catalogue》。",
  },
} as const;

export function artistBioHTML(lang: "en" | "zh" | "bi", opts?: { birthYear?: boolean }): string {
  if (lang === "bi") return `${artistBioHTML("zh", opts)}<br><br>${artistBioHTML("en", opts)}`;
  const s = artistBioSegments[lang];
  const p1 = artistBioProjects.negotiatedIntelligence.name;
  const p2 = artistBioProjects.immemory.name;
  // The book's About the Author page carries her birth year (her
  // direction, 2026-12-02: "About the Author 写上生于哪年"). The other
  // surfaces that share this bio — the shop print catalogs — keep the
  // year-less official text, so the year is opt-in per call site. The
  // year goes right after the name, the position the book's back cover
  // has always used.
  const intro = opts?.birthYear
    ? lang === "en"
      ? s.intro.replace(/^Chun Wang/, "Chun Wang (b. 1991)")
      : s.intro.replace(/^王淳 Chun Wang/, "王淳 Chun Wang（1991年生）")
    : s.intro;
  return `${intro}<em>${p1}</em>${s.mid}<em>${p2}</em>${s.outro}`;
}
