export const catalogMeta = {
  en: "Remains",
  zh: "遗迹",
  medium: "Drawing and digital collage on paper",
  mediumZh: "纸上绘画与数字绘图拼贴",
  description: `<p>Remains borrows its visual grammar from museum-collected figurines from different civilizations and historical periods, and drops them without explanation into the theater of contemporary daily life. Through these artworks, I seek to ignite a spark of continuity between modern art and the diverse aesthetics of past civilizations.</p><p><a href="https://www.licc.uk/winners/winner.php?id=2-36390-25&OS=true" target="_blank">2024 London International Creative Competition (LICC) Official Selection · Create/Art</a>. The Remains series borrows its visual grammar from museum-collected figurines such as terracotta soldiers, grave goods, archaeological clay forms from different civilizations and historical periods, and drops them without explanation into the theater of contemporary daily life: the office, the quarterly review, the performance metric.</p>`,
  descriptionZh: `<p>《遗迹》的视觉语法借自博物馆收藏的、来自不同文明与不同历史时期的陶俑，并把它们不加解释地放进当代日常生活的剧场。通过这些作品，我试图在现代艺术与过去文明多样的美学之间，点燃延续的火花。</p><p><a href="https://www.licc.uk/winners/winner.php?id=2-36390-25&OS=true" target="_blank">2024年伦敦国际创意大赛（LICC）官方入选 · 艺术创作类</a>。《遗迹》系列从博物馆馆藏人俑中借取视觉语法：陶俑兵马、随葬器物、来自不同文明与历史时期的考古陶土形态，将它们不加解释地投入当代日常生活的剧场：办公室、季度述职、绩效指标。</p>`,
};

export interface RemainsWork {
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
  paylink?: string;
}

export const remainsWorks: RemainsWork[] = [
  {
    id: "1",
    title: "Remains No. 1",
    titleZh: "遗迹 其一",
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
    printInCatalog: true,
    showInStorefront: false,
    year: "2024",
    medium: "Drawing and digital collage on paper",
    mediumZh: "纸上绘画与数字绘图拼贴",
    dimensions: "",
    dimensionsZh: "",
    figurineEn: "Figurine source: Han dynasty, 206 BCE–220 CE",
    figurineZh: "陶俑原型：汉代，公元前206年–公元220年",
    description: "",
    descriptionZh: "",
  },
  {
    id: "5",
    title: "Remains No. 5",
    titleZh: "遗迹 其五",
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
