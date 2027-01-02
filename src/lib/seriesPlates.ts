import type { CatalogItem } from "@/lib/printCatalog";

/**
 * Plates for the series sections that have no catalog of their own (the
 * Screen & Archive and Live chapters). Images live under public/book/<id>/.
 * Sources: the artist's own project site (chunwang.me), the projects' own
 * websites, and her exhibition records. Captions are bilingual, two lines,
 * following the book's caption format.
 */
const plate = (
  title: string,
  metaLine: string,
  year: string,
  en: string,
  zh: string,
  img: string,
  titleZh?: string,
  metaZh?: string,
  pageText?: { above?: string; below?: string },
  metaBoth?: string,
): CatalogItem => ({
  title,
  ...(titleZh ? { titleZh } : {}),
  metaLine,
  ...(metaZh ? { metaZh } : {}),
  ...(metaBoth ? { metaBoth } : {}),
  year,
  description: en === "" && zh === "" ? "" : `<p>${en}<br />${zh}</p>`,
  ...(pageText?.above ? { plateTextAbove: pageText.above } : {}),
  ...(pageText?.below ? { plateTextBelow: pageText.below } : {}),
  category: "Series plates",
  image_url: img,
  fallback_image_url: img,
});

/** The Chinese paragraph that closes Negotiated Intelligence ahead of
 * the In the Spirit of the 21st Century stills pair. It first stood
 * above the single still on the pair's verso (2026-11-18); later the
 * same day she moved it onto its own page immediately before the
 * pair — the page the pair's parity guard used to leave blank — and
 * put a bilingual paragraph in its place above the still (see the
 * stills plates in the negotiated run below, and the plateLeadText
 * emission in CatalogBook.tsx). Hers verbatim, Chinese only. */
export const NI_STILLS_LEAD_TEXT =
  "<p>这个展览是一份活的研究材料。一个集体适应变化的故事。大多数艺术展览只展示结果。图像精致，视频无缝，合作的表面光洁，劳动的痕迹已经被抹去。我要的是相反的 - 把这个网站建成一处发掘现场，展览的单位不是作品，是决定。我把展览的问题放进了网站的加载画面：人机共创的问题，不是机器能做出什么，是谁在做决定，而决定，需要时间加载。11 个项目，每个都是一叠倾斜的半透明层片，在三维空间里，访客可以拖动、缩放，一层一层打开。它展示的是我们这个时代的创作档案：提示词、草稿、犹豫，被否决的产出，与被采纳的产出一样保存。网站没有顶部导航栏，也没有稳定的网格。全屏菜单在循环的光轨上打开。档案里的作品不保持固定顺序，访客没法把参观变成一张打勾清单。这种迷失不是游戏。它是访客分到的那一份艺术家处境。</p>";

/** The expanded "optimization" paragraph (hers, verbatim). It first
 * stood in the Curator's Notes text stream (PR #391 as opened); the
 * same day she moved it to the verso facing the In the Spirit of the
 * 21st Century stills page — "要出现在21世纪精神 视频still那页的
 * 对页上的最上方" (2026-11-20). Both languages on that verso
 * overflowed it, so she split the pair: the Chinese stands at the
 * head of the facing verso in the essay setting, and the English
 * stands on the page before it, below the excavation-site lead text.
 * The English is the rendering settled with the paragraph; the
 * Chinese is hers word for word. */
export const NI_STILLS_PARA_EN =
  "<p>Yet optimization itself has never been neutral. The architecture of AI, its data centers, training models and platform economy, is built on enormous flows of capital and labor, and the direction of optimization is profit and scale. What looks like a technical necessity is, in fact, a mapping of institutional intent. In this sense, AI is less a tool of intelligence than an agent of power: a system that encodes who gets to decide and who must obey; who gets the fame, and who goes unseen; whose creations are taken away, and who takes the profit; whose labor trained the model, and at whose doorstep the data center is built. No one throws a punch. The harm hides inside the arrangement itself. It needs no villain. It only needs the process to keep running as usual.</p>";
export const NI_STILLS_PARA_ZH =
  "<p>然而优化本身从来不是中性的。AI 的架构，它的数据中心、训练模型与平台经济，建立在资本与劳动的巨大流动之上，优化的方向是盈利与规模。看似技术必然的东西，实际上是机构意图的映射。在这个意义上，AI 与其说是智能的工具，不如说是权力的代理人，一套编码了谁可以决定、谁需要服从；谁得到名声、谁不被看见；谁的创作被拿走、谁拿到利润；谁的劳动训练了模型、数据中心建在谁的家门口的系统。没有人挥拳，伤害就藏在安排本身里面，它不需要一个坏人，它只需要流程照常运转下去。</p>";

/** Her text for the Remains No. 3 plate page (the limousine painting:
 * "I AM VERY IMPORTANT THAT IS WHY I YELL INTO THIS PHONE / THE LIMO
 * AGREES"), given 2026-11-23, hers verbatim in both languages (the
 * Chinese is her own final wording, settled the same day: the quote
 * alone, her earlier first sentence struck). It stands below the
 * picture under the caption, in the Breakfast Residuals exhibition
 * page's text setting — English block, then Chinese block, each
 * single-language view keeping its own block. In both languages the
 * final sentence stands on its own line by a hard break, as in her
 * Story caption. Attached to the work's item where the Remains
 * chapter is assembled in CatalogBook.tsx. */
export const REMAINS_LIMO_TEXT =
  "<p>So here is the not-so-shocking tale of modern society:</p><p>“Let's live and die by a single moral code, above ALL others:<br />THE NUMBER MUST GO UP.”</p><p>“让我们死守这条道德准则，高于其他一切：<br />一切向钱看。”</p>";

export const SERIES_PLATES: Record<string, CatalogItem[]> = {
  artempath: [
    // Her directions (2026-11-11, alternative to PR #249): the four
    // images that stood with her February 15, 2018 Rothko post stand
    // together on ONE grid page, immediately AFTER the diary page (she
    // had the two pages swapped; see PLATE_GRID_GROUPS and
    // SERIES_PLATE_ANCHORS in CatalogBook.tsx). On that page the images
    // print with no work title and no year (her direction: 「这页图不
    // 需要标作品名和年份」) — the titles stay here in the catalog data,
    // and the descriptions below still describe what each image shows;
    // no source is printed, per her book rule.
    plate(
      "Mushroom cloud", "2018", "2018",
      "Mushroom cloud of an atomic bomb test.",
      "原子弹试验的蘑菇云。",
      "/book/artempath/mushroom-cloud.jpg",
    ),
    plate(
      "Red horizon", "2018", "2018",
      "A red field, crossed by a pale line at the horizon.",
      "一片红色，一条浅色的线横在地平线处。",
      "/book/artempath/red-horizon.jpg",
    ),
    plate(
      "Painting in dark red", "2018", "2018",
      "A painting in dark red, on a wall.",
      "一幅暗红色的画，在墙上。",
      "/book/artempath/dark-red-painting.jpg",
    ),
    plate(
      "Orange over blue", "2018", "2018",
      "Orange over blue, a detail.",
      "上橙下蓝，局部。",
      "/book/artempath/orange-blue-detail.jpg",
    ),
    plate(
      "Art.empath.io at San Francisco Museum of Modern Art (SFMOMA)", "2018 San Francisco Museum of Modern Art (SFMOMA), San Francisco", "2018",
      "Installation view, in front of Rothko's No.14, May 6, 2018.",
      "展览现场，罗斯科《No.14》前，2018 年 5 月 6 日。",
      "/book/artempath/sfmoma-bench.jpg",
    ),
    plate(
      "The thermal printer", "2018", "2018",
      "The system's thermal printer, printing Rothko's own words for a visitor to take away.",
      "系统的热敏打印机，正在打印罗斯科的话，打印件可以带走。",
      "/book/artempath/printer.jpg",
    ),
    plate(
      "The printer, from the front", "2018 San Francisco Museum of Modern Art (SFMOMA), San Francisco", "2018",
      "Close-up of the thermal printer; a printed response is coming out.",
      "热敏打印机正面特写，一张打印出的回应正从机器里出来。",
      "/book/artempath/printer-front.jpg",
    ),
    plate(
      "Interacting at SFMOMA", "2018 San Francisco Museum of Modern Art (SFMOMA), San Francisco", "2018",
      "Installation view, in front of Rothko's No.14.",
      "展览现场，罗斯科《No.14》前。",
      "/book/artempath/interface-sf.jpg",
    ),
    plate(
      "A visitor at the bench", "2018 San Francisco Museum of Modern Art (SFMOMA), San Francisco", "2018",
      "Installation view; a visitor seated at the system, in front of Rothko's No.14.",
      "展览现场，一位观众坐在系统前，身后是罗斯科的《No.14》。",
      "/book/artempath/sfmoma-visitor.jpg",
    ),
    plate(
      "Field documentation, SFMOMA", "2018 San Francisco Museum of Modern Art (SFMOMA), San Francisco", "2018",
      "Installation view, May 6, 2018.",
      "展览现场，2018 年 5 月 6 日。",
      "/book/artempath/sfmoma-grid.jpg",
    ),
    plate(
      "Viewer responses, No.14", "2018 San Francisco Museum of Modern Art (SFMOMA), San Francisco", "2018",
      "Sample viewer responses gathered for Rothko's No.14, shown in the system's virtual printer.",
      "为罗斯科《No.14》收集的观众回应样本，显示在系统的虚拟打印机中。",
      "/book/artempath/responses-rothko.jpg",
    ),
    plate(
      "Art.empath.io at the Anderson Collection", "2018 Anderson Collection, Stanford University", "2018",
      "Installation view, in front of Joan Mitchell's Begin, Again IV (1985), May 11, 2018.",
      "展览现场，琼·米切尔《Begin, Again IV》（1985）前，2018 年 5 月 11 日。",
      "/book/artempath/anderson-wide.jpg",
    ),
    plate(
      "The gallery, Anderson Collection", "2018 Anderson Collection, Stanford University", "2018",
      "Wide installation view; the system standing in the gallery, May 11, 2018.",
      "展览现场全景，系统立在展厅里，2018 年 5 月 11 日。",
      "/book/artempath/anderson-gallery.jpg",
    ),
    plate(
      "Interacting at the Anderson Collection", "2018 Anderson Collection, Stanford University", "2018",
      "Installation view, in front of Mitchell's painting.",
      "展览现场，米切尔的画前。",
      "/book/artempath/interface-and.jpg",
    ),
    plate(
      "The system at the Anderson Collection", "2018 Anderson Collection, Stanford University", "2018",
      "The terminal from the front: screen, keyboard, printer and the project label beside it.",
      "终端正面：屏幕、键盘、打印机，旁边是项目说明牌。",
      "/book/artempath/anderson-system.jpg",
    ),
    plate(
      "Begin, Again IV, the bench and the system", "2018 Anderson Collection, Stanford University", "2018",
      "Installation view; the painting, the bench and the system in one frame.",
      "展览现场，画、长椅与系统同框。",
      "/book/artempath/mitchell-bench.jpg",
    ),
    plate(
      "Artist statement and response database", "2018 Anderson Collection, Stanford University", "2018",
      "Visualization of the artist statement and viewer response database for Begin, Again IV.",
      "《Begin, Again IV》的艺术家陈述与观众回应数据库可视化。",
      "/book/artempath/responses-mitchell.jpg",
    ),
    plate(
      "Taking the printout away", "2018 Anderson Collection, Stanford University", "2018",
      "Installation view; a visitor collects the printed response.",
      "展览现场，一位观众取走打印出的回应。",
      "/book/artempath/visualization.jpg",
    ),
    plate(
      "Collecting the printout", "2018 Anderson Collection, Stanford University", "2018",
      "A visitor collects the printed response at the Anderson Collection.",
      "一位观众在安德森收藏馆取走打印出的回应。",
      "/book/artempath/anderson-printout.jpg",
    ),
    plate(
      "Field documentation, Anderson Collection", "2018 Anderson Collection, Stanford University", "2018",
      "Installation view, May 11, 2018.",
      "展览现场，2018 年 5 月 11 日。",
      "/book/artempath/anderson-grid.jpg",
    ),
  ],
  immemory: [
    plate(
      "IMMEMORY open call", "2020", "2020",
      "The open call poster of IMMEMORY: On COVID-19, published on the project's website.",
      "《IMMEMORY：新冠记忆》发布在项目网站上的公开征集海报。",
      "/book/immemory/open-call.jpg",
    ),
    plate(
      "The 25th Webby Awards nominees", "2021 The Webby Awards", "2021",
      "IMMEMORY was one of the five official nominees for the 2021 Webby Awards in the Cultural Websites category.",
      "IMMEMORY 是 2021 年威比奖文化网站类的五位官方提名者之一。",
      "/book/immemory/webby-nominees.jpg",
    ),
    plate(
      "Viewing Room One: Discourse", "2020 covid-immemory.com", "2020",
      "Viewing Room One of the IMMEMORY website, 'Discourse', screenshot, captured 2026.",
      "IMMEMORY 网站第一展厅「话语」，页面截图，2026 年截取。",
      "/book/immemory/site-room1.jpg",
    ),
    plate(
      "Drawings by Federico Alcaro", "2020 Venice, Italy", "2020",
      "The work's page on the IMMEMORY website, screenshot, captured 2026. Federico Alcaro's drawings, shown in Viewing Room One.",
      "IMMEMORY 网站上的作品页截图，2026 年截取。Federico Alcaro 的素描，展于第一展厅。",
      "/book/immemory/site-work-alcaro.jpg",
    ),
    plate(
      "Juanita Rea's Poems", "2020 Durban, South Africa", "2020",
      "The work's page on the IMMEMORY website, screenshot, captured 2026. Three poems by Juanita Rea, shown in Viewing Room One.",
      "IMMEMORY 网站上的作品页截图，2026 年截取。Juanita Rea 的三首诗，展于第一展厅。",
      "/book/immemory/site-work-juanita-rea.jpg",
    ),
    plate(
      "My Name Is Sami", "2020 Berlin, Germany", "2020",
      "The work's page on the IMMEMORY website, screenshot, captured 2026. Daniela Lucato's short film (HD colour, 3 minutes 45 seconds), shown in Viewing Room One.",
      "IMMEMORY 网站上的作品页截图，2026 年截取。Daniela Lucato 的短片（高清彩色，3 分 45 秒），展于第一展厅。",
      "/book/immemory/site-work-sami.jpg",
    ),
    plate(
      "Viewing Room Two: Diaries", "2020 covid-immemory.com", "2020",
      "Viewing Room Two of the IMMEMORY website, 'Diaries', screenshot, captured 2026.",
      "IMMEMORY 网站第二展厅「日记」，页面截图，2026 年截取。",
      "/book/immemory/site-room2.jpg",
    ),
    plate(
      "Paintings by Kate Bortsova", "2020 Ukraine", "2020",
      "The work's page on the IMMEMORY website, screenshot, captured 2026. Kate Bortsova's painting Dance of Life (acrylic on canvas, 150 x 250 cm, March 2020), shown in Viewing Room Two.",
      "IMMEMORY 网站上的作品页截图，2026 年截取。Kate Bortsova 的绘画《Dance of Life》（布面丙烯，150 x 250 cm，2020 年 3 月），展于第二展厅。",
      "/book/immemory/site-work-bortsova.jpg",
    ),
    plate(
      "Creative Face Masks", "2020 Sintra, Portugal", "2020",
      "The work's page on the IMMEMORY website, screenshot, captured 2026. Cristina Rodo's felt face masks, shown in Viewing Room Two.",
      "IMMEMORY 网站上的作品页截图，2026 年截取。Cristina Rodo 的毛毡面具作品，展于第二展厅。",
      "/book/immemory/site-work-face-masks.jpg",
    ),
    plate(
      "Sonnet Corona", "2020 New York, United States", "2020",
      "The work's page on the IMMEMORY website, screenshot, captured 2026. Nick Montfort's computer-generated sonnets, shown in Viewing Room Two.",
      "IMMEMORY 网站上的作品页截图，2026 年截取。Nick Montfort 的计算机生成十四行诗，展于第二展厅。",
      "/book/immemory/site-work-sonnet-corona.jpg",
    ),
    plate(
      "From the pandemic journal page", "2020 chunwang.me", "2020",
      "An image from the artist's pandemic journal page (February 24, 2020), included here as a placeholder plate.",
      "疫情日志页配图（2020 年 2 月 24 日），此处为占位图版。",
      "/book/immemory/journal-01.jpg",
    ),
    plate(
      "From the pandemic journal page", "2020 chunwang.me", "2020",
      "An image from the artist's pandemic journal page (February 24, 2020), included here as a placeholder plate.",
      "疫情日志页配图（2020 年 2 月 24 日），此处为占位图版。",
      "/book/immemory/journal-02.jpg",
    ),
    plate(
      "From the pandemic journal page", "2020 chunwang.me", "2020",
      "An image from the artist's pandemic journal page (February 24, 2020), included here as a placeholder plate.",
      "疫情日志页配图（2020 年 2 月 24 日），此处为占位图版。",
      "/book/immemory/journal-03.jpg",
    ),
    plate(
      "From the pandemic journal page", "2020 chunwang.me", "2020",
      "An image from the artist's pandemic journal page (February 24, 2020), included here as a placeholder plate.",
      "疫情日志页配图（2020 年 2 月 24 日），此处为占位图版。",
      "/book/immemory/journal-04.jpg",
    ),
    plate(
      "From the pandemic journal page", "2020 chunwang.me", "2020",
      "An image from the artist's pandemic journal page (February 24, 2020), included here as a placeholder plate.",
      "疫情日志页配图（2020 年 2 月 24 日），此处为占位图版。",
      "/book/immemory/journal-05.jpg",
    ),
    plate(
      "From the pandemic journal page", "2020 chunwang.me", "2020",
      "An image from the artist's pandemic journal page (February 24, 2020), included here as a placeholder plate.",
      "疫情日志页配图（2020 年 2 月 24 日），此处为占位图版。",
      "/book/immemory/journal-06.jpg",
    ),
    plate(
      "From the pandemic journal page", "2020 chunwang.me", "2020",
      "An image from the artist's pandemic journal page (February 24, 2020), included here as a placeholder plate.",
      "疫情日志页配图（2020 年 2 月 24 日），此处为占位图版。",
      "/book/immemory/journal-07.jpg",
    ),
    plate(
      "From the pandemic journal page", "2020 chunwang.me", "2020",
      "An image from the artist's pandemic journal page (February 24, 2020), included here as a placeholder plate.",
      "疫情日志页配图（2020 年 2 月 24 日），此处为占位图版。",
      "/book/immemory/journal-10.jpg",
    ),
    plate(
      "From the pandemic journal page", "2020 chunwang.me", "2020",
      "An image from the artist's pandemic journal page (February 24, 2020), included here as a placeholder plate.",
      "疫情日志页配图（2020 年 2 月 24 日），此处为占位图版。",
      "/book/immemory/journal-13.jpg",
    ),
    plate(
      "From the pandemic journal page", "2020 chunwang.me", "2020",
      "An image from the artist's pandemic journal page (February 24, 2020), included here as a placeholder plate.",
      "疫情日志页配图（2020 年 2 月 24 日），此处为占位图版。",
      "/book/immemory/journal-14.jpg",
    ),
    plate(
      "From the pandemic journal page", "2020 chunwang.me", "2020",
      "An image from the artist's pandemic journal page (February 24, 2020), included here as a placeholder plate.",
      "疫情日志页配图（2020 年 2 月 24 日），此处为占位图版。",
      "/book/immemory/journal-15.jpg",
    ),
    plate(
      "From the pandemic journal page", "2020 chunwang.me", "2020",
      "An image from the artist's pandemic journal page (February 24, 2020), included here as a placeholder plate.",
      "疫情日志页配图（2020 年 2 月 24 日），此处为占位图版。",
      "/book/immemory/journal-16.jpg",
    ),
    plate(
      "From the pandemic journal page", "2020 chunwang.me", "2020",
      "An image from the artist's pandemic journal page (February 24, 2020), included here as a placeholder plate.",
      "疫情日志页配图（2020 年 2 月 24 日），此处为占位图版。",
      "/book/immemory/journal-17.jpg",
    ),
    plate(
      "From the pandemic journal page", "2020 chunwang.me", "2020",
      "An image from the artist's pandemic journal page (February 24, 2020), included here as a placeholder plate.",
      "疫情日志页配图（2020 年 2 月 24 日），此处为占位图版。",
      "/book/immemory/journal-18.jpg",
    ),
    plate(
      "From the pandemic journal page", "2020 chunwang.me", "2020",
      "An image from the artist's pandemic journal page (February 24, 2020), included here as a placeholder plate.",
      "疫情日志页配图（2020 年 2 月 24 日），此处为占位图版。",
      "/book/immemory/journal-19.jpg",
    ),
  ],
  negotiated: [
    plate(
      "The pavilion's opening screen", "2025 The Wrong Biennale, 7th Edition", "2025",
      "The opening screen of the Negotiated Intelligence website: a robotic arm at work in the 3D archive, beneath the words 'I am human'.",
      "《协商智能》网站的首屏：3D 档案空间里，机械臂正在工作，上方是「I am human」的字样。",
      "/book/negotiated/pavilion-entrance.jpg",
    ),
    plate(
      "Curator's diary page", "June 23, 2025", "2025",
      "A page from the curator's diary, June 23, 2025: on creative autonomy and the tyranny of efficiency.",
      "策展人日记的一页，2025 年 6 月 23 日，写创作自主与效率的暴政。",
      "/book/negotiated/diary-page.jpg",
    ),
    plate(
      "Elsewhere Gallery", "Daria Belkina The Wrong Biennale, 7th Edition", "2025",
      "Elsewhere Gallery by Daria Belkina: the tiled gallery interior that holds her moving-image work, as the pavilion's 3D archive presents it.",
      "Daria Belkina 的《Elsewhere Gallery》：一间瓷砖画廊的内部，陈列着艺术家的影像作品，是它在展亭 3D 档案中的样子。",
      "/book/negotiated/work-elsewhere.jpg",
    ),
    plate(
      "Ave Maria", "Marie Le Moigne The Wrong Biennale, 7th Edition", "2025",
      "Ave Maria by Marie Le Moigne: the work's process layers in the archive, from self-portrait and AI prompt to print and embroidery.",
      "Marie Le Moigne 的《Ave Maria》：作品在档案中的流程图层，从自拍、AI 提示词，一路到打印与刺绣。",
      "/book/negotiated/work-ave-maria.jpg",
    ),
    plate(
      "Fractured Star Projections", "Aaron Oldenburg The Wrong Biennale, 7th Edition", "2025",
      "Fractured Star Projections by Aaron Oldenburg: the artist's handwritten notes and star-projection diagrams, layered in the archive.",
      "Aaron Oldenburg 的《Fractured Star Projections》：艺术家的手写笔记与星图投影，在档案里层层叠放。",
      "/book/negotiated/work-fractured-star.jpg",
    ),
    plate(
      "Silence is not the Absence of Speech", "Margarita Wenzel The Wrong Biennale, 7th Edition", "2025",
      "Silence is not the Absence of Speech by Margarita Wenzel: a one-channel soundpiece performed by a designed voice, its phrases radiating across the archive layer.",
      "Margarita Wenzel 的《Silence is not the Absence of Speech》：一件由设计出的声音演绎的单声道声音作品，语句在档案图层上放射开来。",
      "/book/negotiated/work-silence.jpg",
    ),
    plate(
      "Chimera Haiku", "Marcie Begleiter The Wrong Biennale, 7th Edition", "2025",
      "Chimera Haiku by Marcie Begleiter: the work's dated haiku journal pages and images, layered in the archive.",
      "Marcie Begleiter 的《Chimera Haiku》：作品里带日期的俳句日志页与影像，在档案中层层展开。",
      "/book/negotiated/work-chimera-haiku.jpg",
    ),
    plate(
      "Dierenleven", "Vero Szűcs and Max Noichl The Wrong Biennale, 7th Edition", "2025",
      "Dierenleven by Vero Szűcs and Max Noichl: the vintage animal book Dierenleven in Artis, set beside the work's prompt layers in the archive.",
      "Vero Szűcs 与 Max Noichl 的《Dierenleven》：老动物图鉴《Dierenleven in Artis》的原书，与作品的提示词层并置在档案里。",
      "/book/negotiated/work-dierenleven.jpg",
    ),
    plate(
      "Mythology", "Slitrobo The Wrong Biennale, 7th Edition", "2025",
      "Mythology by Slitrobo: thirty audiovisual pieces arranged as a wheel of spherical specimens, the robot artist's work as it sits in the archive.",
      "Slitrobo 的《Mythology》：30 件视听作品排成一圈球体标本，这位机器人艺术家的作品在档案中的样子。",
      "/book/negotiated/work-mythology.jpg",
    ),
    // Her direction (2026-11-17): stills from her own video work
    // In the Spirit of the 21st Century (2024) close this section.
    // They carry no anchor, so they stand after the text, at the
    // section's end. The first is the second image of her Instagram
    // post of the work (instagram.com/p/DE-iZHuuM9C); the second is
    // the diptych she sent that day (its black centre bar made
    // white, at her direction; nothing else in the picture
    // touched). The pair first stood diptych-first; she swapped
    // their order on 2026-11-18, when the plates also gained their
    // Chinese title (《21世纪精神》, set here as the bare titleZh;
    // the caption renderer adds the 《》). The Chinese meta line is
    // our rendering of "Video stills, 2024", pending her veto.
    // Both plates' description sentences were removed at her
    // direction (2026-11-17); the plates carry caption only.
    // Her direction (2026-11-18, later): the pair gains two texts,
    // hers verbatim — the section's reading list below the diptych
    // on the recto (the same list the section text prints, in the
    // form she settled: original-language titles, no book-title
    // brackets, Paglen's year plain 2016), and a paragraph above
    // the single still on the verso. That paragraph first stood as
    // a Chinese text (hers, verbatim); later the same day she
    // moved the Chinese paragraph onto its own page before the
    // pair (NI_STILLS_LEAD_TEXT above) and put a bilingual
    // paragraph — English block, then Chinese block, hers
    // verbatim — in its place above the still. The texts print as
    // book body text, outside the captions, which stay as they are.
    // Her direction (2026-11-19): the pair's one caption — the
    // diptych's, the only one the consolidated stills page prints —
    // carries her name: she is the video's author, and the page
    // must say so. The name stands first in the meta line, the
    // book's standing way of crediting an artist in a caption
    // (compare the other pavilion plates above: "Daria Belkina ·
    // The Wrong Biennale, 7th Edition"), in both languages —
    // "Chun Wang · Video stills, 2024" / "王淳 · 视频静帧 2024年".
    // The single still's record is untouched: its caption never
    // prints anywhere.
    // Her direction (2026-11-21): the diptych's meta line is
    // recast. The medium names the source — "Video stills (from
    // single-channel video)" / "视频静帧（选自单频视频）" — and the
    // year stands once, at the very end, with no 年. The bilingual
    // line interleaves: the author pair first ("Chun Wang 王淳"),
    // then the medium pair, then ", 2024"; it rides on the
    // record's metaBoth, while metaLine and metaZh carry the
    // single-language forms ("Chun Wang · Video stills (from
    // single-channel video), 2024" / "王淳 · 视频静帧（选自
    // 单频视频）, 2024") the caption mechanism derives from.
    plate(
      "In the Spirit of the 21st Century", "Video stills, 2024", "2024",
      "",
      "",
      "/book/negotiated/spirit-21st-century-still.jpg",
      "21世纪精神",
      "视频静帧 2024年",
      {
        above:
          "<p>Ah, the glamorous cover being the story they sell: AI for humanity, curing disease, abundance for all.<br />The shinier the mission looks,<br />the less anyone asks what's hidden underneath it.<br />Wealth extraction works best when it looks like salvation.</p><p>啊，光鲜的封面正是他们兜售的故事：AI 为了人类，治愈疾病，人人富足。<br />使命看上去越闪亮，<br />越没有人追问它底下掩藏着什么。<br />财富的榨取，在看起来像救赎的时候，最为奏效。</p>",
      },
    ),
    plate(
      "In the Spirit of the 21st Century", "Chun Wang Video stills (from single-channel video), 2024", "2024",
      "",
      "",
      "/book/negotiated/spirit-21st-century-stills.jpg",
      "21世纪精神",
      "王淳 视频静帧（选自单频视频）, 2024",
      {
        below:
          "<p><strong>Further Readings 延伸阅读</strong></p><p>Christian Boltanski, <em>Les Archives de C.B.</em> (1989)<br />The Atlas Group (Walid Raad), <em>Hostage: The Bachar Tapes</em> (2001)<br />Harun Farocki, <em>Workers Leaving the Factory in Eleven Decades</em> (2006)<br />Hito Steyerl, <em>How Not to Be Seen</em> (2013)<br />Trevor Paglen, <em>Machine Visions</em> (2016)<br />Kate Crawford, <em>Atlas of AI</em> (2021)</p>",
      },
      "Chun Wang 王淳 Video stills (from single-channel video) 视频静帧（选自单频视频）, 2024",
    ),
  ],
  feedscanner: [
    plate(
      "Feed Scanner", "2018", "2018",
      "The Feed Scanner project visual: the scanner at work over the feed, and the reading spread it produces.",
      "Feed Scanner 的项目视觉：扫描器在信息流上工作，以及它生成的阅读版面。",
      "/book/feedscanner/poster.jpg",
      "信息流扫描仪",
    ),
    plate(
      "Scanner ON", "2018", "2018",
      "Scanner ON: the feed darkened, the scan line moving down the page.",
      "扫描开启：信息流变暗，扫描线沿页面向下移动。",
      "/book/feedscanner/interface-1.jpg",
    ),
    plate(
      "Scanner OFF", "2018", "2018",
      "Scanner OFF: the Facebook news feed as it is, ads and suggested posts included.",
      "扫描关闭：Facebook 信息流原貌，广告与推荐帖子俱在。",
      "/book/feedscanner/interface-2.jpg",
    ),
    plate(
      "The reading interface", "2018", "2018",
      "The reading interface that accompanies Feed Scanner: posts laid out like the pages of a book.",
      "与 Feed Scanner 配套的阅读界面：帖子像书页一样排布。",
      "/book/feedscanner/interface-3.jpg",
    ),
    plate(
      "Feed Scanner installed", "2018 Stanford", "2018",
      "Installation view: the live feed on one screen, the reading interface on the other.",
      "展览现场：一个屏幕是实时信息流，另一个是阅读界面。",
      "/book/feedscanner/installation.jpg",
    ),
  ],
  unfinished: [
    plate(
      "Unfinished Archive: The Life of An Automatic Visual Artist", "2023", "2023",
      "The poster that sums up the system: The Automatic Career of a Visual Artist, a visual artist's whole professional life, from making work to writing herself into art history, automated with AIGC tools.",
      "概括这套系统的海报：《视觉艺术家的全自动职业生涯》，一位视觉艺术家的整个职业生涯，从创作到把自己写进艺术史，被 AIGC 工具全方位自动化。",
      "/book/unfinished/poster.jpg",
      "未完成的档案：一位自动视觉艺术家的一生",
    ),
  ],
  google: [
    plate(
      "Google Searches", "2019", "2019",
      "Frames from the silent movie whose script is a year of the artist's Google searches.",
      "无声电影的画面：它的剧本是艺术家一年的谷歌搜索记录。",
      "/book/google/poster.jpg",
      "谷歌搜索",
    ),
    plate(
      "From the film", "2019", "2019",
      "A frame from the Google Searches film: searches as the brain's direct output to the internet.",
      "《谷歌搜索》电影的一帧：搜索是大脑直接向互联网的输出。",
      "/book/google/film-still.jpg",
    ),
    plate(
      "From the film", "2019", "2019",
      "“Train ticket to Madrid from Barcelona”: the searches of a trip, projected as a silent film.",
      "“从巴塞罗那到马德里的火车票”：一次旅行的搜索，被放映成一部无声电影。",
      "/book/google/interface.jpg",
    ),
    plate(
      "Making your own", "2019", "2019",
      "Following the artist's instructions, anyone can create their own Google Searches movie.",
      "按照艺术家的说明，任何人都可以制作自己的《谷歌搜索》电影。",
      "/book/google/instructions.jpg",
    ),
    plate(
      "The Waste Land, Akbank Sanat", "Akbank Sanat, Istanbul", "2022",
      "Google Searches in The Waste Land exhibition at Akbank Sanat, Istanbul.",
      "《谷歌搜索》在伊斯坦布尔 Akbank Sanat 的《The Waste Land》展览中。",
      "/book/google/exhibition-1.jpg",
    ),
    plate(
      "Exhibition documentation", "Akbank Sanat, Istanbul", "2022",
      "The work's documentation card at The Waste Land: Google Searches, 2019, in various sizes.",
      "《The Waste Land》展览中的作品信息卡：《谷歌搜索》，2019，尺寸可变。",
      "/book/google/exhibition-2.jpg",
    ),
  ],
  // Slightly Useful Objects opens the "shop" chapter (Visions in Ceramics is
  // merged into it). Unlike the other keys in this record, this array is not
  // rendered as its own series chapter: CatalogBook prepends it to the shop
  // chapter's catalog plates, in this order, at the artist's request
  // (2026-10-24). Images are from her own Instagram posts and reels.
  // Captions carry each work's name, medium and exhibition facts wherever
  // her posts and shop records give them (her rule, 2026-10-24); where no
  // formal title is on record the plate keeps the series name.
  shop: [
    plate(
      "Slightly Useful Objects", "2026 Video still 视频截图", "2026",
      "A melting clock drapes over the counter of a miniature café, hand-built in polymer clay. Video still from the artist's Instagram reel, September 29, 2026.",
      "一只融化的钟搭在聚合物粘土手工捏制的微型咖啡馆柜台上。视频截图，取自艺术家的 Instagram 短片，2026 年 9 月 29 日。",
      "/book/suo/clock-frame.jpg",
    ),
    plate(
      "Slightly Useful Objects", "2026 Photograph 照片", "2026",
      "A strawberry shortcake earring from the Slightly Useful Objects series, worn. Hand-sculpted polymer clay. Photograph from the artist's Instagram post, October 10, 2026.",
      "Slightly Useful Objects 系列的草莓短蛋糕耳环佩戴图，手工捏制的聚合物粘土。照片取自艺术家的 Instagram 帖子，2026 年 10 月 10 日。",
      "/book/suo/earring.jpg",
    ),
    plate(
      "Slightly Useful Objects", "2026 Photograph 照片", "2026",
      "Two hand-sculpted polymer clay rings, worn: a bacon-and-egg ring and a strawberry shortcake ring. From the post that introduced the Slightly Useful Objects series, September 12, 2026.",
      "两枚手工捏制的聚合物粘土戒指，佩戴中：一枚培根蛋，一枚草莓短蛋糕。出自介绍 Slightly Useful Objects 系列的那条帖子，2026 年 9 月 12 日。",
      "/book/suo/hands.jpg",
    ),
    plate(
      "Slightly Useful Objects", "2026 Video still 视频截图", "2026",
      "Strawberry shortcake earrings resting on oyster shells at the artist's stall, Lately Cafe local market near Court Square station, October 10, 2026. Video still from the artist's Instagram reel.",
      "草莓短蛋糕耳环放在牡蛎壳上，在艺术家的摊位上。Lately Cafe 本地市集（Court Square 站附近），2026 年 10 月 10 日。视频截图，取自艺术家的 Instagram 短片。",
      "/book/suo/market-still.jpg",
    ),
    plate(
      "Leaky Boundaries: After Hours Altar 渗漏的边界：下班后的祭坛", "2026 Stoneware 炻器", "2026",
      "A tiny worker asleep beside his computer, beneath a leaning pink candle. Hand-built stoneware with glaze, candle, dried grass and miniature figures, approx. 13 × 20 × 46 cm. Exhibited in Leaky Boundaries, the ceramics group exhibition of the 13th LIC Open Art Festival, Long Island City. Photograph from the artist's Instagram post, September 24, 2026.",
      "一个小职员在电脑旁睡去，头顶斜倚着一支粉色蜡烛。手建炻器，施釉，配蜡烛、干草与微型人偶，约 13 × 20 × 46 厘米。曾展于长岛城第 13 届 LIC Open Art Festival 的陶瓷群展《Leaky Boundaries》。照片取自艺术家的 Instagram 帖子，2026 年 9 月 24 日。",
      "/book/suo/candle.jpg",
    ),
  ],
};

/**
 * Extra plates appended to the Reflections in the Death Valley chapter: the SFMOMA-featured
 * Reflections in the Death Valley photographs, from the artist's project
 * site. The other SFMOMA Submission Friday works' images are stored under
 * public/book/sfmoma/ for the day their placement in the book is decided.
 */
export const DEATH_VALLEY_PLATES: CatalogItem[] = [1, 2, 3].map((n) => ({
  title: "Reflections in the Death Valley",
  titleZh: "死亡谷的倒影",
  metaLine: "2017 San Francisco Museum of Modern Art (SFMOMA) Submission Friday",
  mediumZh: "摄影作品",
  year: "2017",
  description:
    "<p>A figure holds a reflection of the valley up to the valley itself.<br />一个人把死亡谷的倒影，举到死亡谷本身面前。</p>",
  category: "Photography",
  image_url: `/book/sfmoma/death-valley-${n}.jpg`,
  fallback_image_url: `/book/sfmoma/death-valley-${n}.jpg`,
}));

/**
 * Extra plate appended at the end of the Sahara chapter: the carved
 * madrasa doorway in Marrakech from her travel note of November 24,
 * 2022 — half of it in deep shadow, half cut by sunlight, the passage
 * her note describes ("神学院门楣纹饰的每处凹凸被阳光切割为阴阳向背
 * 的美丽局部"). The note itself stands in the chapter's essay (see
 * SAHARA_NOTE in CatalogBook.tsx); this is its photograph. The
 * photograph is untitled, so the caption follows the chapter's own
 * plate: the medium line with the year, and the place line in the
 * description, as the Sahara plate prints "Sahara, 2021." The place
 * line names country and city in both languages (her direction,
 * 2026-12-01: the caption must print the place); the year stands in
 * the meta line alone and is not repeated in the place line.
 */
export const SAHARA_EXTRA_PLATES: CatalogItem[] = [
  {
    title: "",
    titleZh: null,
    metaLine: "2022 Photography",
    mediumZh: "摄影作品",
    year: "2022",
    description: "Marrakech, Morocco.<br />摩洛哥马拉喀什。",
    category: "Inner Wilderness",
    image_url: "/book/sahara/marrakech-madrasa.jpg",
    fallback_image_url: "/book/sahara/marrakech-madrasa.jpg",
  },
];

/**
 * The nine contact sheets of the Sahara series, printed whole, one
 * sheet per plate, immediately after the series' title card. The
 * artist directed (2026-12-01) that each sheet stands as a single
 * plate exactly as she made it — the collage is the work — with the
 * black ground reversed to white; the photographs themselves and the
 * archive labels (file names and timestamps) are untouched. The order
 * follows the sheets' time spans: evening, then night, then morning.
 * Captions carry the place line only, as the chapter's plates do.
 */
export const SAHARA_SHEET_PLATES: CatalogItem[] = [
  {
    title: "",
    titleZh: null,
    metaLine: "2022 Photography",
    mediumZh: "摄影作品",
    year: "2022",
    description: "Sahara, Morocco.<br />摩洛哥撒哈拉。",
    category: "Inner Wilderness",
    image_url: "/book/sahara/sheet-01.jpg",
    fallback_image_url: "/book/sahara/sheet-01.jpg",
  },
  {
    title: "",
    titleZh: null,
    metaLine: "2022 Photography",
    mediumZh: "摄影作品",
    year: "2022",
    description: "Sahara, Morocco.<br />摩洛哥撒哈拉。",
    category: "Inner Wilderness",
    image_url: "/book/sahara/sheet-02.jpg",
    fallback_image_url: "/book/sahara/sheet-02.jpg",
  },
  {
    title: "",
    titleZh: null,
    metaLine: "2022 Photography",
    mediumZh: "摄影作品",
    year: "2022",
    description: "Sahara, Morocco.<br />摩洛哥撒哈拉。",
    category: "Inner Wilderness",
    image_url: "/book/sahara/sheet-03.jpg",
    fallback_image_url: "/book/sahara/sheet-03.jpg",
  },
  {
    title: "",
    titleZh: null,
    metaLine: "2022 Photography",
    mediumZh: "摄影作品",
    year: "2022",
    description: "Sahara, Morocco.<br />摩洛哥撒哈拉。",
    category: "Inner Wilderness",
    image_url: "/book/sahara/sheet-04.jpg",
    fallback_image_url: "/book/sahara/sheet-04.jpg",
  },
  {
    title: "",
    titleZh: null,
    metaLine: "2022 Photography",
    mediumZh: "摄影作品",
    year: "2022",
    description: "Sahara, Morocco.<br />摩洛哥撒哈拉。",
    category: "Inner Wilderness",
    image_url: "/book/sahara/sheet-05.jpg",
    fallback_image_url: "/book/sahara/sheet-05.jpg",
  },
  {
    title: "",
    titleZh: null,
    metaLine: "2022 Photography",
    mediumZh: "摄影作品",
    year: "2022",
    description: "Sahara, Morocco.<br />摩洛哥撒哈拉。",
    category: "Inner Wilderness",
    image_url: "/book/sahara/sheet-06.jpg",
    fallback_image_url: "/book/sahara/sheet-06.jpg",
  },
  {
    title: "",
    titleZh: null,
    metaLine: "2022 Photography",
    mediumZh: "摄影作品",
    year: "2022",
    description: "Sahara, Morocco.<br />摩洛哥撒哈拉。",
    category: "Inner Wilderness",
    image_url: "/book/sahara/sheet-07.jpg",
    fallback_image_url: "/book/sahara/sheet-07.jpg",
  },
  {
    title: "",
    titleZh: null,
    metaLine: "2022 Photography",
    mediumZh: "摄影作品",
    year: "2022",
    description: "Sahara, Morocco.<br />摩洛哥撒哈拉。",
    category: "Inner Wilderness",
    image_url: "/book/sahara/sheet-08.jpg",
    fallback_image_url: "/book/sahara/sheet-08.jpg",
  },
  {
    title: "",
    titleZh: null,
    metaLine: "2022 Photography",
    mediumZh: "摄影作品",
    year: "2022",
    description: "Sahara, Morocco.<br />摩洛哥撒哈拉。",
    category: "Inner Wilderness",
    image_url: "/book/sahara/sheet-09.jpg",
    fallback_image_url: "/book/sahara/sheet-09.jpg",
  },
];

/**
 * Extra plates appended at the end of the El Otro, El Mismo chapter:
 * photographs from the series' puppetry portraits — first a black-and-white
 * one, a figure in a white doll dress slumped over a striped box, strings
 * tied to her arms; then its warm-colour companion, a girl with long dark
 * hair, head bowed, red ropes tied to her wrists. The artist sent both on
 * 2026-11-10 and directed them into the book's El Otro section, the same
 * day they joined the series on chunwang.art. The works are untitled,
 * like the series plate that already closes the chapter (photography
 * id 8, likewise untitled), and her records give them no year or
 * location, so the captions print the medium line only. Their titles
 * stay empty: the book never prints "Untitled" as a work name (her
 * rule, 2026-11-10).
 */
export const EL_OTRO_EXTRA_PLATES: CatalogItem[] = [
  {
    title: "",
    titleZh: null,
    metaLine: "Photography",
    mediumZh: "摄影作品",
    year: "",
    category: "Inner Wilderness",
    image_url: "/book/elotro/marionette-box.jpg",
    fallback_image_url: "/book/elotro/marionette-box.jpg",
  },
  {
    title: "",
    titleZh: null,
    metaLine: "Photography",
    mediumZh: "摄影作品",
    year: "",
    category: "Inner Wilderness",
    image_url: "/book/elotro/red-ropes.jpg",
    fallback_image_url: "/book/elotro/red-ropes.jpg",
  },
];

/**
 * The Anahuacalli Museum photograph that stands with the Remains
 * essay (her direction, 2026-12-01): the pottery figurines at Diego
 * Rivera's museum, the series' source. It leads the chapter's
 * plates, ahead of No. 1, the way the Marrakech photograph leads
 * the Sahara plates. The picture already stands on the shop's
 * Remains packet page, in its Provenance section, and keeps that
 * page's caption in both languages, extended at her direction
 * (2026-12-02) with the city and the year the photograph was taken:
 * the museum is in Mexico City, and the year is 2023 — the image
 * file carries no EXIF date, so the year follows the book's own
 * archive text for the same visit (July 12, 2023, Mexico ·
 * Azcapotzalco). It is not a work, so it carries no title, year or
 * medium line — the caption prints the museum line only.
 */
export const REMAINS_PROVENANCE_PLATES: CatalogItem[] = [
  plate(
    "", "", "",
    "Pottery figurines, exhibits from the Anahuacalli Museum, Mexico City, photographed in 2023.",
    "陶俑，Anahuacalli 博物馆展品，墨西哥城，摄于 2023 年。",
    "/products/remains-packet-figurines.jpg",
  ),
];

/**
 * Extra plate appended to the Remains chapter: an untitled collage dated
 * February 14, 2018, cut fragments reassembled on a single sheet. It
 * predates the Remains figurines by five years and shows the book's archive
 * method already at work, so it closes the chapter as the series' origin.
 * The artist asked for it in the book on 2026-10-25.
 */
export const REMAINS_ORIGIN_PLATES: CatalogItem[] = [
  plate(
    "谋杀情人节", "2018 Ink and watercolor on paper", "2018",
    "",
    "",
    "/book/remains/collage-2018.jpg",
  ),
];

/**
 * Full-bleed spread plate (her direction, 2026-11-05; moved 2026-11-10
 * to stand immediately before the Part 5 opener spread, as the last
 * spread of Part 4): Pre-iPhone Era, one of the SFMOMA Submission Friday
 * works, printed across two pages with no margins. The photograph is
 * the used-electronics flat lay from her project site (titled there
 * Pre-iPhone Days); she asked for the spread to be built with this
 * image and will confirm the identification on the PR. She supplied
 * the Chinese title 《前 iPhone 时代》 on 2026-12-06; until then the
 * record carried no titleZh and the Chinese caption printed no
 * title line.
 */
export const PRE_IPHONE_ERA_PLATE: CatalogItem = plate(
  "Pre-iPhone Era", "2018 Photography Featured by San Francisco Museum of Modern Art (SFMOMA)", "2018",
  "Used electronics, photographed from above: a cassette Walkman, an iPod shuffle, a red compact camera, an electronic dictionary, a keypad phone, a watch and a USB drive, with a black mask at the center, joined by unspooled cassette tape.",
  "旧电子设备，俯拍：磁带随身听、iPod shuffle、红色卡片相机、电子词典、按键手机、手表和 U 盘，中间一张黑面具，被抽出的磁带连在一起。",
  "/book/sfmoma/pre-iphone-era.jpg",
  "前 iPhone 时代",
  "2018 摄影作品 旧金山现代艺术博物馆 (SFMOMA) 专题推荐",
);

/**
 * Full-bleed spread plate (her direction, 2026-11-10): an untitled
 * watercolor close-up of a Thai meal — a red tomato dish, leafy greens
 * and a pale fruit — printed across two pages with no margins inside
 * Notes from the Road, after the chapter's essay pages and before its
 * plate run. It fills the book's long-open travel-spread slot (board
 * todo #70); the chapter's own plates stay one to a page. She supplied
 * no title and no year; works in this chapter print no title in their
 * captions (her rule), so the annotation is the place-and-medium
 * lines only, set in white at the spread's bottom-left corner.
 */
export const ROAD_THAILAND_SPREAD_PLATE: CatalogItem = plate(
  "Untitled", "Chiang Mai, Thailand · Watercolor on paper", "",
  "",
  "",
  "/book/road/road-thailand-spread.jpg",
  undefined,
  "泰国清迈 · 纸本水彩",
);

/**
 * Lead plate for the Theater chapter: her photograph of the Bayon
 * temple at Angkor — the face tower head-on, a monk in yellow
 * sitting in the doorway at its foot. She sent the photograph on
 * 2026-12-01 and directed it into the book's Theater section
 * together with her Angkor travel note of December 3, 2024, which
 * stands in the section's text stream in the archive form (see
 * ANGKOR_NOTE in CatalogBook.tsx); the plate leads the chapter's
 * plate run so it stands next to that text, the way the Marrakech
 * plate leads the Sahara chapter. The photograph is untitled, like
 * the chapter's other extra plates, so the caption prints the
 * place line and the medium line only. The year is the post's own
 * date (December 3, 2024), the only date her record gives it.
 */
export const THEATER_ANGKOR_PLATE: CatalogItem[] = [
  {
    title: "",
    titleZh: null,
    metaLine: "2024 Photography",
    mediumZh: "摄影作品",
    year: "2024",
    description: "Angkor, 2024.",
    category: "Inner Wilderness",
    image_url: "/book/theater/angkor-bayon.jpg",
    fallback_image_url: "/book/theater/angkor-bayon.jpg",
  },
];

/**
 * Extra plate for the Residuals chapter: a black-and-white watercolor
 * still life — a teapot seen from above, cups and a fork on a breakfast
 * table, in grey washes. The artist sent it on 2026-11-10 and directed
 * it into the book's Residuals section. She corrected the caption the
 * same evening: no "Untitled" as a work name, so the plate prints no
 * title at all, and the year is 2026, so the whole caption is the one
 * house-format line "2026 · Watercolor on paper · 纸本水彩". It has no
 * shop catalog record: the chapter's plates are split from the
 * watercolor catalog by title, and a record there would also surface
 * in the store's painting catalog, so it is kept book-only here and
 * appended to the chapter in CatalogBook.tsx, where the chapter's
 * plate sequence pairs it with Lunch Residuals No.1 as a facing spread —
 * the pair first closed the section behind the Residuals #1 pair,
 * and on 2026-11-11 she moved it to the head of the plate run,
 * immediately after the section's facsimile front pages.
 */
export const RESIDUALS_EXTRA_PLATES: CatalogItem[] = [
  {
    title: "",
    titleZh: null,
    metaLine: "2026 Watercolor on paper",
    mediumZh: "纸本水彩",
    year: "2026",
    category: "Watercolor",
    image_url: "/book/residuals/residuals-teapot-bw.jpg",
    fallback_image_url: "/book/residuals/residuals-teapot-bw.jpg",
  },
];

/**
 * Closing plate for the Residuals chapter (her direction,
 * 2026-11-22): a diptych she supplied — on the left the reference
 * photograph (a piece of fermented tofu on a small blue-and-white
 * dish), on the right the watercolor it was painted from, Three
 * Pieces of Fermented Tofu (watercolor no. 7). It stands as ONE
 * picture, the last plate of the Residuals chapter, on a recto
 * immediately in front of the Still Things title spread, behind
 * the chapter's closing spread (see the stillthings head in
 * CatalogBook.tsx's paginate). The photograph is a reference, not
 * a work: the caption is hers, settled word for word the same
 * day, and it names the watercolor alone — its title, and the
 * medium line in the interleaved bilingual form the NI stills
 * caption set (author pair first, then the medium pair, the year
 * once at the end, no 年）: "Chun Wang 王淳 · 水彩纸本（写生）
 * Watercolor on paper (from life), 2025". The single-language
 * forms ride on metaLine / metaZh, as there. The work's catalog
 * record (watercolors.ts no. 7) keeps printInCatalog false and
 * is untouched: this plate is book-only, so the work still
 * prints exactly once in the book. The source is 1280 × 962 px,
 * the chapter's lowest-resolution plate, so the picture prints
 * at a reduced scale (see imageEdits.ts), never full-bleed.
 */
export const RESIDUALS_TOFU_DIPTYCH: CatalogItem = {
  title: "Breakfast Residuals No. 2: Three Pieces of Fermented Tofu",
  titleZh: "早餐残留 其二：三块腐乳",
  metaLine: "Chun Wang Watercolor on paper (from life), 2025",
  metaZh: "王淳 水彩纸本（写生）, 2025",
  metaBoth: "Chun Wang 王淳 水彩纸本（写生） Watercolor on paper (from life), 2025",
  year: "2025",
  category: "Watercolor",
  image_url: "/book/residuals/residuals-tofu-diptych.jpg",
  fallback_image_url: "/book/residuals/residuals-tofu-diptych.jpg",
};

/**
 * Extra plate for the Notes from the Road （行旅拾记） chapter (her
 * direction, 2026-11-10): a sepia watercolor landscape — a road
 * running diagonally past a small truck lettered "Exotic Fruit &
 * Coconuts", trees and hills under a big washed sky. She places it in
 * this chapter. The work was first dated 2022, the year of the trip;
 * her correction (2026-12-06): she painted it in 2026 — 2022 is the
 * travel year only, and the record's year and meta line now say 2026.
 * It stands outside
 * the watercolor catalog on purpose: the chapter's plates are split
 * out of that catalog by title, and a catalog entry would surface the
 * work in the shop; the chapter assembly interleaves this plate into
 * the catalog run instead.
 *
 * Placement (revised 2026-11-10, her same-country principle — 相同国家
 * 的图放在一起，连着）: it stands immediately after Notes from the
 * Road #10 (New York City), so the two United States plates are
 * neighbours. As first added it closed the section, behind the Norway
 * and China plates; that split the USA plates, so it moved up.
 *
 * The title is empty on purpose: this chapter's works print no title
 * in their captions (her rule for the chapter, 2026-11-10) — the
 * caption carries only the medium line and the place line, as the
 * chapter's own plates print "2026 · Watercolor on paper · 纸本水彩"
 * over "Hawaii, USA. / 夏威夷，美国。". (The place lines first repeated
 * the year — "Hawaii, 2022. / 夏威夷，2022。" — the only caption in the
 * chapter that did; her direction, 2026-11-11, unified the chapter's
 * annotations: the year stands in the meta line only, as on every
 * other plate in the chapter. The place line itself takes the
 * "region, country" form on this plate — her direction, 2026-12-06,
 * applied to this plate only for now.)
 */
export const ROAD_EXTRA_PLATES: CatalogItem[] = [
  {
    title: "",
    titleZh: null,
    metaLine: "2026 Watercolor on paper",
    mediumZh: "纸本水彩",
    year: "2026",
    dimensions: "15 × 18 cm",
    dimensionsZh: "15 × 18 厘米",
    description: "Hawaii, USA.<br />夏威夷，美国。",
    category: "Notes from the Road",
    image_url: "/book/road/road-hawaii-2026.jpg",
    fallback_image_url: "/book/road/road-hawaii-2026.jpg",
  },
];

/**
 * The Iceland entry for Notes from the Road (her direction,
 * 2026-12-01): two photographs from her Iceland trip of April 2023 —
 * a waterfall close-up (portrait) and a glacier lagoon (landscape) —
 * standing as their own country group in the chapter, immediately
 * behind the chapter's Mexico photographs and her Yucatán note, so
 * the chapter's photographs stand together: photography with
 * photography, watercolor with watercolor （摄影是摄影，水彩是水
 * 彩）. The entry first stood in front of the Norway plate (Notes
 * from the Road #11, Lofoten); she moved it the same day, out of
 * the watercolor run. Her Iceland text of April 12, 2023 stands in
 * the archive form right after the glacier plate (see ICELAND_NOTE
 * in CatalogBook.tsx).
 * Book-only, like the Hawaii plate: no catalog records, so nothing
 * surfaces in the shop. The captions follow the chapter's rule: no
 * work title, the place line and the medium line only; the year is
 * the trip's own, the only date her record gives them.
 *
 * The glacier photograph arrived as a video frame with large
 * pure-black bars above and below. On the book's standing precedent
 * (the Spirit chapter's exhibition close view, below), only those
 * pure-black bars are trimmed; the photograph itself is untouched.
 */
export const ICELAND_PLATES: CatalogItem[] = [
  {
    title: "",
    titleZh: null,
    metaLine: "2023 Photography",
    mediumZh: "摄影作品",
    year: "2023",
    description: "Iceland.<br />冰岛。",
    category: "Notes from the Road",
    image_url: "/book/road/iceland-waterfall.jpg",
    fallback_image_url: "/book/road/iceland-waterfall.jpg",
  },
  {
    title: "",
    titleZh: null,
    metaLine: "2023 Photography",
    mediumZh: "摄影作品",
    year: "2023",
    description: "Iceland.<br />冰岛。",
    category: "Notes from the Road",
    image_url: "/book/road/iceland-glacier.jpg",
    fallback_image_url: "/book/road/iceland-glacier.jpg",
  },
];

/**
 * The five photographs from her January 2024 Yucatán post (her
 * direction, 2026-12-01: the post's text and these photographs go
 * into the book's Notes from the Road chapter, in its Mexico run —
 * see MEXICO_NOTE in CatalogBook.tsx). They stand immediately
 * behind the chapter's last Mexico painting (Notes from the Road
 * #14, Mexico City), and her note follows the last of them.
 *
 * The first is the Cenote Dos Ojos photograph: the split-level
 * shot, half above and half below the cave water. She sent it as
 * the upper half of a two-panel composite whose lower half is her
 * watercolor of the giant head; she directed that only the upper
 * photograph stands here ("只要上面那张"), so the file is that
 * upper panel alone, cropped clean at the composite's black
 * divider, the watercolor not included.
 *
 * The other four are the Tulum photographs she sent as one tall
 * collage (the ruins' stone house among palms; a traveller's-palm
 * leaf; the beach with its boats, driftwood in the foreground;
 * the ruins' stone columns). She directed the collage into the
 * book as its four photographs, in the collage's own order, so
 * the file set is the collage divided at its white gaps, the
 * white margins and rounded corners trimmed away.
 *
 * The photographs are untitled, like the chapter's other
 * book-only plate (Hawaii): the captions print the medium line
 * and the place line only, the year in the meta line, per the
 * chapter's caption rule.
 */
export const ROAD_MEXICO_PLATES: CatalogItem[] = [
  {
    title: "",
    titleZh: null,
    metaLine: "2024 Photography",
    mediumZh: "摄影作品",
    year: "2024",
    description: "Cenote Dos Ojos, Mexico.<br />玛雅洞穴，墨西哥。",
    category: "Notes from the Road",
    image_url: "/book/road/mexico-cenote-dos-ojos.jpg",
    fallback_image_url: "/book/road/mexico-cenote-dos-ojos.jpg",
  },
  {
    title: "",
    titleZh: null,
    metaLine: "2024 Photography",
    mediumZh: "摄影作品",
    year: "2024",
    description: "Tulum, Mexico.<br />图卢姆，墨西哥。",
    category: "Notes from the Road",
    image_url: "/book/road/mexico-tulum-1.jpg",
    fallback_image_url: "/book/road/mexico-tulum-1.jpg",
  },
  {
    title: "",
    titleZh: null,
    metaLine: "2024 Photography",
    mediumZh: "摄影作品",
    year: "2024",
    description: "Tulum, Mexico.<br />图卢姆，墨西哥。",
    category: "Notes from the Road",
    image_url: "/book/road/mexico-tulum-2.jpg",
    fallback_image_url: "/book/road/mexico-tulum-2.jpg",
  },
  {
    title: "",
    titleZh: null,
    metaLine: "2024 Photography",
    mediumZh: "摄影作品",
    year: "2024",
    description: "Tulum, Mexico.<br />图卢姆，墨西哥。",
    category: "Notes from the Road",
    image_url: "/book/road/mexico-tulum-3.jpg",
    fallback_image_url: "/book/road/mexico-tulum-3.jpg",
  },
  {
    title: "",
    titleZh: null,
    metaLine: "2024 Photography",
    mediumZh: "摄影作品",
    year: "2024",
    description: "Tulum, Mexico.<br />图卢姆，墨西哥。",
    category: "Notes from the Road",
    image_url: "/book/road/mexico-tulum-4.jpg",
    fallback_image_url: "/book/road/mexico-tulum-4.jpg",
  },
];

/**
 * Extra plates appended at the end of the In the Spirit of the 21st
 * Century chapter (her direction, 2026-11-14: the two photographs she
 * sent that day go into the book, in the Spirit chapter's exhibition
 * part). They are exhibition views, not works: the first is a gallery
 * wall of the exhibition, with the series' framed piece at its centre;
 * the second is that framed piece up close, showing From COVID-19 to
 * the End of Neoliberalism — the title the piece itself prints at its
 * foot — with its wall label beside it. The same framed piece shows a
 * different image in each photograph. Her records give these views no
 * venue and no date, so, like the untitled El Otro and Theater plates,
 * their captions print no venue and no year. The close view arrived
 * with pure-black letterbox bars above and below; only those bars are
 * trimmed, the photograph itself is untouched.
 */
export const SPIRIT_EXHIBITION_PLATES: CatalogItem[] = [
  {
    title: "In the Spirit of the 21st Century, installed",
    titleZh: "21世纪精神，展览现场",
    metaLine: "Exhibition view",
    mediumZh: "展览现场",
    year: "",
    description:
      "<p>Installation view: a gallery wall of the exhibition, with the series' framed piece at its centre.<br />展览现场：展览的一面画廊墙，这一系列的带框作品在中央。</p>",
    category: "In the Spirit of the 21st Century",
    image_url: "/book/spirit/exhibition-wide.jpg",
    fallback_image_url: "/book/spirit/exhibition-wide.jpg",
  },
  {
    title: "From COVID-19 to the End of Neoliberalism, installed",
    titleZh: null,
    metaLine: "Exhibition view",
    mediumZh: "展览现场",
    year: "",
    description:
      "<p>The framed piece up close, showing From COVID-19 to the End of Neoliberalism, with its wall label beside it.<br />带框作品的近景，画面是 From COVID-19 to the End of Neoliberalism，旁边是它的墙面标签。</p>",
    category: "In the Spirit of the 21st Century",
    image_url: "/book/spirit/exhibition-close.jpg",
    fallback_image_url: "/book/spirit/exhibition-close.jpg",
  },
];

/**
 * Two further works of the series join the book (her direction,
 * 2026-12-02), standing as a pair immediately behind the Spirit
 * chapter's opener spread, ahead of the chapter's essay: Air Strike
 * first (the crisis itself), then Bubbles on Red (the people inside
 * it). They are book plates only, emitted in paginate() like the
 * Residuals tofu diptych, not through the chapter's item run, and
 * they are not shop works. Air Strike is 2017 (her call,
 * 2026-12-14) with no medium recorded, and neither work a size, so its caption prints the
 * title and her sentence only, and Bubbles on Red's prints the title
 * and the medium with the year; a missing field omits only its own
 * line. Air Strike carries no Chinese title in her records, and
 * Bubbles on Red's Chinese medium is Beignet's faithful rendering,
 * pending her review.
 */
export const SPIRIT_NEW_PLATES: CatalogItem[] = [
  {
    title: "Air Strike",
    titleZh: null,
    year: "2017",
    description: "<p>In War, the first casualty is truth.</p>",
    category: "In the Spirit of the 21st Century",
    image_url: "/book/spirit/air-strike.jpg",
    fallback_image_url: "/book/spirit/air-strike.jpg",
  },
  {
    title: "Bubbles on Red",
    titleZh: "红上的相位",
    metaLine: "2026 Mixed media on paper",
    medium: "Mixed media on paper",
    mediumZh: "纸本综合媒材",
    year: "2026",
    description: "",
    category: "In the Spirit of the 21st Century",
    image_url: "/book/spirit/bubbles-on-red.jpg",
    fallback_image_url: "/book/spirit/bubbles-on-red.jpg",
  },
];

/**
 * Her introduction for the Slightly Useful Objects chapter (given and
 * approved 2026-12-01, hers verbatim in both languages). It leads the
 * chapter in CatalogBook.tsx, replacing the ceramics essay paragraphs
 * and the shop hero description that opened the chapter before. The
 * ceramics method note is separate and untouched: it stands after the
 * After Hours Altar plate, as she directed on 2026-10-24.
 */
export const SUO_INTRO_EN =
  "Everything here began as a small, weird, everyday thing, the kind I notice without meaning to and then cannot stop thinking about. The making is the thinking, continued by hand. Each piece exists only once: a thought, once it has taken shape, does not repeat itself exactly. These objects stay slightly useful. They can be used. They can also just be kept nearby, looked at now and then, a small question about why such a thing exists at all.";
export const SUO_INTRO_ZH =
  "这里的一切，都始于日常里小而怪的东西。不经意看见，然后忍不住一直想。动手做，是换一种方式继续想。每件只有一件：一个念头一旦成形，就不会再一模一样地重复。它们有一点点用处。可以拿来用，也可以就放在手边，偶尔看看，想一想这样的东西为什么会存在。";

/**
 * Lead plate of the Slightly Useful Objects chapter: Mundane Details
 * of Life, 2018. It first stood last in the chapter, after the shop
 * catalog plates (her direction, 2026-12-01); later the same day she
 * moved it to the head of the chapter — 「放在章首」 — ahead of her
 * introduction, the plate on the verso facing the introduction's
 * recto (see Chapter.leadPlate in CatalogBook.tsx). The image is the
 * white-background studio version she approved the same day. Her
 * records give the work no dimensions, so the caption prints the
 * title and the medium with the year only. The Chinese title and
 * medium are Beignet's faithful renderings, pending her review.
 */
export const SUO_LEAD_PLATE: CatalogItem = {
  title: "Mundane Details of Life",
  titleZh: "生活的日常细节",
  metaLine: "Video, found objects, 2018",
  medium: "Video, found objects",
  mediumZh: "视频、现成品",
  year: "2018",
  description:
    "<p>A wooden box holding a glowing screen: two hands typing on a laptop, in blue light.<br />一个木盒子，里面是一块发光的屏幕：一双手在笔记本电脑上打字，蓝光。</p>",
  category: "Slightly Useful Objects",
  image_url: "/book/suo/mundane-details.jpg",
  fallback_image_url: "/book/suo/mundane-details.jpg",
};
