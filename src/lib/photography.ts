export const catalogMeta = {
  en: "Inner Wilderness",
  zh: "内在荒原",
  medium: "Photography",
  mediumZh: "摄影",
  description:
    "My photographic practice begins with a proposition: that the camera can be a philosophical instrument.\n\nWhat remains is a wilderness in time; the wilderness is what remains in space. My camera wanders between the two: one spread across a face, one at the edge of the world. What I care about is the part of the human heart that life has not tamed: no signposts, no audience, only traces, kept as witness where no one is watching.",
  descriptionZh:
    "我的摄影始于一个命题：相机可以是一种哲学工具。\n\n残留是时间里的荒原，荒原是空间里的残留。我的相机在两者之间游走：一片在人的脸上，一片在世界的边上。我关心的是人心里面那片没有被生活驯化的地方：没有路牌，没有观众，只有痕迹，在无人观看之处留作见证。",
  awards: [
    { en: "2021 Passepartout Photo Prize, Catalogue Prize winner", zh: "2021 Passepartout 摄影奖，图录奖得主", href: "https://www.passepartoutprize.com/fourth-edition-winners" },
    { en: "London International Creative Competition (LICC) 2021 Official Selection, Photo/Video", zh: "伦敦国际创意大赛（LICC）2021 官方入选，摄影/视频类", href: "https://licc.uk/" },
    { en: "IPA International Photography Awards 2022, Official Selection", zh: "IPA 国际摄影奖 2022，官方入选", href: "https://www.photoawards.com/" },
    { en: "International Color Awards: Winner & Honorable Mention, 2022; Nominee, 2022 and 2023; Honorable Mention, 2023", zh: "国际色彩大奖：2022 获奖与荣誉奖；2022、2023 提名；2023 荣誉奖", href: "https://www.colorawards.com/" },
    { en: "Moscow International Foto Awards 2022, Honorable Mention", zh: "莫斯科国际摄影奖 2022，荣誉奖", href: "https://www.moscowfotoawards.com/" },
    { en: "Siena International Photo Awards 2022, Finalist", zh: "锡耶纳国际摄影奖 2022，入围决赛", href: "https://www.sienawards.com/en/sipa" },
    { en: "London International Creative Competition (LICC) 2024 Shortlist, Photo/Video, Scottish Highlands", zh: "伦敦国际创意大赛（LICC）2024 入围，摄影/视频类，苏格兰高地", href: "https://licc.uk/" },
    { en: "Published in the 5×7 Photo Book Volume I by Artsin Square, 2025", zh: "收录于 Artsin Square 出版的《5×7 Photo Book Volume I》，2025", href: "https://artsinsquare.com/photo-book-1" },
    { en: "Published in the 5×7 Photo Book Volume II by Artsin Square, 2026", zh: "收录于 Artsin Square 出版的《5×7 Photo Book Volume II》，2026", href: "https://artsinsquare.com/photo-book-2" },
  ],
  exhibitions: [
    { en: "Personality: Contemporary Portraiture, PH21 Gallery, Budapest, Hungary, 2022", zh: "《个性：当代肖像》，PH21 Gallery，布达佩斯，匈牙利，2022" },
    { en: "Monochrome, PH21 Gallery, Budapest, Hungary, 2022", zh: "《单色》，PH21 Gallery，布达佩斯，匈牙利，2022" },
    { en: "Personality: Contemporary Portraiture, PH21 Gallery, Budapest, Hungary, 2024", zh: "《个性：当代肖像》，PH21 Gallery，布达佩斯，匈牙利，2024" },
    { en: "Significant Colour, PH21 Gallery, Budapest, Hungary, 2025", zh: "《重要的色彩》，PH21 Gallery，布达佩斯，匈牙利，2025" },
  ],
};

export interface PhotographySeries {
  id: string;
  englishName: string;
  chineseName: string;
  subtitle?: string;
  subtitleZh?: string;
  /** Background text (series conceptual background), shown on the detail page. */
  background?: string;
  backgroundZh?: string;
}

export const seriesList: PhotographySeries[] = [
  {
    id: "I",
    englishName: "El Otro, El Mismo",
    chineseName: "另一个，同一个",
    background: `My photographic practice begins with a proposition: that the camera can be a philosophical instrument. Philosophy asks its questions in language. Photography asks them in looking. In El Otro, El Mismo, the human figure arrives burdened by what only humans carry: the knowledge that they exist, that they will not always, and that neither fact explains the other. The portraits capture these existential essences: There is the loneliness that comes not from abandonment but from becoming, an act of separation from the familiar anchor is also an act of growth, and the cost of that growth is an existential solitude that is fundamental. There is time, which does not pass abstractly but is inscribed in faces, made legible in light and shadow. There is the passage from the unrestrained freedom of youth into a world that seeks to shape and contain it. And there is death, which is never only death: a body arranged in the posture of an ending can discover it is also the posture of a beginning.`,
    backgroundZh: `我的摄影实践始于一个命题：相机可以成为一种哲学工具。哲学在语言中提问，摄影在凝视中提问。在《El Otro, El Mismo》（《另一个，同一个》）系列中，人的形体带着只有人类才能承载的重担降临：他们知道自己存在，知道这种存在终将消逝，却也知道这两个事实彼此无法解释。这些肖像捕捉了存在的本质：有一种孤独，来自成为自我的过程，与熟悉的锚点分离，亦是一种成长，而成长的代价是一种根本性的存在孤独。有时间，它不是抽象地流逝，而是铭刻在面容之上，在光与影中变得可读。有从青春无拘的自由走向一个试图塑造与约束它的世界的过程。还有死亡，它从不只是死亡：一具以终结姿态安置的躯体，或许会发现那也正是开始的姿态。`,
  },
  {
    id: "II",
    englishName: "Theater",
    chineseName: "剧院",
  },
  {
    id: "III",
    englishName: "Scottish Highlands: Heroism of the Vista",
    chineseName: "苏格兰高地：视域的英雄主义",
    background: `Where the portrait turns the existential inward, the landscape turns it outward, into terrain that predates the human figure and will outlast it. The emphasis falls not on nature as scenery or spectacle but on the space held between the human presence and the land that contains it. As the series unfolds, the same questions surface, about proportion, about time, about what it means to be a self inside something so indifferent and so vast.`,
    backgroundZh: `若说肖像将存在之问转向内心，风景则将其转向外部，转向那片早于人类而存在、也将在人类之后延续的土地。重心不在于自然作为风景或奇观，而在于人的在场与承载它的土地之间悬置的空间。随着系列展开，同样的问题再度浮现，关于比例，关于时间，关于在如此冷漠而辽阔的存在之中，何谓自我。`,
  },
];

export interface PhotographyWork {
  id: string;
  title: string;
  titleZh?: string;
  series?: string;
  /** Extra affiliation for the /index river only: the work also flows in
   * the named stream ("spirit") without changing its catalog series,
   * its listing or its detail page. */
  streamSeries?: string;
  showInStorefront?: boolean;
  /** Not for sale: hidden from the shop grid, shown with a label in catalogs and on the detail page, with no purchase entry. */
  notForSale?: boolean;
  /** Hidden from the shop entirely: no grid, no catalog, detail page redirects. Data and the book plate stay. */
  hidden?: boolean;
  /** Option keys (ArtworkCartOption key) marked sold out on the detail page; other options stay on sale. */
  soldOutOptions?: string[];
  printInCatalog?: boolean;
  includeInArtbox?: boolean;
  cropPosition?: { x: number; y: number };
  printInCatalogImage?: string;
  coverImage?: string;
  /** The coverImage is the watermarked copy of main.jpg (her call,
   * 2026-12-19): the detail gallery leads with it and does not also
   * show the unwatermarked main.jpg. */
  hideMainImage?: boolean;
  galleryImages?: string[];
  /** Behind-the-scenes photos shown in the detail page's Background section. */
  backgroundImages?: string[];
  /** This work's own background text; replaces the series background on its page. */
  background?: string;
  backgroundZh?: string;
  /** Hide the series background text on this work's detail page only. */
  hideSeriesBackground?: boolean;
  year: string;
  medium: string;
  mediumZh?: string;
  dimensions?: string;
  dimensionsZh?: string;
  description?: string;
  descriptionZh?: string;
  printInfo?: string;
  printInfoZh?: string;
  printPrice?: number;
  printPrice12x18?: number;
  highlight?: boolean;
  packetLabelEn?: string;
  packetLabelZh?: string;
  packetPrice?: number;
  /** Sold as a 4 x 6 postcard (Pre-iPhone Era, her call 2026-12-08,
   *  same treatment as the Decay and Air Strike postcards). */
  postcard?: boolean;
  price?: number;
  paylink?: string;
  paylink12x18?: string;
}

export const photographyWorks: PhotographyWork[] = [
 
  // Scottish Highlands: Heroism of the Vista
  {
    id: "1",
    coverImage: "/photography/01/main-wm-20261219.jpg",
    hideMainImage: true,
    title: "Scottish Highlands: Heroism of the Vista #1",
    titleZh: "苏格兰高地：视域的英雄主义 其一",
    series: "III",
    highlight: true,
    showInStorefront: true,
    printInCatalog: true,
    year: "2024",
    medium: "Photography",
    mediumZh: "摄影作品",
    dimensions: "",
    dimensionsZh: "",
    description: `<a href="https://licc.uk/" target="_blank" rel="noreferrer">London International Creative Competition (LICC)</a><br />Shortlist, Photo/Video<br />Scotland, 2024<br /><br />From <em>Scottish Highlands: Heroism of the Vista</em>. The landscape performs everything the heroic vista promises: mist, altitude, a thin stream threading down through green emptiness, terrain that predates the human figure and will outlast it. But the figures standing in it are Highland cattle, grazing through the sublime as if it were weather. Where the portrait turns the existential inward, this series turns it outward: not nature as scenery or spectacle, but a self, animal or human, held inside something indifferent and vast, asking what proportion, what time, what presence means there.`,
    descriptionZh: `<a href="https://licc.uk/" target="_blank" rel="noreferrer">伦敦国际创意大赛（LICC）</a><br />入围 摄影/视频类<br />苏格兰，2024年。<br /><br />《苏格兰高地：视域的英雄主义》系列之一。苏格兰高地的风景兑现了英雄式远景的全部承诺：雾，高度，一条细流穿下绿色的空旷。土地早于人的形体存在，也将比它长久。站在里面的高地牛，在崇高的风景里吃草。肖像把存在之问转向内心，风景则把它转向外部：自然不是景色，也不是奇观，而是一个自我，动物或人，被悬置在某种冷漠而辽阔的存在里，追问在那里，比例意味着什么，时间意味着什么，在场又意味着什么。`,
    printInfo: '23 × 30 cm fine art matte paper print or framed 30 × 46 cm fine art matte paper print',
    printInfoZh: '23 × 30 厘米精细艺术哑光纸印刷品或裱框30 × 46 厘米精细艺术哑光纸印刷品',
    printPrice: 10,
    printPrice12x18: 20,
    soldOutOptions: ["print-12x18"],
    paylink12x18: "https://www.paypal.com/ncp/payment/CEBWTTHT6Y5K6",
  },
  {
    id: "14",
    coverImage: "/photography/14/main-wm-20261219.jpg",
    hideMainImage: true,
    title: "Scottish Highlands: Heroism of the Vista #2",
    titleZh: "苏格兰高地：视域的英雄主义 其二",
    series: "III",
    showInStorefront: true,
    printInCatalog: true,
    year: "2024",
    medium: "Photography",
    mediumZh: "摄影作品",
    dimensions: "",
    dimensionsZh: "",
    description: "Scotland, 2024.",
    descriptionZh: "苏格兰，2024年。",
    printInfo: '23 × 30 cm fine art matte paper print',
    printInfoZh: '23 × 30 厘米精细艺术哑光纸印刷品',
  },
  {
    id: "15",
    coverImage: "/photography/15/main-wm-20261219.jpg",
    hideMainImage: true,
    title: "Scottish Highlands: Heroism of the Vista #3",
    titleZh: "苏格兰高地：视域的英雄主义 其三",
    series: "III",
    highlight: true,
    showInStorefront: true,
    printInCatalog: true,
    year: "2024",
    medium: "Photography",
    mediumZh: "摄影作品",
    dimensions: "",
    dimensionsZh: "",
    description: "Scotland, 2024.",
    descriptionZh: "苏格兰，2024年。",
    printInfo: '23 × 30 cm fine art matte paper print',
    printInfoZh: '23 × 30 厘米精细艺术哑光纸印刷品',
  },
  {
    id: "16",
    coverImage: "/photography/16/main-wm-20261219.jpg",
    hideMainImage: true,
    title: "Scottish Highlands: Heroism of the Vista #4",
    titleZh: "苏格兰高地：视域的英雄主义 其四",
    series: "III",
    showInStorefront: true,
    printInCatalog: true,
    year: "2024",
    medium: "Photography",
    mediumZh: "摄影作品",
    dimensions: "",
    dimensionsZh: "",
    description: "Scotland, 2024.",
    descriptionZh: "苏格兰，2024年。",
    printInfo: '23 × 30 cm fine art matte paper print',
    printInfoZh: '23 × 30 厘米精细艺术哑光纸印刷品',
  },


   // El Otro, El Mismo
  {
    id: "2",
    coverImage: "/photography/02/main-wm-20261219.jpg",
    hideMainImage: true,
    title: "In the lonely hours",
    titleZh: "孤独时刻",
    series: "I",
    showInStorefront: true,
    printInCatalog: true,
    year: "2022",
    medium: "Photography",
    mediumZh: "摄影作品",
    dimensions: "",
    dimensionsZh: "",
    description: `2022 15th International Color Awards Honorable Mention in Category: Portrait. Exhibited in <a href="https://www.ph21gallery.com/colour-25" target="_blank">Significant Colour</a> at PH21 Photography Gallery, Budapest, Hungary.`,
    descriptionZh: `2022年第15届国际色彩大奖荣誉奖 肖像类 曾在匈牙利布达佩斯 PH21 摄影画廊的<a href="https://www.ph21gallery.com/colour-25" target="_blank">《Significant Colour》</a>展览中展出。`,
    printInfo: '23 × 30 cm fine art matte paper print',
    printInfoZh: '23 × 30 厘米精细艺术哑光纸印刷品',
  },
  {
    id: "3",
    coverImage: "/photography/03/main-wm-20261219.jpg",
    hideMainImage: true,
    title: "Rebirth",
    titleZh: "重生",
    series: "I",
    showInStorefront: true,
    notForSale: true,
    printInCatalog: true,
    year: "2022",
    medium: "Photography",
    mediumZh: "摄影作品",
    dimensions: "",
    dimensionsZh: "",
    description: `2022 15th International Color Awards Nominee in Category: Fine Art. Exhibited in <a href="https://www.ph21gallery.com/colour-25" target="_blank">Significant Colour</a> at PH21 Photography Gallery, Budapest, Hungary.`,
    descriptionZh: `2022年第15届国际色彩大奖提名 艺术类 曾在匈牙利布达佩斯 PH21 摄影画廊的<a href="https://www.ph21gallery.com/colour-25" target="_blank">《Significant Colour》</a>展览中展出。`,
    printInfo: '23 × 30 cm fine art matte paper print',
    printInfoZh: '23 × 30 厘米精细艺术哑光纸印刷品',
  },
  {
    id: "4",
    coverImage: "/photography/04/main-wm-20261219.jpg",
    title: "Hours, Minutes",
    titleZh: "小时，分钟",
    series: "I",
    showInStorefront: false,
    notForSale: true,
    printInCatalog: true,
    year: "2025",
    medium: "Photography",
    mediumZh: "摄影作品",
    dimensions: "",
    dimensionsZh: "",
    description: `<a href="https://www.colorawards.com/gallery/18th/search-result.php?t=chun+wang&amp;o=a&amp;Submit=Search" target="_blank">18th International Color Awards Honorable Mention</a>, Portrait. Published in the <a href="https://artsinsquare.com/photo-book-1" target="_blank">5×7 Photo Book Volume I</a> by Artsin Square. Exhibited in <a href="https://www.ph21gallery.com/portraiture-24" target="_blank">Personality: Contemporary Portraiture</a> at PH21 Photography Gallery, Budapest, Hungary.`,
    descriptionZh: `<a href="https://www.colorawards.com/gallery/18th/search-result.php?t=chun+wang&amp;o=a&amp;Submit=Search" target="_blank">第18届国际色彩大奖荣誉奖</a> 肖像 收录于 Artsin Square 出版的<a href="https://artsinsquare.com/photo-book-1" target="_blank">《5×7 Photo Book Volume I》</a> 曾在匈牙利布达佩斯 PH21 摄影画廊的<a href="https://www.ph21gallery.com/portraiture-24" target="_blank">《Personality: Contemporary Portraiture》</a>展览中展出`,
    // Her call, 2026-12-09: only these three stay in the detail gallery
    // (the work, the exhibition view, the Color Awards certificate);
    // every other detail photo moves to Behind the Scenes.
    galleryImages: [
      "/photography/04/main-wm-20261219.jpg",
      "/photography/04/3-wm-20261219.jpg",
      "/photography/04/6-wm-20261219.jpg",
    ],
    backgroundImages: [
      "/photography/04/2-wm-20261219.jpg",
      "/photography/04/7-wm-20261219.jpg",
      "/photography/04/8-wm-20261219.jpg",
      "/photography/04/9-wm-20261219.jpg",
    ],
  },
  {
    id: "5",
    coverImage: "/photography/05/main-wm-20261219.jpg",
    title: "A Gaze",
    titleZh: "凝视",
    series: "I",
    showInStorefront: false,
    notForSale: true,
    printInCatalog: true,
    year: "2022",
    medium: "Photography",
    mediumZh: "摄影作品",
    description: `Catalogue Prize winner, <a href="https://www.passepartoutprize.com/fourth-edition-winners" target="_blank" rel="noreferrer">2021 Passepartout Photo Prize Catalogue</a>.`,
    descriptionZh: `<a href="https://www.passepartoutprize.com/fourth-edition-winners" target="_blank" rel="noreferrer">2021 Passepartout 摄影奖图录奖</a>得主。`,
    // Her call, 2026-12-09: the bathtub photograph (1.jpg) leaves the
    // detail gallery for Behind the Scenes; the rest stay as they are.
    galleryImages: [
      "/photography/05/main-wm-20261219.jpg",
      "/photography/05/2-wm-20261219.jpg",
      "/photography/05/3-wm-20261219.jpg",
      "/photography/05/4-wm-20261219.jpg",
    ],
    backgroundImages: ["/photography/05/1-wm-20261219.jpg"],
  },
  {
    id: "12",
    coverImage: "/photography/12/main-wm-20261219.jpg",
    title: "Puppetry",
    titleZh: "傀儡戏",
    series: "I",
    showInStorefront: false,
    notForSale: true,
    printInCatalog: true,
    year: "2022",
    medium: "Photography",
    mediumZh: "摄影作品",
    description: `Published in the <a href="https://artsinsquare.com/photo-book-2" target="_blank">5×7 Photo Book Volume II</a> by Artsin Square.`,
    descriptionZh: `收录于 Artsin Square 出版的<a href="https://artsinsquare.com/photo-book-2" target="_blank">《5×7 Photo Book Volume II》</a>。`,
    galleryImages: ["/photography/12/main-wm-20261219.jpg"],
    backgroundImages: [
      "/photography/12/behind-1-20261207-wm-20261219.jpg",
      "/photography/12/behind-2-20261207-wm-20261219.jpg",
    ],
    hideSeriesBackground: true,
    background: `We played on the idea of puppetry, a visual metaphor for another common human condition. At some point in our lives, we have all been taken advantage of emotionally, physically, psychologically or financially, by those who think they have the joystick and the ability to control and manipulate others`,
    backgroundZh: `我们借傀儡戏来打一个比方，说的是另一种人之常情。人这一生，总有某个时刻，在情感上、身体上、心理上或钱财上，被人占过便宜。占便宜的人以为操纵杆在自己手里，能控制、能摆布别人。`,
  },

  {
    id: "8",
    title: "Anxiety",
    series: "I",
    showInStorefront: false,
    notForSale: true,
    hidden: true,
    printInCatalog: true,
    year: "2022",
    medium: "Photography",
    mediumZh: "摄影作品",
  },

  {
    id: "6",
    title: "Reflections in the Death Valley",
    titleZh: "死亡谷的倒影",
    series: "II",
    highlight: true,
    showInStorefront: true,
    printInCatalog: false,
    year: "2017",
    medium: "Photography",
    mediumZh: "摄影作品",
    description: `Death Valley, California, Dec 24, 2017. At Badwater Basin, the lowest point in North America, the salt flats become mirrors at dawn, doubling the sky and dissolving the boundary between earth and atmosphere. Featured on <a style="font-style:normal" href="https://sfmoma.tumblr.com/post/169630613975/reflections-in-the-death-valley-chun-wang/amp" target="_blank">San Francisco Museum of Modern Art (SFMOMA)</a>, <a style="font-style:normal" href="https://www.lensculture.com/projects/1619117-reflections-in-death-valley" target="_blank">LensCulture</a>`,
    printInfo: 'Matted mini print packet 4 × 6 in mat, 3 × 3 in window',
    printInfoZh: '带卡纸装裱迷你艺术微喷包 外框 4 × 6 英寸，窗口 3 × 3 英寸',
    packetLabelEn: 'Matted mini print packet (4 × 6 in, 3 × 3 in window)',
    packetLabelZh: '带卡纸装裱迷你艺术微喷包（4 × 6 英寸，窗口 3 × 3 英寸）',
    packetPrice: 15,
    printPrice: 15,
    coverImage: "/photography/06/packet-cover-wm-20261219.jpg",
    galleryImages: [
      "/photography/06/packet-cover-wm-20261219.jpg",
      "/photography/06/4-wm-20261219.jpg",
      "/photography/06/5-wm-20261219.jpg",
      "/photography/06/6-wm-20261219.jpg",
    ],
    descriptionZh: `加州死亡谷，2017 年 12 月 24 日。收录于 <a style="font-style:normal" href="https://sfmoma.tumblr.com/post/169630613975/reflections-in-the-death-valley-chun-wang/amp" target="_blank">旧金山现代艺术博物馆 (SFMOMA)</a>，<a style="font-style:normal" href="https://www.lensculture.com/projects/1619117-reflections-in-death-valley" target="_blank">LensCulture</a>`,
  },
  {
    id: "7",
    title: "Sahara, from 6 to 10: An Archive",
    titleZh:  "撒哈拉晚六时至早十时：一份档案",
    series: "II",
    highlight: true,
    showInStorefront: true,
    printInCatalog: false,
    year: "2021",
    medium: "Photography",
    mediumZh: "摄影作品",
    printInfo: 'Mini print packet 4 × 6 in prints',
    printInfoZh: '迷你艺术微喷包 4 × 6 英寸',
    packetLabelEn: 'Mini print packet (4 × 6 in)',
    packetLabelZh: '迷你艺术微喷包（4 × 6 英寸）',
    packetPrice: 15,
    coverImage: "/photography/07/cover-collage-wm-20261219.jpg",
    galleryImages: [
      "/photography/07/cover-collage-wm-20261219.jpg",
      "/photography/07/1-wm-20261219.jpg",
      "/photography/07/2-wm-20261219.jpg",
      "/photography/07/3-wm-20261219.jpg",
      "/photography/07/4-wm-20261219.jpg",
      "/photography/07/5-wm-20261219.jpg",
      "/photography/07/6-wm-20261219.jpg",
      "/photography/07/7-wm-20261219.jpg",
      "/photography/07/8-wm-20261219.jpg",
      "/photography/07/9-wm-20261219.jpg",
      "/photography/07/11-wm-20261219.jpg",
    ],
    description: "Sahara, 2021.",
    descriptionZh: "撒哈拉，2021年。",
  },
  {
    id: "9",
    coverImage: "/photography/09/main-wm-20261219.jpg",
    hideMainImage: true,
    title: "Theater No. 1",
    titleZh: "剧院 其一",
    series: "II",
    showInStorefront: true,
    printInCatalog: true,
    year: "2023",
    medium: "Photography",
    mediumZh: "摄影作品",
    description: "Buenos Aires, 2023.",
    descriptionZh: "布宜诺斯艾利斯，2023年。",
    printInfo: '23 × 30 cm fine art matte paper print',
    printInfoZh: '23 × 30 厘米精细艺术哑光纸印刷品',
  },
  {
    id: "10",
     title: "Theater No. 3",
    titleZh: "剧院 其三",
    series: "II",
    showInStorefront: false,
    notForSale: true,
    // Hidden at her word, 2026-12-09, the same way as /photography/8:
    // every other setting stays in place underneath; the hidden flag
    // governs.
    hidden: true,
    printInCatalog: false,
    year: "2019",
    medium: "Photography",
    mediumZh: "摄影作品",
    description: "New Orleans, 2019.",
    descriptionZh: "新奥尔良，2019年。",
  },
  {
    id: "11",
    coverImage: "/photography/11/main-wm-20261219.jpg",
    hideMainImage: true,
     title: "Theater No. 2",
    titleZh: "剧院 其二",
    series: "II",
    showInStorefront: true,
    printInCatalog: false,
    year: "2021",
    medium: "Photography",
    mediumZh: "摄影作品",
    description: "Paris, 2021.",
    descriptionZh: "巴黎，2021年。",
    printInfo: '23 × 30 cm fine art matte paper print',
    printInfoZh: '23 × 30 厘米精细艺术哑光纸印刷品',
  },
  {
    id: "13",
    title: "Pre-iPhone Era",
    titleZh: "前 iPhone 时代",
    highlight: true,
    streamSeries: "spirit",
    showInStorefront: true,
    printInCatalog: false,
    year: "2018",
    medium: "Photography",
    mediumZh: "摄影作品",
    description: `Featured by <a style="font-style:normal" href="https://sfmoma.tumblr.com/post/176343703188/submission-friday-pre-iphone-era-from-the" target="_blank">San Francisco Museum of Modern Art (SFMOMA)</a>.`,
    descriptionZh: `获 <a style="font-style:normal" href="https://sfmoma.tumblr.com/post/176343703188/submission-friday-pre-iphone-era-from-the" target="_blank">旧金山现代艺术博物馆 (SFMOMA)</a> 推荐。`,
    printInfo: '4 × 6 in giclée postcard, printed on matte art paper',
    printInfoZh: '4 × 6 英寸艺术微喷明信片，哑光艺术纸印制',
    packetLabelEn: '4 × 6 in giclée postcard',
    packetLabelZh: '4 × 6 英寸艺术微喷明信片',
    packetPrice: 4,
    postcard: true,
    // Cover replaced 2026-12-08 on her call with the SFMOMA Tumblr
    // header image (the captioned one), the same treatment as the
    // Decay postcard. The gallery is pinned to the new cover alone:
    // the old main.jpg leaves the shop gallery but stays on disk,
    // because the book reads it by convention. The print master
    // (print-master-300dpi-20261208.jpg, from the same source,
    // 300 dpi with sRGB ICC) sits in the same folder, outside the
    // gallery list.
    coverImage: "/photography/13/cover-tumblr-wm-20261219.jpg",
    galleryImages: ["/photography/13/cover-tumblr-wm-20261219.jpg"],
  },
];

export function getPhotographyWork(id: string): PhotographyWork | undefined {
  return photographyWorks.find((w) => w.id === id);
}
