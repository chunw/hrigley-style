export const catalogMeta = {
  awards: [
    { en: "London International Creative Competition (LICC) 2024 Official Selection, Create/Art", zh: "伦敦国际创意大赛 (LICC) 2024 官方入选，艺术创作组别", href: "https://www.licc.uk/winners/winner.php?id=2-36390-25&OS=true" },
  ],
  en: "Remains",
  zh: "遗迹",
  medium: "Drawing and digital collage on paper",
  mediumZh: "纸上绘画与数字绘图拼贴",
  description: `<p>Remains is a mixed-media series that originates in a subtle sense of the absurd. Studying the pottery figurines in museum collections, from different civilizations and different historical periods, I was drawn to their familiar, clumsy expressions. The visual grammar of Remains is borrowed from these figurines, and places them, without explanation, into the theater of contemporary everyday life.</p><p><a href="https://www.licc.uk/winners/winner.php?id=2-36390-25&OS=true" target="_blank">2024 London International Creative Competition (LICC) Official Selection Create/Art</a></p>`,
  descriptionZh: `<p>《遗迹》是一个混合媒介系列，起始于一种微妙的荒诞感。研究博物馆收藏的、来自不同文明与不同历史时期的陶俑时，我被它们熟悉、笨拙的表情吸引。《遗迹》的视觉语法借自于这些陶俑，并把它们不加解释地放进当代日常生活的剧场。</p><p><a href="https://www.licc.uk/winners/winner.php?id=2-36390-25&OS=true" target="_blank">2024年伦敦国际创意大赛（LICC）官方入选 艺术创作类</a></p>`,
  background: `<p><img src="/products/remains-packet-figurines-wm-20261219.jpg" alt="Pottery figurines, exhibits from the Anahuacalli Museum" style="max-width:100%;height:auto" /></p><p style="font-size:12px;padding-bottom:16px">Pottery figurines, exhibits from the Anahuacalli Museum.</p><p>In the profound atmosphere of the Anahuacalli Museum, I gaze at these ancient handmade works, following Diego Rivera's vision as I look for a spark of continuity between modern art and pre-Columbian aesthetics. The figures in these works of the ancient civilizations of the Americas are strikingly artless and strange. Though carved in a refined, stylized manner, they are simple and powerful.</p><p>Rivera's museum is a model institution for the preservation of cultural heritage. With great enthusiasm, collectors unearth those symbolic fragments and proclaim their existence in terms that contemporary people can understand. As history continues to accelerate, the past itself becomes the most surreal subject, allowing us to discover new beauty in things that are vanishing.</p>`,
  backgroundZh: `<p><img src="/products/remains-packet-figurines-wm-20261219.jpg" alt="陶俑，Anahuacalli 博物馆展品" style="max-width:100%;height:auto" /></p><p style="font-size:12px;padding-bottom:16px">陶俑，Anahuacalli 博物馆展品。</p><p>在 Anahuacalli 博物馆的深邃氛围中，我凝视这些远古的手作，按照迭戈·里维拉的构想，在现代艺术与前哥伦布时期美学之间寻找延续的火花。这些美洲古文明的作品形象格外憨朴奇崛，尽管是以洗练的风格化手法雕成，却简洁有力。</p><p>Rivera 的博物馆是文化遗产保护的典范机构。收藏者满怀热忱，把那些象征性的碎片发掘出来，用当代人能理解的方式宣告它们的存在。历史越走越快，过去本身成了最超现实的题材，让我们在正在消失的事物里发现新的美。</p>`,
};

export interface RemainsWork {
  id: string;
  title: string;
  titleZh?: string;
  showInStorefront?: boolean;
  hidden?: boolean;
  printInCatalog?: boolean;
  printInCatalogImage?: string;
  /** Shop-facing main image override: the invisible-watermarked copy
   *  (her call, 2026-12-19). The conventional main.jpg stays untouched
   *  for the book data, which reads that path. */
  image?: string;
  includeInArtbox?: boolean;
  year: string;
  medium: string;
  mediumZh?: string;
  dimensions?: string;
  dimensionsZh?: string;
  description?: string;
  descriptionZh?: string;
  price?: number;
  paylink?: string;
}

export const remainsWorks: RemainsWork[] = [
  {
    id: "1",
    title: "Remains No. 1",
    titleZh: "遗迹 其一",
    image: "/remains/01/main-wm-20261219.jpg",
    printInCatalog: true,
    showInStorefront: false,
    year: "2024",
    medium: "Drawing and digital collage on paper",
    mediumZh: "纸上绘画与数字绘图拼贴",
    dimensions: "",
    dimensionsZh: "",
    figurineEn: "Figurine source: East Greek, c. 700–500 BCE",
    figurineZh: "陶俑原型：东希腊，约公元前700年–前500年",
    description: "",
    descriptionZh: "",
  },
  {
    id: "2",
    title: "Remains No. 2",
    titleZh: "遗迹 其二",
    image: "/remains/02/main-wm-20261219.jpg",
    printInCatalog: true,
    showInStorefront: false,
    year: "2024",
    medium: "Drawing and digital collage on paper",
    mediumZh: "纸上绘画与数字绘图拼贴",
    dimensions: "",
    dimensionsZh: "",
    figurineEn: "Figurine source: Olmec, c. 1500–400 BCE",
    figurineZh: "陶俑原型：奥尔梅克，约公元前1500年–前400年",
    description: "",
    descriptionZh: "",
  },
  {
    id: "3",
    title: "Remains No. 3",
    titleZh: "遗迹 其三",
    image: "/remains/03/main-wm-20261219.jpg",
    printInCatalog: true,
    showInStorefront: false,
    year: "2024",
    medium: "Drawing and digital collage on paper",
    mediumZh: "纸上绘画与数字绘图拼贴",
    dimensions: "",
    dimensionsZh: "",
    figurineEn: "Figurine source: Moche, c. 100–800 CE",
    figurineZh: "陶俑原型：莫切，约公元100年–800年",
    description: "",
    descriptionZh: "",
  },
  {
    id: "4",
    title: "Remains No. 4",
    titleZh: "遗迹 其四",
    image: "/remains/04/main-wm-20261219.jpg",
    printInCatalog: true,
    showInStorefront: false,
    year: "2024",
    medium: "Drawing and digital collage on paper",
    mediumZh: "纸上绘画与数字绘图拼贴",
    dimensions: "",
    dimensionsZh: "",
    figurineEn: "Figurine source: Han dynasty, 206 BCE–220 CE",
    figurineZh: "陶俑原型：汉代，公元前206年–公元220年",
    description: `<p>Fun In Progress, Times Square, New York & <a href="https://hmvcgallery.com/product/the-meeting-has-begun/" target="_blank" rel="noreferrer">HMVC Gallery</a> New York virtual showroom, February 1 – 28, 2026</p>`,
    descriptionZh: `<p>《进行中的乐趣》，时代广场，纽约，及 <a href="https://hmvcgallery.com/product/the-meeting-has-begun/" target="_blank" rel="noreferrer">HMVC Gallery</a> 纽约虚拟展厅，2026年2月1 – 28日</p>`,
  },
  {
    id: "5",
    title: "Remains No. 5",
    titleZh: "遗迹 其五",
    image: "/remains/05/main-wm-20261219.jpg",
    printInCatalog: true,
    showInStorefront: false,
    year: "2025",
    medium: "Drawing and digital collage on paper",
    mediumZh: "纸上绘画与数字绘图拼贴",
    dimensions: "",
    dimensionsZh: "",
    figurineEn: "Figurine source: Moche, c. 100–800 CE",
    figurineZh: "陶俑原型：莫切，约公元100年–800年",
    description: "",
    descriptionZh: "",
  },
  {
    id: "6",
    title: "Remains No. 6",
    titleZh: "遗迹 其六",
    image: "/remains/06/main-wm-20261219.jpg",
    printInCatalog: true,
    showInStorefront: false,
    year: "2024",
    medium: "Drawing and digital collage on paper",
    mediumZh: "纸上绘画与数字绘图拼贴",
    dimensions: "",
    dimensionsZh: "",
    figurineEn: "Figurine source: Pre-Columbian, c. 1500 BCE–16th century CE",
    figurineZh: "陶俑原型：前哥伦布，约公元前1500年–公元16世纪",
    description: "",
    descriptionZh: "",
  },
];

export function getRemainsWork(id: string): RemainsWork | undefined {
  return remainsWorks.find((w) => w.id === id);
}

/** The shop-facing main image for a work: its override when one is set. */
export function remainsMainImage(work: RemainsWork): string {
  return work.image ?? `/remains/${work.id.padStart(2, "0")}/main-wm-20261219.jpg`;
}
