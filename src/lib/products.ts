import { pickLang } from "@/lib/bilingual";
import { remainsWorks } from "./remains";
import { spiritWorks } from "./21spirit";

// Auto-discovers all images in each product's imageFolder at build time.
// To add images to a product, just drop files into src/assets/products/<imageFolder>/.
const _allProductImages = import.meta.glob(
  '../assets/products/**/*.{jpg,jpeg,JPG,JPEG,png,PNG,gif,webp}',
  { eager: true, query: '?url', import: 'default' }
) as Record<string, string>

// Watermark batch 2026-12-19 added a "-wm-20261219" copy of most gallery
// photos into the same folders. The gallery auto-discovers every file in
// a folder, so original and watermarked copy showed side by side as
// duplicate-looking images. Rule: when a watermarked copy exists, the
// unwatermarked original leaves the gallery. The original file stays in
// the repo untouched; only the storefront reference goes.
const WATERMARK_SUFFIX = "-wm-20261219";
const fileStem = (filename: string) => filename.replace(/\.[a-z0-9]+$/i, "");
const isWatermarkedFile = (filename: string) => fileStem(filename).endsWith(WATERMARK_SUFFIX);
function watermarkedCounterpart(folder: string, filename: string): string | undefined {
  if (isWatermarkedFile(filename)) return undefined;
  const wanted = `${fileStem(filename)}${WATERMARK_SUFFIX}`;
  const prefix = `../assets/products/${folder}/`;
  for (const [path, url] of Object.entries(_allProductImages)) {
    if (!path.startsWith(prefix)) continue;
    if (fileStem(path.slice(prefix.length)) === wanted) return url;
  }
  return undefined;
}

// Print packets bundle a selection of images from a series, surface each
// item's own image as a detail image so buyers can see what's inside.
export const PRINT_PACKET_SERIES_IMAGES: Record<string, string[]> = {
  "remains-fine-art-print-packet": remainsWorks.map((w) => `/remains/${w.id.padStart(2, "0")}/main.jpg`),
  // The Spirit packet holds a fixed set of four prints (works 1 to 4). The
  // list is explicit so works added to the series later do not flow into
  // the packet on their own (her rule, 2026-12-04).
  "spirit-21-fine-art-print-packet": ["1", "2", "3", "4"].map((id) => `/21spirit/${id.padStart(2, "0")}/main.jpg`),
}

// Reference these when tagging a product as framed, to keep the name consistent.
export const FRAMED_ART_CATEGORY = "Framed Art";
export const FRAMED_ART_CATEGORY_ZH = "装裱艺术品";
export const ORIGINAL_ART_CATEGORY = "Original Art";
export const ORIGINAL_ART_CATEGORY_ZH = "原作";

// A product's category is `category` by default. To put a product in more than
// one category (e.g. an original painting that's also framed), set `categories`
// (and `categories_zh`) to the full list instead, these two helpers read
// whichever is present so callers never need to know which field was set.
export function getProductCategories(product: { category?: string | null; categories?: string[] }): string[] {
  if (product.categories && product.categories.length > 0) return product.categories;
  return product.category ? [product.category] : [];
}

export function getProductCategoriesZh(product: { category_zh?: string | null; categories_zh?: string[] }): string[] {
  if (product.categories_zh && product.categories_zh.length > 0) return product.categories_zh;
  return product.category_zh ? [product.category_zh] : [];
}

// A collection tags a product as part of a named creative series (e.g. "21 Spirit",
// "Slightly Useful Object") rather than a functional category (e.g. "Accessories").
// Products can belong to zero, one, or several collections. `id` is required (though
// unused) purely so TS doesn't treat this as an all-optional "weak type", most product
// sources don't have a `collections` field at all, which a weak type would reject outright.
export function getProductCollections(product: { id: unknown; collections?: string[] }): string[] {
  return product.collections ?? [];
}

export function getProductCollectionsZh(product: { id: unknown; collections_zh?: string[] }): string[] {
  return product.collections_zh ?? [];
}

// Explicit cover picks that beat the main.* rule below, keyed by product
// id, holding the cover filename inside the product's imageFolder. The
// sticker packet cover is her pick (2026-12-20): the packet photo on the
// checkered cloth, already in the gallery as its watermarked copy
// (SHOP W2NNRC47), so no second copy was added. The previous cover
// (main-wm-20261219.jpg) stays in the gallery behind it.
const PRODUCT_COVER_FILENAMES: Record<string, string> = {
  "remains-sticker-packet": "* Sticker packet 01-wm-20261219.jpg",
};

function findCoverImageUrl(productId: string, imageFolder?: string): string | undefined {
  const filename = PRODUCT_COVER_FILENAMES[productId];
  if (!filename || !imageFolder) return undefined;
  return _allProductImages[`../assets/products/${imageFolder}/${filename}`];
}

// Finds a file named "main" (any extension) inside a product's imageFolder,
// so a folder's main.* file always wins as the cover, regardless of what
// image_url happens to be set to below.
function findMainImageUrl(imageFolder?: string): string | undefined {
  if (!imageFolder) return undefined
  const prefix = `../assets/products/${imageFolder}/`
  let mainUrl: string | undefined
  for (const [path, url] of Object.entries(_allProductImages)) {
    if (!path.startsWith(prefix)) continue
    const filename = path.slice(prefix.length)
    const basename = filename.slice(0, filename.lastIndexOf('.'))
    if (basename.toLowerCase() === `main${WATERMARK_SUFFIX}`) return url
    if (basename.toLowerCase() === 'main') mainUrl = url
  }
  // No main-wm copy, but a renamed cover-wm copy of main exists: serve
  // the watermarked cover instead of the unwatermarked main original.
  if (mainUrl) {
    const coverWm = Object.entries(_allProductImages).find(
      ([path]) => path.startsWith(prefix) && fileStem(path.slice(prefix.length)) === `cover${WATERMARK_SUFFIX}`
    )
    if (coverWm) return coverWm[1]
  }
  return mainUrl
}

const rawProducts = [

  {
    id: "book-paintings-2019-2026",
    imageFolder: "book",
    title: "Chun Wang Paintings 2019–2026",
    name: "Chun Wang Paintings 2019–2026",
    title_zh: "Chun Wang绘画集 2019–2026",
    description_zh: "需要那种当代生活鲜少容许的凝视。",
    detailed_description_html_zh: `<p>收录了跨越七年的绘画作品，从水彩到综合媒材，涵盖四个系列的作品：<a href="/watercolor-catalog" target="_blank" rel="noreferrer">《残留》</a>、<a href="/watercolor-catalog" target="_blank" rel="noreferrer">《静物》</a>、<a href="/remains-catalog" target="_blank" rel="noreferrer">《遗迹》</a>、<a href="/21spirit-catalog" target="_blank" rel="noreferrer">《21世纪精神》</a>。</p>`,
    category_zh: "书籍",
    edition_info_zh: "",
    price: 40,
    currency: "USD",
    description: "Collects paintings spanning seven years, demanding the kind of looking that contemporary life rarely permits.",
    detailed_description_html: `<p><i>Chun Wang Paintings 2019–2026</i> collects paintings spanning seven years from watercolour to mixed media, across four series: <i><a href="/watercolor-catalog" target="_blank" rel="noreferrer">Residuals</a></i>, <i><a href="/watercolor-catalog" target="_blank" rel="noreferrer">Still Things</a></i>, <i><a href="/remains-catalog" target="_blank" rel="noreferrer">Remains</a></i>, and <i><a href="/21spirit-catalog" target="_blank" rel="noreferrer">Spirit of the 21st Century</a></i>.</p>`,
    dimensions: `Full color, 40 pages. 15 × 15 cm. Softcover, sleek and lightweight. Soft touch matte finish, velvety to the hand.`,
    dimensions_zh: `全彩印刷，40页，15 × 15 厘米。平装本，轻巧灵便，覆哑膜软触感封面。`,
    edition_info: null,
    edition_size: null,
    alt_text: "Chun Wang Paintings 2019–2026 book",
    image_url: new URL("../assets/products/book/main.jpg", import.meta.url).href,
    is_active: true,
    printInCatalog: false,
    showInStorefront: false,
    category: "Books",
    created_at: new Date().toISOString(),
    paylink: "https://www.paypal.com/ncp/payment/YXJ36FNDULK5L",
    soldOut: false,
  },
  {
    id: "tote",
    imageFolder: "remainstote",         // folder in src/assets/products/
    title: "Remains Tote Bag",
    name: "Remains Tote Bag",
    title_zh: "《遗迹》托特包",
    description_zh: "为日常通勤者和潮流引领者打造的企业超现实主义托特包。",
    detailed_description_html_zh: `<p>《遗迹》系列曾<a href="https://www.licc.uk/winners/winner.php?id=2-36390-25&OS=true" target="_blank" rel="noreferrer">入选</a>2024年伦敦国际创意大赛(LICC) 艺术创作组别。《遗迹》的视觉语法借自博物馆收藏的、来自不同文明与不同历史时期的陶俑，并把它们不加解释地放进当代日常生活的剧场。通过这些作品，我试图在现代艺术与过去文明多样的美学之间，点燃延续的火花。<br>这款双面设计tote包由耐磨的100%斜纹棉布制成，坚固的棉质提手确保了频繁使用时的舒适度。</p>`,
    category_zh: "配件",
    edition_info_zh: "",
    price: 35,
    currency: "USD",
    description: "Corporate Surrealism for the daily commuter and the trendsetter alike.",
    detailed_description_html: `
  <p><a href="https://www.licc.uk/winners/winner.php?id=2-36390-25&OS=true" target="_blank" rel="noreferrer">Official Selection</a> for 2024 London International Creative Competition (LICC) in Create/Art category, <i>Remains</i> borrows its visual grammar from museum-collected figurines from different civilizations and historical periods, and drops them without explanation into the theater of contemporary daily life. Through these artworks, I seek to ignite a spark of continuity between modern art and the diverse aesthetics of past civilizations. <br>
This tote is crafted from durable 100% cotton twill. Its sturdy cotton handles ensure comfort and resilience for frequent use. <br>
Dimension: 35 x 35 cm</p>
    `.trim(),
    dimensions: ``,
    dimensions_zh: ``,
    edition_info: null,
    edition_size: null,
    alt_text: "Remains Tote Bag",
    image_url: new URL("../assets/products/remainstote/cover-20261208-wm-20261219.jpg", import.meta.url).href,
    is_active: true,
    printInCatalog: false,
    showInStorefront: true,
    highlight: true,
    category: "Accessories",
    collections: ["Remains"],
    collections_zh: ["遗迹"],
    created_at: new Date().toISOString(),
    paylink: 'https://www.paypal.com/ncp/payment/WFPH39Q2FQJHU'
  },
  {
    id: "remain-tshirt",
    imageFolder: "remainstshirt",
    title: "The Meeting has begun Tee (Unisex, Oversized)",
    name: "The Meeting has begun Tee (Unisex, Oversized)",
    title_zh: "《遗迹》中性宽松T恤",
    description_zh: "我们没什么可贡献的。",
    detailed_description_html_zh: `<p><a href="/remains-catalog">《遗迹》系列</a>曾入选2024年伦敦国际创意大赛(LICC) 艺术创作组别。《遗迹》的视觉语法借自博物馆收藏的、来自不同文明与不同历史时期的陶俑，并把它们不加解释地放进当代日常生活的剧场。通过这些作品，我试图在现代艺术与过去文明多样的美学之间，点燃延续的火花。<br>这款T恤采用优质棉质面料制成，穿着舒适，适合日常穿着。<br>均码</p><p>这款 T 恤上的作品 The Meeting Has Begun 曾于 2026 年 2 月在纽约时代广场公开展映（Fun In Progress，<a href="https://hmvcgallery.com/product/the-meeting-has-begun/" target="_blank" rel="noreferrer">HMVC Gallery</a>）。</p>`,
    category_zh: "配件",
    edition_info_zh: "",
    price: 35,
    currency: "USD",
    description: "We have nothing to contribute to",
    detailed_description_html: `
  <p><a href="https://www.licc.uk/winners/winner.php?id=2-36390-25&OS=true" target="_blank" rel="noreferrer">Official Selection</a> for 2024 London International Creative Competition (LICC) in Create/Art category, <i><a href="/remains-catalog">Remains</a></i> borrows its visual grammar from museum-collected figurines from different civilizations and historical periods, and drops them without explanation into the theater of contemporary daily life. Through these artworks, I seek to ignite a spark of continuity between modern art and the diverse aesthetics of past civilizations. <br>
This unisex oversized t-shirt is crafted from soft, premium cotton for everyday comfort. <br>
One size.</p>
  <p>The Meeting Has Begun, the artwork on this tee, was publicly screened in Times Square, New York, in Fun In Progress, <a href="https://hmvcgallery.com/product/the-meeting-has-begun/" target="_blank" rel="noreferrer">HMVC Gallery</a>, in February 2026.</p>
    `.trim(),
    dimensions: ``,
    dimensions_zh: ``,
    edition_info: null,
    edition_size: null,
    alt_text: "Remains T-Shirt",
    image_url: new URL("../assets/products/remainstshirt/main.jpg", import.meta.url).href,
    is_active: true,
    printInCatalog: false,
    // Hidden at her word, 2026-12-20, the same way as the other
    // hidden products: the selling setup (price, copy, images) stays
    // in place underneath; the hidden flag governs.
    hidden: true,
    showInStorefront: false,
    category: "Accessories",
    collections: ["Remains"],
    collections_zh: ["遗迹"],
    created_at: new Date().toISOString(),
    paylink: 'https://www.paypal.com/ncp/payment/47BGDH4F3QUS6'
  },
  {
    id: "remains-sticker-packet",
    imageFolder: "remainsstickerpacket",
    title: "Remains Sticker Packet",
    name: "Remains Sticker Packet",
    title_zh: "《遗迹》贴纸套装",
    description_zh: "《遗迹》贴纸套装。古代陶俑过现代生活，贴在笔记本、水杯、行李箱上都行。",
    detailed_description_html_zh: `<p><a href="/remains-catalog">《遗迹》系列</a>曾入选2024年伦敦国际创意大赛(LICC) 艺术创作组别。《遗迹》的视觉语法借自博物馆收藏的、来自不同文明与不同历史时期的陶俑，并把它们不加解释地放进当代日常生活的剧场。通过这些作品，我试图在现代艺术与过去文明多样的美学之间，点燃延续的火花。</p>`,
    category_zh: "文具",
    edition_info_zh: "",
    price: 5,
    currency: "USD",
    description: "Remains sticker pack. Ancient clay figures living modern life, for notebooks, bottles, and suitcases.",
    detailed_description_html: `
  <p><a href="https://www.licc.uk/winners/winner.php?id=2-36390-25&OS=true" target="_blank" rel="noreferrer">Official Selection</a> for 2024 London International Creative Competition (LICC) in Create/Art category, <i><a href="/remains-catalog">Remains</a></i> borrows its visual grammar from museum-collected figurines from different civilizations and historical periods, and drops them without explanation into the theater of contemporary daily life. Through these artworks, I seek to ignite a spark of continuity between modern art and the diverse aesthetics of past civilizations.</p>
    `.trim(),
    dimensions: ``,
    dimensions_zh: ``,
    edition_info: null,
    edition_size: null,
    alt_text: "Remains Sticker Packet",
    image_url: new URL("../assets/products/remainsstickerpacket/* Sticker packet 01-wm-20261219.jpg", import.meta.url).href,
    is_active: true,
    printInCatalog: false,
    showInStorefront: true,
    category: "Stationery",
    collections: ["Remains"],
    collections_zh: ["遗迹"],
    created_at: new Date().toISOString(),
    paylink: 'https://www.paypal.com/ncp/payment/HV7FLGWWJDRYC'
  },
  {
    id: "every-flush-bath-mat",
    imageFolder: "everyflushnathmat",
    title: "Every flush is a new beginning Bath mat",
    name: "Every flush is a new beginning Bath mat",
    title_zh: "每次冲水都是新的开始 浴室地垫",
    description_zh: "每次冲水都是新的开始。",
    detailed_description_html_zh: `<p>《遗迹》系列曾<a href="https://www.licc.uk/winners/winner.php?id=2-36390-25&OS=true" target="_blank" rel="noreferrer">入选</a>2024年伦敦国际创意大赛(LICC) 艺术创作组别。《遗迹》的视觉语法借自博物馆收藏的、来自不同文明与不同历史时期的陶俑，并把它们不加解释地放进当代日常生活的剧场。通过这些作品，我试图在现代艺术与过去文明多样的美学之间，点燃延续的火花。</p>`,
    category_zh: "家居",
    edition_info_zh: "",
    price: 30,
    currency: "USD",
    description: "Every flush is a new beginning.",
    detailed_description_html: `
  <p><a href="https://www.licc.uk/winners/winner.php?id=2-36390-25&OS=true" target="_blank" rel="noreferrer">Official Selection</a> for 2024 London International Creative Competition (LICC) in Create/Art category, <i>Remains</i> borrows its visual grammar from museum-collected figurines from different civilizations and historical periods, and drops them without explanation into the theater of contemporary daily life. Through these artworks, I seek to ignite a spark of continuity between modern art and the diverse aesthetics of past civilizations.</p>
    `.trim(),
    dimensions: ``,
    dimensions_zh: ``,
    edition_info: null,
    edition_size: null,
    alt_text: "Every flush is a new beginning Bath mat",
    image_url: new URL("../assets/products/everyflushnathmat/Fresh Bath Mat photo-wm-20261219.jpg", import.meta.url).href,
    is_active: true,
    printInCatalog: true,
    showInStorefront: true,
    highlight: true,
    category: "Home Decor",
    collections: ["Remains"],
    collections_zh: ["遗迹"],
    created_at: new Date().toISOString(),
    paylink: 'https://www.paypal.com/ncp/payment/RGB545X9XJW6G'
  },

  {
    id: "black-mirrors",
    imageFolder: "blackmirrors",
    title: "Black Mirrors",
    name: "Black Mirrors",
    title_zh: "黑镜",
    description_zh: "一组原创油画，布面。",
    detailed_description_html_zh: `<p><i>黑镜</i>，油彩与智能手机，布面。我们每天盯着屏幕，屏幕也在打量我们。这两幅画将这种对视定格在画布上：一大一小，一个姿态，两种尺度。</p><p>大幅：31 × 91 厘米 &nbsp;|&nbsp; 小幅：23 × 31 厘米</p><p>《日光》（《黑镜》），Lodger Gallery，线上，2022年3月30日</p><p>《我们很抱歉地通知您》（《黑镜》），LAPSUS，蒂米什瓦拉，罗马尼亚，及 New Art City，2022年8 – 9月</p>`,
    category_zh: "原作",
    collections: ["21 Spirit"],
    collections_zh: ["21世纪精神"],
    edition_info_zh: "",
    price: 850,
    printInCatalog: false,
    showInStorefront: true,
    currency: "USD",
    description: "Set of 2 original oil paintings. Oil and used smartphone on canvas.",
    detailed_description_html: `<p><i>Black Mirror</i>, Oil and Smartphone on canvas.<br>
Large: 31 × 91 cm &nbsp;|&nbsp; Small: 23 × 31 cm</p><p>Light of Day (Black Mirror), Lodger Gallery, digital, March 30, 2022</p><p>We Are Sorry To Inform You That (Black Mirror), LAPSUS, Timișoara, Romania, and New Art City, August – September 2022</p>`.trim(),
    // dimensions: `Large: 12″ × 36″ · Small: 9″ × 12″`,
    // dimensions_zh: `大幅：12″ × 36″ · 小幅：9″ × 12″`,
    edition_info: null,
    edition_size: null,
    alt_text: "Black Mirrors, set of 2 original paintings",
    image_url: new URL("../assets/products/blackmirrors/main.jpg", import.meta.url).href,
    is_active: true,
    category: "Original Art",
    created_at: new Date().toISOString(),
    paylink: "https://www.paypal.com/ncp/links/2XJEQW5UZ3NRU"
  },

  {
    id: "residuals-25-original",
    title: "Residuals #25",
    name: "Residuals #25",
    title_zh: "残留 其二十五",
    description_zh: "《残留》系列原作。",
    detailed_description_html_zh: `<p>纸本水彩，已装裱，随时可挂。</p>`,
    category_zh: "原作",
    categories_zh: ["原作", FRAMED_ART_CATEGORY_ZH],
    edition_info_zh: "",
    price: 90,
    currency: "USD",
    description: "Original watercolor from the Residuals series.",
    detailed_description_html: `<p>Watercolor on paper, framed and ready to hang.</p>`,
    dimensions: "13 × 18 cm",
    dimensions_zh: "13 × 18 厘米",
    edition_info: null,
    edition_size: null,
    alt_text: "Residuals #25, original watercolor, framed",
    image_url: "/watercolors/25/main.jpg",
    imageFolder: "residuals-25-original",
    is_active: true,
    printInCatalog: false,
    showInStorefront: true,
    category: "Original Art",
    categories: ["Original Art", FRAMED_ART_CATEGORY],
    created_at: new Date().toISOString(),
    // Stale paylink removed 2026-12-17: it pointed at Residuals #4.
    // Cart checkout uses the listing price.
    paylink: ""
  },

  {
    id: "breakfast-residuals-no-1-print",
    // Her call (2026-12-12): this print listing and the framed
    // original listing (/watercolors/1) sat side by side with the
    // same title. The listing titles now say which is which; the
    // work's own title is unchanged.
    title: "Breakfast Residuals No. 1 Print",
    name: "Breakfast Residuals No. 1 Print",
    title_zh: "早餐残留 其一 印品",
    description_zh: "《残留》系列的艺术微喷印刷品。艺术家亲笔签名，编号版数。原作入选英国伦敦 Royal Watercolour Society《RWS Open 2027》长名单。",
    detailed_description_html_zh: `<p>23 × 30 厘米艺术微喷，哑光艺术纸印制。</p><p>原作入选英国伦敦 Royal Watercolour Society《<a href="https://www.royalwatercoloursociety.co.uk/competition/" target="_blank" rel="noreferrer">RWS Open 2027</a>》长名单。</p>`,
    category_zh: "艺术微喷",
    categories_zh: ["艺术微喷"],
    edition_info_zh: "",
    price: 10,
    currency: "USD",
    description: "Fine art print from the Residuals series. Signed and editioned by the artist. The original was longlisted for RWS Open 2027, Royal Watercolour Society, London, UK.",
    detailed_description_html: `<p>23 × 30 cm fine art print. Printed on matte fine art paper.</p><p>The original was longlisted for <a href="https://www.royalwatercoloursociety.co.uk/competition/" target="_blank" rel="noreferrer">RWS Open 2027</a>, Royal Watercolour Society, London, UK.</p>`,
    dimensions: "23 × 30 cm",
    dimensions_zh: "23 × 30 厘米",
    edition_info: null,
    edition_size: null,
    alt_text: "Breakfast Residuals No. 1, fine art print",
    image_url: "/watercolors/01/main.jpg",
    is_active: true,
    printInCatalog: false,
    showInStorefront: true,
    highlight: true,
    category: "Fine Art Prints",
    categories: ["Fine Art Prints"],
    created_at: new Date().toISOString(),
    paylink: "https://www.paypal.com/ncp/payment/PHRVNL65LDTX2"
  },

  {
    id: "statement-earrings",
    imageFolder: "earrings",
    title: "Game of Power Handmade Lacquer Earrings",
    name: "Game of Power Handmade Lacquer Earrings",
    title_zh: "「权力的游戏」手作大漆耳环",
    description_zh: "手作大漆耳环，结实防水，一物可三用。",
    detailed_description_html_zh: `<p>结实防水。以纸制胎骨，层叠涂覆漆树液和金属色，以多样的材质在耳畔拼贴一点独特，戴上后不会显得很夸张。可以一物多用：既是耳环也是桌面雕塑或书签。</p>`,
    category_zh: "配件",
    edition_info_zh: "",
    price: 20,
    currency: "USD",
    description: "Handmade urushi lacquer earrings. Waterproof, wearable, doubles as a desk sculpture or bookmark.",
    detailed_description_html: `<p>The <i>Game of Power</i> style, our first foray into traditional urushi lacquerwork. A paper core, layered coat by coat with lacquer sap and metallic pigments. Waterproof and built to last.<br><br>Wears quietly enough that it won't announce itself before you do. Also works as a desk sculpture or bookmark, one object, three lives.</p>`.trim(),
    dimensions: ``,
    dimensions_zh: ``,
    edition_info: null,
    edition_size: null,
    alt_text: "Statement Earrings, handmade",
    image_url: new URL("../assets/products/earrings/earring 1-wm-20261219.jpg", import.meta.url).href,
    is_active: true,
    printInCatalog: false,
    showInStorefront: false,
    categories: ["Accessories"],
    categories_zh: ["配件"],
    created_at: new Date().toISOString(),
    paylink: "mailto:chunwang.me@gmail.com"
  },
  {
    id: "custom-logo-stamp",
    imageFolder: "logostamp",
    title: "Custom Portrait Stamp",
    name: "Custom Portrait Stamp",
    title_zh: "定制肖像印章",
    description_zh: "你的脸，你的印章。自动上墨，四种尺寸，五种墨色，盖在哪里，哪里就是你的。",
    detailed_description_html_zh: `<p>这枚印章以你的肖像作为印模，不是公司Logo，不是字母组合，是你本人。每次盖下去，都是一次小小的宣示：这件事，我经手了。</p><p>自动上墨设计，无需额外墨垫。四种尺寸可选，五种墨色（黑、蓝、红、绿、紫），适配不同场合的不同气场。适合信封、文件、包装、或者任何你觉得需要留下印记的地方。</p><p>下单后请提供你的肖像图片，我们将为你定制专属印模。</p>`,
    category_zh: "配件",
    edition_info_zh: "",
    price: 25,
    currency: "USD",
    description: "Your portrait, self-inked and ready to claim anything you touch.",
    detailed_description_html: `<p>Not a monogram. Not a logo. Your actual face, pressed into every document, envelope, and package that leaves your hands. A quiet, slightly absurd assertion of authorship.</p><p>Self-inking mechanism, no separate ink pad required. Available in 4 sizes and 5 ink colours (black, blue, red, green, violet) to suit the occasion's mood. Send your portrait after ordering; the stamp is made to your image.</p>`,
    dimensions: `4 sizes available`,
    dimensions_zh: `四种尺寸可选`,
    edition_info: null,
    edition_size: null,
    alt_text: "Custom Portrait Self-Inking Stamp",
    image_url: new URL("../assets/products/logostamp/main.jpg", import.meta.url).href,
    is_active: true,
    printInCatalog: false,
    showInStorefront: false,
    category: "Accessories",
    created_at: new Date().toISOString(),
    paylink: ""
  },

  {
    id: "artbox-watercolor",
    highlight: false,
    imageFolder: "artbox-watercolor",
    title: "Chun Wang Watercolor Artbox",
    name: "Chun Wang Watercolor Artbox",
    title_zh: "王淳水彩艺术礼盒",
    description_zh: "一盒23 × 30 厘米水彩印刷品, 精选自《残留》与《静物》两个水彩系列。",
    detailed_description_html_zh: `<p>精选自《残留》与《静物》两个水彩系列，以23 × 30 厘米档案级哑光艺术纸印刷，可直接装框。收于硬质礼盒之中，是将凝视带回家的方式。每张印刷品均有签名和限量版号。</p>`,
    category_zh: "艺术礼盒",
    edition_info_zh: "",
    price: 65,
    currency: "USD",
    description: "Watercolor prints in a box, residuals and still things, made permanent. Signed Edition.",
    detailed_description_html: `<p>A curated selection of 23 × 30 cm archival matte fine art paper prints from the <em>Residuals</em> and <em>Still Things</em> watercolor series, works that catch the everyday just after it has been used, just before it disappears. Presented in a rigid artbox and ready to frame. Each art box is signed and editioned.</p>`,
    dimensions: `Box: 34 × 25 × 5 cm Prints: 31 × 23 cm`,
    dimensions_zh: `礼盒：34 × 25 × 5 厘米 印刷品：31 × 23 厘米`,
    edition_info: null,
    edition_size: null,
    alt_text: "Watercolor Artbox, curated 23 × 30 cm print collection",
    image_url: new URL("../assets/products/artbox-watercolor/main.webp", import.meta.url).href,
    is_active: true,
    printInCatalog: false,
    showInStorefront: true,
    category: "Art Boxes",
    created_at: new Date().toISOString(),
    paylink: "https://www.paypal.com/ncp/payment/VZHL787738Y7W"
  },

  {
    id: "a6-binder",
    imageFolder: "binder",
    title: "Versatile A6 Binder",
    name: "Versatile A6 Binder",
    title_zh: "多功能A6活页夹",
    description_zh: "艺术插页与功能内页兼备，一本可以随时重组的日常手册。",
    detailed_description_html_zh: `<p>这款A6活页夹以艺术性与实用性为出发点：内附多种艺术图案插页与功能性内页，可根据个人需求自由组合、随时替换。</p><p>紧凑的A6尺寸便于随身携带，六孔活页设计兼容标准活页内芯。适合作为随身记事本、创意手帐，或单纯作为一个有审美立场的文具收纳工具。</p>`,
    category_zh: "文具",
    edition_info_zh: "",
    price: 15,
    currency: "USD",
    description: "Artwork meets function, an A6 binder with art and utility inserts you can reorganize at will.",
    detailed_description_html: `<p>A compact A6 binder built for the person who refuses to choose between aesthetics and utility. Comes with a selection of artwork inserts alongside functional pages, swap them out, rearrange, make it yours.</p><p>Six-ring mechanism compatible with standard A6 refills. Slim enough for a bag pocket, substantial enough to mean it.</p>`,
    dimensions: "A6 (105 × 148 mm)",
    dimensions_zh: "A6（105 × 148 毫米）",
    edition_info: null,
    edition_size: null,
    alt_text: "Versatile A6 Binder with artwork and functional inserts",
    image_url: new URL("../assets/products/binder/main.jpg", import.meta.url).href,
    is_active: true,
    printInCatalog: false,
    showInStorefront: false,
    category: "Stationery",
    created_at: new Date().toISOString(),
    paylink: ""
  },

  {
    id: "studio-magnetic-bookmark",
    imageFolder: "studiomagneticbookmark",
    title: "Chun Wang Studio Magnetic Bookmark",
    name: "Chun Wang Studio Magnetic Bookmark",
    title_zh: "王淳工作室磁性书签",
    description_zh: "静物系列作品的双面设计",
    detailed_description_html_zh: ``,
    category_zh: "文具",
    collections: ["Still Things"],
    collections_zh: ["静物"],
    edition_info_zh: "",
    price: 9,
    currency: "USD",
    description: "A double-sided design from the Still Things series.",
    detailed_description_html: ``,
    dimensions: "",
    dimensions_zh: "",
    edition_info: null,
    edition_size: null,
    alt_text: "Chun Wang Studio Magnetic Bookmark",
    image_url: new URL("../assets/products/studiomagneticbookmark/cover-wm-20261220.jpg", import.meta.url).href,
    is_active: true,
    printInCatalog: false,
    showInStorefront: true,
    category: "Stationery",
    created_at: new Date().toISOString(),
    paylink: "https://www.paypal.com/ncp/payment/BAK4Z2KE97GUY"
  },

  {
    id: "hand-painted-watercolor-bookmark-set",
    imageFolder: "handpaintedwatercolorbookmarkset",
    title: "Hand-Painted Watercolor Bookmark Set",
    name: "Hand-Painted Watercolor Bookmark Set",
    title_zh: "手绘水彩书签套装",
    description_zh: "手绘水彩，手工剪成。每套都不一样。",
    detailed_description_html_zh: `<p>水彩画在纸上，再手工剪成书签。形状顺着颜色走，每套都不一样。</p>`,
    category_zh: "文具",
    collections: [],
    collections_zh: [],
    edition_info_zh: "",
    price: 50,
    currency: "USD",
    soldOut: true,
    description: "Hand-painted watercolor, cut by hand. Every set is different.",
    detailed_description_html: `<p>Watercolor painted on paper, then cut by hand into bookmarks. The shapes follow the color. Every set is different.</p>`,
    dimensions: "Watercolor on paper, hand cut",
    dimensions_zh: "纸上水彩，手工剪裁",
    edition_info: null,
    edition_size: null,
    alt_text: "Hand-Painted Watercolor Bookmark Set",
    image_url: new URL("../assets/products/handpaintedwatercolorbookmarkset/cover-20261217b-wm-20261219.jpg", import.meta.url).href,
    is_active: true,
    printInCatalog: true,
    showInStorefront: true,
    category: "Stationery",
    searchKeywords: "bookmark bookmarks watercolor hand painted hand cut paper Borges",
    searchKeywordsZh: "书签 水彩 手绘 剪纸 纸",
    created_at: new Date().toISOString(),
    paylink: ""
  },

  {
    id: "mixology-planter-1",
    imageFolder: "mixologyplanter1",
    title: "Leaky Boundaries Planter #1",
    name: "Leaky Boundaries Planter #1",
    title_zh: "《渗漏的边界》种植盆 #1",
    description_zh: "层叠玻璃种植器，盛着水、根须与静静生长的绿意。",
    detailed_description_html_zh: `<p>一件层叠玻璃种植器，透明容器层层叠起，托住一株正在生根蔓延的吊兰。</p><p>半是种植器，半是静物：水、玻璃与绿意，在任何一角落窗台上悄然构成自己的画面。</p>`,
    category_zh: "家居",
    collections_zh: ["微用之物"],
    edition_info_zh: "",
    price: 35,
    currency: "USD",
    description: "A layered glass planter, holding water, roots, and quiet green life.",
    detailed_description_html: `<p>A layered glass planter, a clear vessel stacked in tiers, cradling a rooting spider plant as it trails and multiplies.</p><p>Part planter, part Still Things: water, glass, and green making their own quiet composition on any shelf or windowsill.</p>`,
    dimensions: "",
    dimensions_zh: "",
    edition_info: null,
    edition_size: null,
    alt_text: "Leaky Boundaries Planter #1",
    image_url: new URL("../assets/products/mixologyplanter1/main.jpg", import.meta.url).href,
    is_active: true,
    printInCatalog: false,
    showInStorefront: false,
    category: "Home Decor",
    collections: ["Slightly Useful Object"],
    created_at: new Date().toISOString(),
    paylink: "https://www.paypal.com/ncp/payment/SKAWTMWVQZHY4"
  },

  {
    id: "mixology-planter-2",
    imageFolder: "mixologyplanter2",
    title: "Leaky Boundaries: Morning in the Nest",
    name: "Leaky Boundaries: Morning in the Nest",
    title_zh: "渗漏的边界：巢中清晨",
    description_zh: "四腿巢碗，摇摇晃晃，小人坐在里面等待那片永不凉透的吐司。",
    detailed_description_html_zh: `<p>我的陶瓷作品从实用器型起步，烛台、杯子、碗，而后渗入超现实的景观。</p><p>以泥板手工搭建，施以釉料，每件作品都邀请了非陶瓷的客人：干燥植物、皮毛、玻璃与微型塑料小人。一个小职员在粉色蜡烛下靠着电脑睡着了；一头猪站在盛满花朵的玻璃杯上；一个婴儿在摇摇晃晃的巢碗里等待吐司。这些是功能性容器，也属于梦境逻辑与荒诞，在实用、雕塑与故事之间制造出渗漏的边界。</p><p>手建白炻器巢碗，四腿，釉料，枯枝，微型烤面包机与吐司，小人偶。约 15 × 25 × 46 厘米。</p>`,
    category_zh: "家居",
    collections_zh: ["微用之物"],
    edition_info_zh: "",
    price: 35,
    currency: "USD",
    description: "A wobbly nest-bowl on four legs, where a tiny figure waits for toast that never cools.",
    detailed_description_html: `<p>My ceramics begin as functional forms, a candle holder, a cup, a bowl, then leak into surreal landscapes.</p><p>Hand-built in clay with glazes, each piece invites non-ceramic guests: dried plants, fur, glass, and miniature plastic figures. A tiny worker sleeps beside his computer under a pink candle. A pig balances on a flower-filled glass. A baby waits for toast in a wobbly nest-bowl. These are functional containers, but also of dream logic and absurdity, creating leaky boundaries between utility, sculpture, and story.</p><p>Hand-built white stoneware nest-bowl on four legs, glaze, dried twigs, miniature toaster with toast, figure. Approx. 15 × 25 × 46 cm.</p>`,
    dimensions: "Hand-built white stoneware nest-bowl on four legs, glaze, dried twigs, miniature toaster with toast, figure Approx. 15 × 25 × 46 cm.",
    dimensions_zh: "手建白炻器巢碗，四腿，釉料，枯枝，微型烤面包机与吐司，小人偶 约 15 × 25 × 46 厘米。",
    edition_info: null,
    edition_size: null,
    alt_text: "Mixology Planter, Morning in the Nest",
    image_url: new URL("../assets/products/mixologyplanter2/Morning_in_the_Nest_1-wm-20261219.jpg", import.meta.url).href,
    is_active: true,
    printInCatalog: false,
    showInStorefront: false,
    category: "Home Decor",
    collections: ["Slightly Useful Object"],
    created_at: new Date().toISOString(),
    paylink: "https://www.paypal.com/ncp/payment/SKAWTMWVQZHY4"
  },

  {
    id: "mixology-planter-3",
    imageFolder: "mixologyplanter3",
    title: "Leaky Boundaries: Aperitif",
    name: "Leaky Boundaries: Aperitif",
    title_zh: "渗漏的边界：开胃酒",
    description_zh: "陶瓷与玻璃打造的花器，缀以仿皮草。",
    detailed_description_html_zh: `<p>我的陶瓷作品从实用器型起步, 而后渗入超现实的景观。</p><p>以泥板手工搭建，施以釉料，每件作品都邀请了非陶瓷的客人：干燥植物、皮毛、玻璃与微型塑料小人。一个小职员在粉色蜡烛下靠着电脑睡着了；一头猪站在盛满花朵的玻璃杯上；一个婴儿在摇摇晃晃的巢碗里等待吐司。这些是功能性容器，也属于梦境逻辑与荒诞，在实用、雕塑与故事之间制造出渗漏的边界。</p><p>陶瓷，玻璃鸡尾酒杯，仿皮草，鲜花，樱桃梗，微型猪偶。约 13 × 13 × 15 厘米。</p>`,
    category_zh: "家居",
    collections_zh: ["微用之物"],
    edition_info_zh: "",
    price: 35,
    currency: "USD",
    description: "A working flower vessel in ceramic and glass, dressed in faux fur.",
    detailed_description_html: `<p>My ceramics begin as functional forms, then leak into surreal landscapes.</p><p>Hand-built in clay with glazes, each piece invites non-ceramic guests: dried plants, fur, glass, and miniature plastic figures. A tiny worker sleeps beside his computer under a pink candle. A pig balances on a flower-filled glass. A baby waits for toast in a wobbly nest-bowl. These are functional containers, but also of dream logic and absurdity, creating leaky boundaries between utility, sculpture, and story.</p>`,
    dimensions: "Ceramics, glass cocktail cup, faux fur, miniatures. Approx. 13 × 13 × 15 cm.",
    dimensions_zh: "陶瓷，玻璃鸡尾酒杯，仿皮草，微型摆件。约 13 × 13 × 15 厘米。",
    edition_info: null,
    edition_size: null,
    alt_text: "Mixology Planter #3",
    image_url: new URL("../assets/products/mixologyplanter3/main.jpg", import.meta.url).href,
    is_active: true,
    printInCatalog: false,
    // Hidden at her word, 2026-12-09, the same way as /21spirit/7
    // and /21spirit/10: the selling setup (price, paylink) stays in
    // place underneath; the hidden flag governs, and the storefront
    // flag keeps it out of the print catalog and the room preview.
    hidden: true,
    showInStorefront: false,
    category: "Home Decor",
    collections: ["Slightly Useful Object"],
    created_at: new Date().toISOString(),
    paylink: "https://www.paypal.com/ncp/payment/SKAWTMWVQZHY4"
  },

  {
    id: "mixology-planter-4",
    imageFolder: "mixologyplanter4",
    highlight: true,
    title: "Leaky Boundaries: After Hours Altar",
    name: "Leaky Boundaries: After Hours Altar",
    title_zh: "渗漏的边界：下班后的祭坛",
    description_zh: "小职员在电脑旁睡去，粉色蜡烛在头顶燃烧，加班时光延伸进了另一个维度。",
    detailed_description_html_zh: `<p>我的陶瓷作品从实用器型起步，烛台、杯子、碗，而后渗入超现实的景观。</p><p>一个小职员在粉色蜡烛下靠着电脑睡着了。</p><p>我有意保留了它的结构感和不规整，所以你还能看到手工捏制的盘条痕迹，深蓝色的釉在那里厚厚地堆积。</p><p>很喜欢看它现在这个样子，点着粉色的长烛，在桌上微微歪着。</p>`,
    category_zh: "家居",
    collections_zh: ["微用之物"],
    edition_info_zh: "",
    price: 60,
    currency: "USD",
    description: "A tiny worker asleep at his desk, beneath a pink candle, overtime extended into another dimension.",
    detailed_description_html: `<p>My ceramics begin as functional forms, a candle holder, a cup, a bowl, then leak into surreal landscapes.</p><p>A tiny worker sleeps beside his computer under a pink candle.</p><p>I kept it intentionally structural and uneven, so you can still see the pinched coils where the dark blue glaze pools thick.</p><p>Love seeing it like this, lit with pink tapers, a little lopsided on the desk.</p>`,
    context_html_zh: `<p>曾展于长岛城第 13 届 <a href="https://www.licartists.org/licao13" target="_blank" rel="noopener noreferrer">LIC Open Art Festival</a> 的陶瓷群展《<a href="https://brickhouseny.com/pages/events" target="_blank" rel="noopener noreferrer">Leaky Boundaries</a>》。</p><blockquote style="font-style:italic"><p>你从哪里开始做陶瓷并不重要，你的想法、方向或抱负都不重要。最终，还有历史。数不清的杯子、碗、油灯、神像、首饰……房子。在某个时刻，也许你会想，一切是不是都已经被做过了。</p><p>所以，这个展览讲的是直面这件事。谁能说碗是什么？盘子又有什么关系？如果我们谈的只是容器，那么神像的模型所承载的，比一只杯子更多。</p><p>边界是非常渗漏的。</p></blockquote><p>展览文字。文字：Eric Lawrence。</p><p style="margin-top:32px"><img src="/products/leaky-boundaries-gallery-view-2026.webp" alt="Leaky Boundaries 展厅" style="max-width:100%;height:auto" /></p><p style="font-size:12px;padding-bottom:16px"><a href="https://brickhouseny.com/pages/events" target="_blank" rel="noopener noreferrer">Leaky Boundaries</a> 展厅，Metropolitan Building，2026 年 5 月。</p>`,
    context_html: `<p>Exhibited in <a href="https://brickhouseny.com/pages/events" target="_blank" rel="noopener noreferrer">Leaky Boundaries</a>, the ceramics group exhibition of the 13th <a href="https://www.licartists.org/licao13" target="_blank" rel="noopener noreferrer">LIC Open Art Festival</a>, Long Island City.</p><blockquote style="font-style:italic"><p>It doesn't matter where you begin with ceramics, your ideas, direction, or ambitions. Eventually, there's the history. Countless cups, bowls, oil lamps, deities, jewelry...houses. At some point maybe you wonder if everything has already been done.</p><p>So, this show is about facing up to it. Who's to say what a bowl is? What does a plate have to do? If we're just talking containers then the model of a deity holds more than a cup.</p><p>There are very leaky boundaries.</p></blockquote><p>Exhibition text. Words by Eric Lawrence.</p><p style="margin-top:32px"><img src="/products/leaky-boundaries-gallery-view-2026.webp" alt="Leaky Boundaries gallery view" style="max-width:100%;height:auto" /></p><p style="font-size:12px;padding-bottom:16px"><a href="https://brickhouseny.com/pages/events" target="_blank" rel="noopener noreferrer">Leaky Boundaries</a> gallery view, the Metropolitan Building, May 2026.</p>`,
    dimensions: "Hand-built stoneware, glaze, candle, dried grass, miniature computer and figure Approx. 13 × 20 × 46 cm.",
    dimensions_zh: "手建炻器，釉料，蜡烛，干草，微型电脑及人偶 约 13 × 20 × 46 厘米。",
    edition_info: null,
    edition_size: null,
    alt_text: "Mixology Planter #4",
    image_url: new URL("../assets/products/mixologyplanter4/cover-instagram-20261218.jpg", import.meta.url).href,
    is_active: true,
    printInCatalog: false,
    showInStorefront: true,
    category: "Home Decor",
    categories: ["Home Decor", "Original Art"],
    categories_zh: ["家居", "原作"],
    collections: ["Slightly Useful Object"],
    created_at: new Date().toISOString(),
    paylink: "https://www.paypal.com/ncp/payment/XFL4C5U2KPP98",
    soldOut: true,
    // Unique ceramic original, already sold (her call, 2026-12-22).
    // Label unified to SOLD OUT / 售罄 (her call, 2026-12-27).
    soldOriginal: true,
  },

  {
    id: "artbox-photography",
    imageFolder: "artbox-photography",
    highlight: true,
    title: "Chun Wang Photography Artbox",
    name: "Chun Wang Photography Artbox",
    title_zh: "王淳摄影艺术礼盒",
    description_zh: "一盒摄影印刷品。签名版号。",
    detailed_description_html_zh: `<p>精选自《另一个，同一个》、《登场》与《苏格兰高地：视域的英雄主义》三个摄影系列，以23 × 30 厘米档案级哑光艺术纸印刷，可直接装框。收于硬质礼盒之中。每张印刷品均有签名和限量版号。</p>`,
    category_zh: "艺术礼盒",
    edition_info_zh: "",
    price: 65,
    currency: "USD",
    description: "Photography prints in a box. Signed Edition.",
    detailed_description_html: `<p>A curated selection of 23 × 30 cm archival matte fine art paper prints from the <em>El Otro, El Mismo</em>, <em>Theater</em>, and <em>Scottish Highlands</em> photography series. Each image is a proposition: that the camera is a philosophical instrument, and looking long enough changes what you see. Presented in a rigid artbox and ready to frame. Each art box is signed and editioned.</p>`,
    dimensions: `Box: 34 × 25 × 5 cm Prints: 31 × 23 cm`,
    dimensions_zh: `礼盒：34 × 25 × 5 厘米 印刷品：31 × 23 厘米`,
    edition_info: null,
    edition_size: null,
    alt_text: "Photography Artbox, curated 23 × 30 cm print collection",
    image_url: new URL("../assets/products/artbox-photography/main.webp", import.meta.url).href,
    is_active: true,
    printInCatalog: false,
    showInStorefront: true,
    category: "Art Boxes",
    created_at: new Date().toISOString(),
    paylink: "https://www.paypal.com/ncp/payment/VZHL787738Y7W"
  },

  {
    id: "mixology-planter-5",
    imageFolder: "mixologyplanter5",
    title: "Leaky Boundaries Candle Holder #2",
    name: "Leaky Boundaries Candle Holder #2",
    title_zh: "《渗漏的边界》烛台 2号",
    description_zh: "实用器型渗入超现实景观，泥土、釉料与不速之客。",
    detailed_description_html_zh: `<p>我的陶瓷作品从实用器型起步，烛台、杯子、碗，而后渗入超现实的景观。</p><p>以泥板手工搭建，施以釉料，每件作品都邀请了非陶瓷的客人：干燥植物、皮毛、玻璃与微型塑料小人。一个小职员在粉色蜡烛下靠着电脑睡着了；一头猪站在盛满花朵的玻璃杯上；一个婴儿在摇摇晃晃的巢碗里等待吐司。这些是功能性容器，也属于梦境逻辑与荒诞，在实用、雕塑与故事之间制造出渗漏的边界。</p>`,
    category_zh: "家居",
    collections_zh: ["微用之物"],
    edition_info_zh: "",
    price: 30,
    currency: "USD",
    description: "Functional form leaking into surreal landscape, clay, glaze, and uninvited guests.",
    detailed_description_html: `<p>My ceramics begin as functional forms, a candle holder, a cup, a bowl, then leak into surreal landscapes.</p><p>Hand-built in clay with glazes, each piece invites non-ceramic guests: dried plants, fur, glass, and miniature plastic figures. A tiny worker sleeps beside his computer under a pink candle. A pig balances on a flower-filled glass. A baby waits for toast in a wobbly nest-bowl. These are functional containers, but also of dream logic and absurdity, creating leaky boundaries between utility, sculpture, and story.</p>`,
    dimensions: "",
    dimensions_zh: "",
    edition_info: null,
    edition_size: null,
    alt_text: "Leaky Boundaries Candle Holder #2",
    image_url: new URL("../assets/products/mixologyplanter5/main.jpg", import.meta.url).href,
    is_active: true,
    printInCatalog: false,
    showInStorefront: false,
    category: "Home Decor",
    collections: ["Slightly Useful Object"],
    created_at: new Date().toISOString(),
    paylink: "https://www.paypal.com/ncp/payment/SKAWTMWVQZHY4"
  },

  {
    id: "remains-fine-art-print-packet",
    imageFolder: "remains-print-packet",
    title: "Remains Fine Art Print Packet",
    name: "Remains Fine Art Print Packet",
    title_zh: "《遗迹》艺术微喷印刷套装",
    description_zh: "《遗迹》明信片套装。古代陶俑过现代生活，一套明信片，可以寄，也可以留着。6 张一套，每张 10 × 15 厘米，艺术微喷印制。",
    detailed_description_html_zh: `<p>《遗迹》系列曾<a href="https://www.licc.uk/winners/winner.php?id=2-36390-25&OS=true" target="_blank" rel="noreferrer">入选</a>2024年伦敦国际创意大赛(LICC)艺术创作组别。《遗迹》的视觉语法借自博物馆收藏的、来自不同文明与不同历史时期的陶俑，并把它们不加解释地放进当代日常生活的剧场。通过这些作品，我试图在现代艺术与过去文明多样的美学之间，点燃延续的火花。</p><p>本套装收录 6 张精选画面，做成明信片，以艺术微喷工艺印制于哑光艺术纸，每张 10 × 15 厘米。可以寄，也可以留着。</p>`,
    // Not exhibition info: the Anahuacalli clay-figure text keeps
    // the 源起 / Provenance heading (her call, 2026-12-17).
    context_heading_zh: "源起",
    context_heading: "Provenance",
    context_html_zh: `<p><img src="/products/remains-packet-figurines.jpg" alt="陶俑，Anahuacalli 博物馆展品" style="max-width:100%;height:auto" /></p><p style="font-size:12px;padding-bottom:16px">陶俑，Anahuacalli 博物馆展品。</p><p>在 Anahuacalli 博物馆的深邃氛围中，我凝视这些远古的手作，按照迭戈·里维拉的构想，在现代艺术与前哥伦布时期美学之间寻找延续的火花。这些美洲古文明的作品形象格外憨朴奇崛，尽管是以洗练的风格化手法雕成，却简洁有力。</p><p>Rivera 的博物馆是文化遗产保护的典范机构。收藏者满怀热忱，把那些象征性的碎片发掘出来，用当代人能理解的方式宣告它们的存在。历史越走越快，过去本身成了最超现实的题材，让我们在正在消失的事物里发现新的美。</p>`,
    category_zh: "文具",
    categories_zh: ["文具", "艺术微喷"],
    edition_info_zh: "",
    price: 18,
    currency: "USD",
    description: "Remains postcard set. Ancient clay figures living modern life, a set of postcards to send or to keep. Set of 6 giclée postcards, 10 × 15 cm each, printed on matte art paper.",
    detailed_description_html: `<p><i>Remains</i> was <a href="https://www.licc.uk/winners/winner.php?id=2-36390-25&OS=true" target="_blank" rel="noreferrer">Officially Selected</a> for the 2024 London International Creative Competition (LICC) in the Create/Art category. Remains borrows its visual grammar from museum-collected figurines from different civilizations and historical periods, and drops them without explanation into the theater of contemporary daily life. Through these artworks, I seek to ignite a spark of continuity between modern art and the diverse aesthetics of past civilizations.</p><p>This packet gathers six images from the series as postcards, giclée printed on matte art paper, 10 × 15 cm each. Send them, or keep them.</p>`,
    context_html: `<p><img src="/products/remains-packet-figurines.jpg" alt="Pottery figurines, exhibits from the Anahuacalli Museum" style="max-width:100%;height:auto" /></p><p style="font-size:12px;padding-bottom:16px">Pottery figurines, exhibits from the Anahuacalli Museum.</p><p>In the profound atmosphere of the Anahuacalli Museum, I gaze at these ancient handmade works, following Diego Rivera's vision as I look for a spark of continuity between modern art and pre-Columbian aesthetics. The figures in these works of the ancient civilizations of the Americas are strikingly artless and strange. Though carved in a refined, stylized manner, they are simple and powerful.</p><p>Rivera's museum is a model institution for the preservation of cultural heritage. With great enthusiasm, collectors unearth those symbolic fragments and proclaim their existence in terms that contemporary people can understand. As history continues to accelerate, the past itself becomes the most surreal subject, allowing us to discover new beauty in things that are vanishing.</p>`,
    dimensions: `Set of 6 postcards, 10 × 15 cm each`,
    dimensions_zh: "6 张明信片，每张 10 × 15 厘米",
    edition_info: null,
    edition_size: null,
    alt_text: "Remains Fine Art Print Packet",
    image_url: new URL("../assets/products/remains-print-packet/main.webp", import.meta.url).href,
    is_active: true,
    printInCatalog: false,
    showInStorefront: true,
    highlight: true,
    category: "Stationery",
    categories: ["Stationery", "Fine Art Prints"],
    collections: ["Remains"],
    collections_zh: ["遗迹"],
    created_at: new Date().toISOString(),
    paylink: "https://www.paypal.com/ncp/payment/36A3JK2CXPH74"
  },

  {
    id: "spirit-21-fine-art-print-packet",
    imageFolder: "spirit21-print-packet",
    title: "In the Spirit of the 21st Century Fine Art Print Packet",
    name: "In the Spirit of the 21st Century Fine Art Print Packet",
    title_zh: "《21世纪精神》艺术微喷印刷套装",
    description_zh: "一套《21世纪精神》系列艺术微喷印刷品，将时代议题转译为可被看见的图景。",
    detailed_description_html_zh: `<p>《21世纪精神》曾入围2021年<a href="https://licc.uk/" target="_blank" rel="noreferrer">伦敦国际创意大赛（LICC）</a>决赛，艺术创作类。《21世纪精神》将 21 世纪初的标志性危机转化为人物与场景，在急速变化的时代里，试图打捞一幅看得见、感受得到的 当代人精神肖像。</p><p>本套装收录 4 张精选画面，以艺术微喷工艺印制于哑光艺术纸，尺寸小巧，方便收藏、装框或随手分享。</p>`,
    category_zh: "艺术微喷",
    edition_info_zh: "",
    price: 16,
    currency: "USD",
    description: "A packet of fine art prints from In the Spirit of the 21st Century, the era's noise, translated into image.",
    detailed_description_html: `<p><i>In the Spirit of the 21st Century</i> was a Finalist at the 2021 <a href="https://licc.uk/" target="_blank" rel="noreferrer">London International Creative Competition (LICC)</a>, Create/Art category. In the Spirit of the 21st Century translates the defining crises of the early 21st century into figures and scenes, attempting to salvage, in an era of rapid flux, a portrait of the 21st century spirit that can be seen and felt.</p><p>This packet gathers four images from the series, printed as fine art prints on matte archival paper. Small enough to collect, frame, or pass along.</p>`,
    dimensions: "Set of 4 prints",
    dimensions_zh: "4 张印刷品套装",
    edition_info: null,
    edition_size: null,
    alt_text: "In the Spirit of the 21st Century Fine Art Print Packet",
    image_url: new URL("../assets/products/spirit21-print-packet/main.jpg", import.meta.url).href,
    is_active: true,
    printInCatalog: false,
    showInStorefront: true,
    category: "Fine Art Prints",
    created_at: new Date().toISOString(),
    paylink: "https://www.paypal.com/ncp/payment/59VBZ7ZPA6T7G"
  },

  {
    // Double-sided 4 x 6 print pairing two Spirit works on one card
    // (her call, 2026-12-06): Alone Together on the front, Black Mirror
    // on the back. A new listing only; both works keep their own pages.
    // The same pairing sold at Paper Day on 2026-12-05.
    id: "alone-together-black-mirror-print",
    imageFolder: "alone-together-black-mirror-print",
    doubleSided: true,
    title: "Alone Together / Black Mirror, Double-Sided Print",
    name: "Alone Together / Black Mirror, Double-Sided Print",
    title_zh: "《我们之间的距离》/《黑镜》双面印刷品",
    description_zh: "一张双面 4 × 6 印刷品，正面是《我们之间的距离》，背面是《黑镜》。",
    detailed_description_html_zh: `<p>《21世纪精神》系列的两件作品，印在同一张卡片的正反两面。正面：《我们之间的距离》。背面：《黑镜》。哑光艺术纸印制。</p>`,
    category_zh: "艺术微喷",
    collections: ["21 Spirit"],
    collections_zh: ["21世纪精神"],
    edition_info_zh: "",
    price: 6,
    currency: "USD",
    description: "A double-sided 4 x 6 print: Alone Together on the front, Black Mirror on the back.",
    detailed_description_html: `<p>Two works from <i>In the Spirit of the 21st Century</i> on the two sides of one card. Front: <i>Alone Together</i>. Back: <i>Black Mirror</i>. Printed on matte fine art paper.</p>`,
    dimensions: "10 × 15 cm",
    dimensions_zh: "10 × 15 厘米",
    edition_info: null,
    edition_size: null,
    alt_text: "Alone Together and Black Mirror, the two sides of one double-sided print",
    image_url: new URL("../assets/products/alone-together-black-mirror-print/main.jpg", import.meta.url).href,
    is_active: true,
    printInCatalog: false,
    showInStorefront: false,
    category: "Fine Art Prints",
    created_at: new Date().toISOString(),
    paylink: ""
  },

  {
    // Double-sided 4 x 6 print of the COVID work's two states (her call,
    // 2026-12-06): the statue standing on the front, broken on the back.
    // A new listing only; the work's own catalog page stays as it was.
    id: "from-covid-19-to-the-end-of-neoliberalism-double-sided-print",
    imageFolder: "from-covid-19-to-the-end-of-neoliberalism-double-sided-print",
    doubleSided: true,
    showInStorefront: false,
    title: "From COVID-19 To The End of Neoliberalism, Double-Sided Print",
    name: "From COVID-19 To The End of Neoliberalism, Double-Sided Print",
    title_zh: "《从新冠疫情到新自由主义的终结》双面印刷品",
    description_zh: "一张双面 4 × 6 印刷品，正面是圣母像完好的一版，背面是圣母像碎裂的一版。",
    detailed_description_html_zh: `<p>《从新冠疫情到新自由主义的终结》的两个状态，印在同一张卡片的正反两面。正面：圣母像完好。背面：圣母像碎裂。哑光艺术纸印制。</p>`,
    category_zh: "艺术微喷",
    collections: ["21 Spirit"],
    collections_zh: ["21世纪精神"],
    edition_info_zh: "",
    price: 6,
    currency: "USD",
    description: "A double-sided 4 x 6 print: the statue standing on the front, broken on the back.",
    detailed_description_html: `<p>The two states of <i>From COVID-19 To The End of Neoliberalism</i> on the two sides of one card. Front: the statue standing. Back: the statue broken. Printed on matte fine art paper.</p>`,
    dimensions: "10 × 15 cm",
    dimensions_zh: "10 × 15 厘米",
    edition_info: null,
    edition_size: null,
    alt_text: "From COVID-19 To The End of Neoliberalism, the two sides of one double-sided print",
    image_url: new URL("../assets/products/from-covid-19-to-the-end-of-neoliberalism-double-sided-print/main.jpg", import.meta.url).href,
    is_active: true,
    printInCatalog: false,
    category: "Fine Art Prints",
    created_at: new Date().toISOString(),
    paylink: ""
  },

  {
    // Double-sided 4 x 6 print (her call, 2026-12-06): Bubbles on Red
    // on the front, the Meanwhile, Humans image she sent the same night
    // on the back. The two are the same five faces, on red and on black.
    // A new listing only; Bubbles on Red keeps its own page.
    id: "bubbles-on-red-meanwhile-humans-print",
    imageFolder: "bubbles-on-red-meanwhile-humans-print",
    doubleSided: true,
    title: "Bubbles on Red / Meanwhile, Humans, Double-Sided Print",
    name: "Bubbles on Red / Meanwhile, Humans, Double-Sided Print",
    title_zh: "《红上的相位》与 Meanwhile, Humans 双面印刷品",
    description_zh: "一张双面 4 × 6 印刷品，正面是《红上的相位》，背面是 Meanwhile, Humans 系列的一张。",
    detailed_description_html_zh: `<p>同一组五张脸的两个版本，印在同一张卡片的正反两面。正面：《红上的相位》，红底。背面：Meanwhile, Humans 系列的一张，黑底。哑光艺术纸印制。</p>`,
    category_zh: "艺术微喷",
    collections: ["21 Spirit", "Meanwhile, Humans"],
    collections_zh: ["21世纪精神", "Meanwhile, Humans"],
    edition_info_zh: "",
    price: 6,
    currency: "USD",
    description: "A double-sided 4 x 6 print: Bubbles on Red on the front, a Meanwhile, Humans image on the back.",
    detailed_description_html: `<p>The same five faces in two versions, on the two sides of one card. Front: <i>Bubbles on Red</i>, on red. Back: an image from the <i>Meanwhile, Humans</i> series, on black. Printed on matte fine art paper.</p>`,
    dimensions: "10 × 15 cm",
    dimensions_zh: "10 × 15 厘米",
    edition_info: null,
    edition_size: null,
    alt_text: "Bubbles on Red and a Meanwhile, Humans image, the two sides of one double-sided print",
    image_url: new URL("../assets/products/bubbles-on-red-meanwhile-humans-print/main.jpg", import.meta.url).href,
    is_active: true,
    printInCatalog: false,
    showInStorefront: false,
    category: "Fine Art Prints",
    created_at: new Date().toISOString(),
    paylink: ""
  },

  {
    // 4 x 6 postcard of Decay (Self Portrait), 2017 (her call,
    // 2026-12-08; first listed as a single-sided print the same day,
    // then recast as a postcard): one of her seven SFMOMA Submission
    // Fridays featured works; she posted it as her first Instagram
    // post on the chunwang.art account (2019-08-18). The cover is the
    // SFMOMA Tumblr header image as supplied. The 300 dpi print
    // master (self-portrait-print-300dpi-20261208.jpg, from the same
    // source) lives in the same folder and is hidden from the store
    // gallery below, as are the superseded cover and master.
    id: "self-portrait-card",
    imageFolder: "self-portrait-card",
    title: "Decay (Self Portrait) Postcard",
    name: "Decay (Self Portrait) Postcard",
    title_zh: "自画像明信片",
    description_zh: "《自画像》（2017）的 4 × 6 艺术微喷明信片，哑光艺术纸印制。纸本水彩。",
    detailed_description_html_zh: `<p>《自画像》，2017 年。纸本水彩。艺术微喷明信片，哑光艺术纸印制。由 <a style="font-style:normal" href="https://sfmoma.tumblr.com/post/182478280305/decay-self-portrait-watercolor-on-paper-2017" target="_blank">旧金山现代艺术博物馆 (SFMOMA)</a> 专题推荐。</p>`,
    category_zh: "文具",
    categories_zh: ["文具", "艺术微喷"],
    edition_info_zh: "",
    price: 4,
    currency: "USD",
    description: "A 4 x 6 giclée postcard of Decay (Self Portrait) (2017), printed on matte art paper. Watercolor on paper.",
    detailed_description_html: `<p><i style="font-style:normal">Decay (Self Portrait)</i>, 2017. Watercolor on paper. Giclée postcard, printed on matte art paper. Featured by <a style="font-style:normal" href="https://sfmoma.tumblr.com/post/182478280305/decay-self-portrait-watercolor-on-paper-2017" target="_blank">San Francisco Museum of Modern Art (SFMOMA)</a>.</p>`,
    dimensions: "10 × 15 cm",
    dimensions_zh: "10 × 15 厘米",
    edition_info: null,
    edition_size: null,
    alt_text: "Decay (Self Portrait), 2017, watercolor on paper, as a 4 x 6 in postcard",
    image_url: new URL("../assets/products/self-portrait-card/decay-sfmoma-header-20261208.jpg", import.meta.url).href,
    highlight: true,
    is_active: true,
    printInCatalog: false,
    showInStorefront: true,
    category: "Stationery",
    categories: ["Stationery", "Fine Art Prints"],
    created_at: new Date().toISOString(),
    paylink: ""
  },

  {
    // Her call (2026-12-19): make the Meaningless Work card a postcard
    // listing. Watercolor by Chun Wang, words by Walter De Maria
    // (March 1960), as printed on the card itself. Cover is the
    // invisible-watermark SHOP version (ID 4UEWWDK4, 1600 x 1067).
    // Chinese title and description are Beignet drafts awaiting her
    // review. No PayPal paylink yet, same as the Decay postcard.
    id: "boxes-for-meaningless-work-postcard",
    imageFolder: "boxes-for-meaningless-work-postcard",
    title: "Boxes for Meaningless Work Postcard",
    name: "Boxes for Meaningless Work Postcard",
    title_zh: "无意义工作之盒明信片",
    searchKeywords: "Boxes for Meaningless Work Walter De Maria Fluxus postcard card",
    searchKeywordsZh: "无意义工作之盒 明信片 沃尔特 德玛利亚",
    description_zh: "《无意义工作之盒》的 4 × 6 艺术微喷明信片，哑光艺术纸印制。水彩：Chun Wang。文字：Walter De Maria，1960 年 3 月。",
    detailed_description_html_zh: `<p>水彩：Chun Wang。文字：Walter De Maria，《无意义工作之盒》，1960 年 3 月。艺术微喷明信片，哑光艺术纸印制。</p>`,
    category_zh: "文具",
    categories_zh: ["文具", "艺术微喷"],
    // Her call (2026-12-20): this piece belongs to the Still Things
    // catalog. The collection carries it into the grid filter, the
    // detail chip and the mind map branch; SERIES_EXTRA_PRODUCTS in
    // lib/seriesCounts puts the card on the catalog page itself.
    collections: ["Still Things"],
    collections_zh: ["静物"],
    edition_info_zh: "",
    price: 4,
    currency: "USD",
    description: "A 4 x 6 giclée postcard of Boxes for Meaningless Work, printed on matte art paper. Watercolor by Chun Wang, words by Walter De Maria, March 1960.",
    detailed_description_html: `<p>Watercolor by Chun Wang. Words by Walter De Maria, <i style="font-style:normal">Boxes for Meaningless Work</i>, March 1960. Giclée postcard, printed on matte art paper.</p>`,
    dimensions: "10 × 15 cm",
    dimensions_zh: "10 × 15 厘米",
    edition_info: null,
    edition_size: null,
    alt_text: "Boxes for Meaningless Work, watercolor by Chun Wang with words by Walter De Maria, as a 4 x 6 in postcard",
    image_url: new URL("../assets/products/boxes-for-meaningless-work-postcard/cover-wm-20261219.jpg", import.meta.url).href,
    is_active: true,
    printInCatalog: false,
    hidden: false,
    showInStorefront: true,
    category: "Stationery",
    categories: ["Stationery", "Fine Art Prints"],
    created_at: new Date().toISOString(),
    paylink: ""
  },

  {
    id: "notes-from-the-road-postcard-packet",
    imageFolder: "notes-postcard-packet",
    title: "Notes from the Road Postcard Set (Set of 18 with storage box)",
    name: "Notes from the Road Postcard Set (Set of 18 with storage box)",
    title_zh: "行旅拾记明信片套装（18张，含收纳盒）",
    searchKeywords: "Notes from the Road Postcard Packet packet",
    searchKeywordsZh: "《行旅拾记》明信片套装（18 张一套） 明信片盒",
    description_zh: "一套十八张《行旅拾记》艺术微喷明信片，装在亚麻翻盖收纳盒里，全部画于旅途中，哑光艺术纸印制，寄给别人，或者留给自己。",
    detailed_description_html_zh: `<p><i>行旅拾记</i>是一组在途中完成的水彩速记，每一幅都是旅途中间某处撕下的一页。</p><p>本套装收录十八张精选画面，取材于墨西哥、泰国、哥伦比亚、日本、挪威、哥斯达黎加、中国与美国之旅，以艺术微喷印制成明信片，哑光艺术纸，背面留白可书写与邮寄，附亚麻翻盖收纳盒。适合寄给远方的人，或者留在自己的桌上。</p>`,
    category_zh: "文具",
    categories_zh: ["文具", "艺术微喷", "艺术礼盒"],
    edition_info_zh: "",
    price: 45,
    currency: "USD",
    description: "A set of eighteen giclée postcards in a linen flip-top storage box, printed on matte art paper: small watercolor observations from the road, ready to mail or keep.",
    detailed_description_html: `<p><i>Notes from the Road</i> is a set of watercolor observations made in transit - each piece being a page torn from somewhere in between.</p><p>This set gathers eighteen images from the series, made on roads across Mexico, Thailand, Colombia, Japan, Norway, Costa Rica, China and USA, giclée printed as postcards on matte art paper, with a blank, writable back, in a linen flip-top storage box. Send them, or keep them for yourself.</p>`,
    dimensions: `Set of 18 postcards, 10 × 15 cm each`,
    dimensions_zh: "18 张一套，每张 10 × 15 厘米",
    edition_info: null,
    edition_size: null,
    alt_text: "Notes from the Road Postcard Set with Linen Flip-Top Storage Box",
    image_url: new URL("../assets/products/notes-postcard-packet/cover-box-20261204-wm-20261219.jpg", import.meta.url).href,
    is_active: true,
    printInCatalog: false,
    showInStorefront: true,
    highlight: true,
    category: "Stationery",
    categories: ["Stationery", "Fine Art Prints", "Art Boxes"],
    created_at: new Date().toISOString(),
    paylink: "https://www.paypal.com/ncp/payment/L84WH6DJPHR3N"
  },

  {
    id: "spiked-cupcake-choker",
    imageFolder: "spikedcupcakechoker",
    title: "Spiked Cake Choker",
    name: "Spiked Cake Choker",
    title_zh: "尖钉蛋糕挂坠项圈",
    description_zh: "一块手工捏塑的奶油小蛋糕，外围一圈银色铆钉。甜，但不好惹。",
    detailed_description_html_zh: `<p>一枚手工捏塑的粘土蛋糕挂坠，覆满白色奶油，缀着细小的红色浆果，垂坠在一圈银色尖钉项圈上。</p><p>不锈钢链条，可调节延长链，聚合物粘土挂坠。颈围尺寸可调节。</p>`,
    category_zh: "配件",
    collections_zh: ["微用之物"],
    edition_info_zh: "",
    price: 40,
    currency: "USD",
    description: "A hand-sculpted frosted little cake, ringed in silver studs. Sweet, but not to be messed with.",
    detailed_description_html: `<p>A hand-sculpted clay cake charm, dolloped in white frosting and studded with tiny red berries, hangs from a collar of silver spikes.</p><p>Stainless steel chain with adjustable extender, polymer clay pendant. Adjustable to fit most necks.</p>`,
    dimensions: "",
    dimensions_zh: "",
    edition_info: null,
    edition_size: null,
    alt_text: "Spiked Cake Choker, handmade clay pendant jewelry",
    image_url: new URL("../assets/products/spikedcupcakechoker/cover-in-hand-20261203-wm-20261219.jpg", import.meta.url).href,
    is_active: true,
    printInCatalog: false,
    showInStorefront: true,
    category: "Accessories",
    categories: ["Accessories", "Original Art"],
    categories_zh: ["配件", "原作"],
    collections: ["Slightly Useful Object"],
    created_at: new Date().toISOString(),
    paylink: "https://www.paypal.com/ncp/payment/5P3KQYVLS4BWA"
  },

  {
    id: "spiked-strawberry-shortcake-choker",
    imageFolder: "strawberryshortcake",
    title: "Spiked Strawberry Shortcake Choker",
    name: "Spiked Strawberry Shortcake Choker",
    title_zh: "尖钉草莓奶油蛋糕挂坠项圈",
    description_zh: "手工捏塑的小蛋糕，满载草莓与奶油，被一圈银色尖钉牢牢护住。",
    detailed_description_html_zh: `<p>一枚手工捏塑的粘土草莓奶油蛋糕挂坠，覆满白色奶油，缀着饱满的草莓切片，垂坠在一圈银色尖钉项圈上。</p><p>不锈钢链条，可调节延长链，聚合物粘土挂坠。颈围尺寸可调节。</p>`,
    category_zh: "配件",
    collections_zh: ["微用之物"],
    edition_info_zh: "",
    price: 45,
    currency: "USD",
    description: "A hand-sculpted shortcake, piled high with strawberries and cream and guarded by a ring of silver spikes.",
    detailed_description_html: `<p>A hand-sculpted clay strawberry shortcake charm, dolloped in white frosting and topped with plump strawberry slices, hangs from a collar of silver spikes.</p><p>Stainless steel chain with adjustable extender, polymer clay pendant. Adjustable to fit most necks.</p>`,
    dimensions: "",
    dimensions_zh: "",
    edition_info: null,
    edition_size: null,
    alt_text: "Spiked Strawberry Shortcake Choker, handmade clay pendant jewelry",
    image_url: new URL("../assets/products/strawberryshortcake/cover-collage-wm-20261219.jpg", import.meta.url).href,
    is_active: true,
    printInCatalog: false,
    showInStorefront: true,
    // Not for sale at her word (2026-12-19); the $45 price record stays.
    notForSale: true,
    category: "Accessories",
    categories: ["Accessories", "Original Art"],
    categories_zh: ["配件", "原作"],
    collections: ["Slightly Useful Object"],
    created_at: new Date().toISOString(),
    paylink: "https://www.paypal.com/ncp/payment/28A4RZTAX6HMN"
  },

  {
    id: "nyc-hotdog-clip",
    imageFolder: "nychotdog",
    title: "NYC Hotdog Clip",
    name: "NYC Hotdog Clip",
    title_zh: "纽约热狗小夹子",
    description_zh: "一根迷你纽约脏水热狗，别在金属夹子上，街头小吃，但可以戴着走。",
    detailed_description_html_zh: `<p>手工捏塑的聚合物粘土热狗，涂满芥末酱与酸黄瓜碎，比纽约街头餐车做得还讲究，安装在结实的金属夹子上。</p><p>可以夹在背包带、外套翻领、帽檐上，随时随地带一点脏水热狗的能量。</p><p>聚合物粘土，金属鳄鱼夹。轻巧防水。</p>`,
    category_zh: "配件",
    collections_zh: ["微用之物"],
    edition_info_zh: "",
    price: 8,
    currency: "USD",
    description: "A miniature NYC dirty-water dog, snapped onto a metal clip, street meat, but make it wearable.",
    detailed_description_html: `<p>A hand-sculpted polymer clay hot dog, dressed in mustard and relish exactly the way a cart on the corner would never quite get it right, mounted on a sturdy metal clip.</p><p>Clip it to a bag strap, a jacket lapel, a hat brim, wherever it needs a little dirty-water-dog energy.</p><p>Polymer clay, metal alligator clip. Lightweight and waterproof.</p>`,
    dimensions: "",
    dimensions_zh: "",
    edition_info: null,
    edition_size: null,
    alt_text: "NYC Hotdog Clip, handmade clay accessory",
    image_url: "",
    is_active: true,
    printInCatalog: false,
    showInStorefront: true,
    category: "Accessories",
    collections: ["Slightly Useful Object"],
    created_at: new Date().toISOString(),
    paylink: ""
  },

  {
    // Hidden draft listing (2026-12-19): not public, not for sale yet.
    // Copy is a Beignet draft awaiting her review, Chinese included.
    // Gallery leads with her real photos: three frames from her own
    // Instagram Reels plus her hand-held photo. The piece is a white
    // pointing-hand cursor on a metal clip. Two AI generated studio
    // images follow, labelled as AI; the AI side view structure is
    // inferred and has not been checked against the physical piece.
    // All images are invisible-watermark SHOP versions. Real photos:
    // cover JP9YYGZ2 720 x 810, hand H7017CQJ 1280 x 1600, pink table
    // 4RG6S99T 720 x 760, tray 5UX4DRTR 720 x 900. AI images:
    // SHFIUSQA and DWSXUGXI, both 1600 x 1600.
    // Dimensions, materials and stock are not
    // confirmed yet, so those fields stay empty. No PayPal paylink,
    // her call 2026-12-19.
    id: "cursor-hair-clip",
    imageFolder: "cursorhairclip",
    title: "Cursor Hair Clip",
    name: "Cursor Hair Clip",
    title_zh: "光标发夹",
    searchKeywords: "Cursor Hair Clip cursor hair clip pointing hand",
    searchKeywordsZh: "光标发夹 光标 发夹 小手光标",
    description_zh: "一只白色小手光标，装在金属发夹上。六张都是实拍图。",
    detailed_description_html_zh: `<p>一只白色小手光标，装在金属发夹上。点不开什么，就是戴着。</p><p>六张都是实拍图。</p>`,
    category_zh: "配件",
    collections_zh: ["微用之物"],
    edition_info_zh: "",
    price: 12,
    currency: "USD",
    description: "A white pointing-hand cursor on a metal hair clip. All six photos are real.",
    detailed_description_html: `<p>A white pointing-hand cursor on a metal hair clip. It clicks on nothing. You wear it anyway.</p><p>All six photos are real.</p>`,
    dimensions: "",
    dimensions_zh: "",
    edition_info: null,
    edition_size: null,
    alt_text: "Cursor Hair Clip, white pointing-hand cursor on a metal hair clip, real photo",
    image_url: new URL("../assets/products/cursorhairclip/real-cover-wm-20261219.jpg", import.meta.url).href,
    is_active: true,
    printInCatalog: false,
    hidden: false,
    showInStorefront: true,
    category: "Accessories",
    collections: ["Slightly Useful Object"],
    created_at: new Date().toISOString(),
    paylink: ""
  },

  {
    // Added 2026-12-22 at her word, price $20 set by her. Renamed
    // 2026-12-27 at her word: it is a gift box, not a hair clip set.
    // Chinese name and copy are a Beignet draft (拟译) awaiting her
    // review. Slug kept as miniature-food-hair-clip-set so existing
    // links, motif index and sitemap stay valid. The single photo is
    // AI-cleaned from her own photo (plastic packaging and glare
    // removed, studio background), captioned as such below; the QR
    // code on the card was redrawn by the edit and may not scan.
    // Invisible watermark SHOP V2GBBYRX, 1192 x 1600. Dimensions and
    // stock are not confirmed yet, so those fields stay empty. No
    // PayPal paylink, same as cursor-hair-clip and toaster-necklace.
    id: "miniature-food-hair-clip-set",
    imageFolder: "miniaturefoodclipset",
    title: "Slightly Useful Objects Gift Box",
    name: "Slightly Useful Objects Gift Box",
    title_zh: "微用之物礼盒",
    searchKeywords: "Slightly Useful Objects Gift Box gift box hot dog bacon egg cake hair clips polymer clay",
    searchKeywordsZh: "微用之物礼盒 礼盒 热狗 培根 煎蛋 蛋糕 发夹 黏土",
    description_zh: "一盒三件手工微缩食物：纽约热狗、蓝盘子上的培根煎蛋、一小块蛋糕。早餐，装盒。零卡路里。",
    detailed_description_html_zh: `<p>一盒三件手工捏塑的聚合物粘土微缩食物，装在金属夹子上：一根纽约热狗，一只蓝盘子，盘里是培根和太阳蛋，还有一小块蛋糕。</p><p>夹在头发上，或者夹在包带和外套上。微缩食物，有点用。零卡路里。</p><p>聚合物粘土，金属夹子。手工制作，每件略有不同。不可食用。</p>`,
    category_zh: "配件",
    collections_zh: ["微用之物"],
    edition_info_zh: "",
    price: 20,
    currency: "USD",
    description: "A gift box of three hand-sculpted miniature foods: a NYC hot dog, bacon and a fried egg on a blue plate, and a small slice of cake. Breakfast, boxed. Zero calories.",
    detailed_description_html: `<p>A gift box of three hand-sculpted polymer clay miniature foods on metal hair clips: a NYC hot dog, a blue plate holding bacon and a sunny-side-up egg, and a small slice of cake.</p><p>Wear them in your hair, or clip them to a bag strap or a jacket. Miniature food, slightly useful. Zero calories.</p><p>Polymer clay, metal clip. Handmade, each piece a little different. Not edible.</p>`,
    dimensions: "",
    dimensions_zh: "",
    edition_info: null,
    edition_size: null,
    alt_text: "Slightly Useful Objects Gift Box, three handmade polymer clay miniature foods on a Slightly Useful Objects card",
    image_url: new URL("../assets/products/miniaturefoodclipset/cover-wm-20261222.jpg", import.meta.url).href,
    is_active: true,
    printInCatalog: false,
    hidden: false,
    showInStorefront: true,
    category: "Accessories",
    collections: ["Slightly Useful Object"],
    created_at: new Date().toISOString(),
    paylink: ""
  },

  {
    id: "rock-necklace",
    imageFolder: "rocknecklace",
    title: "Candy Rocks Necklace",
    name: "Candy Rocks Necklace",
    title_zh: "糖果碎石项链",
    description_zh: "糖果色的手工岩石，坠于链条上。",
    detailed_description_html_zh: `<p>一枚手工雕塑的粘土挂坠，形似淡紫色矿石，缀满彩色糖果般的小颗粒，一半矿石，一半糖果。</p><p>垂坠在可调节长度的项链上，非常轻便。</p>`,
    category_zh: "配件",
    collections_zh: ["微用之物"],
    edition_info_zh: "",
    price: 20,
    currency: "USD",
    description: "A candy-colored, hand-sculpted stone hung from a chain.",
    detailed_description_html: `<p>A pendant shaped like a lilac stone, hand-sculpted and dusted with tiny jewel-toned flecks, part geode, part candy.</p><p>Hangs from a chain necklace with adjustable length, and just as lightweight as it looks.</p>`,
    dimensions: "",
    dimensions_zh: "",
    edition_info: null,
    edition_size: null,
    alt_text: "Candy Rocks Necklace, handmade clay pendant jewelry",
    image_url: new URL("../assets/products/rocknecklace/main.jpg", import.meta.url).href,
    is_active: true,
    printInCatalog: false,
    showInStorefront: false,
    category: "Accessories",
    collections: ["Slightly Useful Object"],
    created_at: new Date().toISOString(),
    paylink: "https://www.paypal.com/ncp/payment/MA66A66KT6VE4"
  },


  {
    // Hidden draft listing built 2026-12-19 at her request for preview.
    // Chinese copy is a Beignet draft awaiting her review. White, pink
    // and brown close-ups are AI-edited product photos, captioned as
    // such below. Cover and video still are her own photos. No PayPal
    // paylink, her call 2026-12-19. Stock, chain length and pendant
    // size not stated yet, her call pending.
    // invisible-watermark SHOP: cover OEVQFWO6 1065x1600,
    // closeup-white OTDXGTTJ 900x1600, closeup-pink 5LIS3DW7 900x1600,
    // closeup-brown-square P16WSB5A 1152x1152, still-2 JEISPG1H 720x1280,
    // closeup-brown-angle X3IEE2WY 900x1600,
    // paper-day VGBAUH47 360x360 (Paper Day Reel frame, her original,
    // added 2026-12-20 at her word), cover-square 7NIDM5YT 950x950
    // (square crop of the cover photo, her call 2026-12-20, replaces
    // the uncropped cover in the gallery, old file kept).
    id: "toaster-necklace",
    imageFolder: "toasternecklace",
    title: "Toaster Necklace",
    name: "Toaster Necklace",
    title_zh: "烤面包机项链",
    searchKeywords: "Toaster Necklace toast bread clay pendant necklace",
    searchKeywordsZh: "烤面包机项链 面包机 吐司 黏土 吊坠 项链",
    description_zh: "一条小小的烤面包机项链。黏土和金属，全手工。",
    detailed_description_html_zh: `<p>一条小小的烤面包机项链，黏土和金属，全手工。</p><p>说到底，为什么要把食物做成项链呢？因为那些差点被扔掉的日常小东西，恰恰是最留得住的。</p>`,
    category_zh: "配件",
    collections_zh: ["微用之物"],
    edition_info_zh: "",
    price: 20,
    currency: "USD",
    description: "A tiny toaster. Clay and metal, made by hand in my studio.",
    detailed_description_html: `<p>A tiny toaster. Clay and metal, made by hand in my studio.</p><p>Why, after all, make food into a necklace? Because the everyday things we almost throw away are the ones that stay with us.</p>`,
    dimensions: "",
    dimensions_zh: "",
    edition_info: null,
    edition_size: null,
    alt_text: "Toaster Necklace, handmade clay pendant jewelry",
    image_url: new URL("../assets/products/toasternecklace/cover-square-wm-20261220.jpg", import.meta.url).href,
    is_active: true,
    printInCatalog: false,
    hidden: false,
    showInStorefront: true,
    category: "Accessories",
    collections: ["Slightly Useful Object"],
    created_at: new Date().toISOString(),
    paylink: ""
  },

  {
    id: "egg-bacon-breakfast-magnet",
    imageFolder: "eggbaconmagnets",
    soldOut: true,
    title: "Egg & Bacon Breakfast Magnet",
    name: "Egg & Bacon Breakfast Magnet",
    title_zh: "煎蛋培根早餐磁贴",
    description_zh: "手工捏塑：一颗太阳蛋，一片培根。帮你压住收据、外卖单，和那张永远写不完的待办清单。",
    detailed_description_html_zh: `<p>在工作室里手工塑形、手工上色，每一对都略有不同，就像真正的早餐一样。</p><p>有点用。主要提供情感支持。<br><br>细节：<br>手工塑形，手工上色<br>强力磁铁<br>约4至5厘米<br>不可食用</p>`,
    category_zh: "家居",
    collections_zh: ["微用之物"],
    edition_info_zh: "",
    price: 8,
    currency: "USD",
    description: "Hand-sculpted: one sunny-side-up egg, one strip of bacon. Here to hold down your receipts, takeout menus, and that to-do list you'll never finish.",
    detailed_description_html: `<p>A perfectly committed relationship.</p><p>One sunny-side-up egg and one strip of bacon, permanently holding hands on your fridge. Slightly useful for holding up that receipt you will never expense, a takeout menu from 2022, or a to-do list titled "be more productive."</p><p>Hand-sculpted and painted in the studio, each pair is a little different, like real breakfast. Strong magnet, soft personality.</p><p>Slightly useful. Mostly emotional support.</p><p>Details:<br>Hand-sculpted, hand-painted<br>Strong fridge-grade magnet<br>Approx. 4 cm - 5 cm, fits in a real pan, if the pan was for ants<br>Not edible. Very holdable.</p>`,
    dimensions: "",
    dimensions_zh: "",
    edition_info: null,
    edition_size: null,
    alt_text: "Egg & Bacon Breakfast Magnet",
    image_url: new URL("../assets/products/eggbaconmagnets/main.jpg", import.meta.url).href,
    is_active: true,
    printInCatalog: false,
    showInStorefront: true,
    category: "Home Decor",
    categories: ["Home Decor", "Original Art"],
    categories_zh: ["家居", "原作"],
    collections: ["Slightly Useful Object"],
    created_at: new Date().toISOString(),
    paylink: "https://www.paypal.com/ncp/payment/9S6TYCMUV7UR2"
  },

  {
    id: "cake-magnet-set",
    imageFolder: "cakemagnetset",
    title: "Sliced Cake Magnet, Set of 3",
    name: "Sliced Cake Magnet, Set of 3",
    title_zh: "蛋糕磁贴三件套",
    description_zh: "三块撒了糖果色碎屑的迷你小蛋糕，紫、粉、黄各一块。强力磁吸。",
    detailed_description_html_zh: `<p>一组三枚手工雕塑的迷你蛋糕磁贴：淡紫、粉红与柠檬黄各一块，表面点缀着彩色糖粒与巧克力碎屑，像刚从蛋糕店橱窗里切下来的一样。</p><p>背面装有磁铁，可贴在冰箱、白板或任何金属表面，用来固定照片、便签或购物清单。三件一组。</p>`,
    category_zh: "家居",
    collections_zh: ["微用之物"],
    edition_info_zh: "",
    price: 15,
    currency: "USD",
    description: "Three mini cakes dusted with candy-colored crumbs, one each in purple, pink, and yellow. Strong magnetic hold.",
    detailed_description_html: `<p>A set of three clay cake slices, lilac, pink, and lemon yellow, sculpted by hand and studded with tiny sprinkles and chocolate flecks, like they were sliced straight from the bakery case.</p><p>Magnetic backing, ready to hold up photos, notes, or a grocery list on your fridge or any metal surface. Sold as a set of three.</p>`,
    dimensions: "",
    dimensions_zh: "",
    edition_info: null,
    edition_size: null,
    alt_text: "Sliced Cake Magnet, Set of 3",
    image_url: new URL("../assets/products/cakemagnetset/main.jpg", import.meta.url).href,
    is_active: true,
    printInCatalog: false,
    showInStorefront: false,
    category: "Home Decor",
    collections: ["Slightly Useful Object"],
    created_at: new Date().toISOString(),
    paylink: "https://www.paypal.com/ncp/payment/FLW42X2DEFGR2"
  },

  {
    id: "notes-from-the-road-mini-artbox",
    imageFolder: "notes-mini-artbox",
    title: "Notes from the Road Mini Fine Art Print Art Box (Set of 12, Mandarin Chinese Version)",
    name: "Notes from the Road Mini Fine Art Print Art Box (Set of 12)",
    title_zh: "《行旅拾记》迷你版画礼盒装（中文版，12张）",
    searchKeywords: "Notes from the Road Mini Fine Art Print Art Box Mandarin Chinese Version mini artbox",
    searchKeywordsZh: "《行旅拾记》迷你版画礼盒装（中文版） 迷你礼盒",
    // Her Chinese text verbatim (2026-12-17), split across the two
    // fields the detail page renders in order, so the page shows her
    // two paragraphs once, in full.
    description_zh: "行旅拾记（中文版）是一系列旅行纪念品的水彩速记。这几年走过很多地方，这些纪念品代表其中一小部分。",
    detailed_description_html_zh: `<p>内含12张10 × 15 厘米 (4 × 6 in)艺术微喷，印制于哑光档案级纸，可随手翻看、装框，或分送他人。外盒为10 × 15 厘米 (4 × 6 in)亚麻带盖防潮硬质礼盒，附收藏证书。</p>`,
    category_zh: "艺术礼盒",
    edition_info_zh: "",
    price: 20,
    currency: "USD",
    description: "Notes from the Road (Chinese edition) is a series of watercolor sketches of travel souvenirs. I have been to many places over the past few years, and these souvenirs represent a small part of them.",
    detailed_description_html: `<p>Contains 12 giclée prints, 10 × 15 cm (4 × 6 in), printed on matte archival paper, to flip through, frame, or give away. The outer box is a 10 × 15 cm (4 × 6 in) linen lidded moisture-proof rigid gift box, with a certificate of authenticity.</p>`,
    dimensions: `Box: 10 × 15 cm linen, lidded 12 fine art prints, 10 × 15 cm`,
    dimensions_zh: `礼盒：10 × 15 厘米亚麻带盖防潮硬盒 12张10 × 15 厘米艺术微喷`,
    edition_info: null,
    edition_size: null,
    alt_text: "Notes from the Road Mini Fine Art Print Art Box (Set of 12)",
    image_url: new URL("../assets/products/notes-mini-artbox/1-wm-20261219.jpg", import.meta.url).href,
    is_active: true,
    printInCatalog: false,
    // Hidden at her word, 2026-12-18, the same way as the other
    // hidden products: the selling setup (price, copy, images) stays
    // in place underneath; the hidden flag governs.
    hidden: true,
    showInStorefront: false,
    category: "Art Boxes",
    created_at: new Date().toISOString(),
    paylink: ""
  },

  {
    id: "residuals-framed-fine-art-print",
    imageFolder: "residuals-framed-print",
    title: "Residuals Framed Fine Art Print",
    name: "Residuals Framed Fine Art Print",
    title_zh: "《残留》装裱艺术微喷版画",
    description_zh: "《残留》系列艺术微喷，已装裱签名，拆开即可上墙。",
    detailed_description_html_zh: `<p>《残留》看的是日常刚被用过、尚未消失的那一刻，杯底、碎屑、被搁下的物件。留下的东西，往往比事情本身更诚实。</p><p>艺术微喷印制于档案级哑光纸，13 × 18 厘米卡纸装裱，含框尺寸20 × 25 厘米。含艺术家签名，附收藏证书。到手即可悬挂。</p>`,
    category_zh: "艺术微喷",
    categories_zh: ["艺术微喷", FRAMED_ART_CATEGORY_ZH],
    edition_info_zh: "",
    price: 35,
    currency: "USD",
    description: "A framed print from Residuals, signed, matted, and ready for the wall.",
    detailed_description_html: `<p><i>Residuals</i> looks at the everyday just after it has been used and just before it disappears, the bottom of a cup, a few crumbs, an object set down mid-thought. What's left behind tends to be more honest than the event itself.</p><p>Printed as a fine art print on archival matte paper, matted to 13 × 18 cm and framed at 20 × 25 cm. Signed by the artist and accompanied by a certificate of authenticity. Arrives ready to hang.</p>`,
    dimensions: `Framed: 20 × 25 cm matted to 13 × 18 cm`,
    dimensions_zh: `含框尺寸：20 × 25 厘米 卡纸装裱至13 × 18 厘米`,
    edition_info: null,
    edition_size: null,
    alt_text: "Residuals framed fine art print, 20 × 25 cm",
    image_url: "/watercolors/24/main.jpg",
    is_active: true,
    printInCatalog: false,
    showInStorefront: false,
    category: "Fine Art Prints",
    categories: ["Fine Art Prints", FRAMED_ART_CATEGORY],
    created_at: new Date().toISOString(),
    paylink: ""
  },
];

// A folder's main.* file always wins as the cover image, overriding whatever
// image_url is set above, keeps product data correct even if a main.* file
// is added, renamed, or swapped later without editing this file.
export const products = rawProducts.map((product) => {
  const folder = (product as { imageFolder?: string }).imageFolder
  const coverUrl = findCoverImageUrl(product.id, folder)
  if (coverUrl) return { ...product, image_url: coverUrl }
  const mainUrl = findMainImageUrl(folder)
  if (mainUrl) return { ...product, image_url: mainUrl }
  // Cover points at an unwatermarked original whose watermarked copy sits
  // in the same folder: serve the watermarked copy as the cover so the
  // original is not pulled back into the gallery as a duplicate.
  if (folder && product.image_url) {
    const coverFilename = decodeURIComponent(product.image_url.split('/').pop() || '')
    const wmUrl = watermarkedCounterpart(folder, coverFilename)
    if (wmUrl) return { ...product, image_url: wmUrl }
    // Renamed watermarked covers: cover-wm-20261219.jpg was made from one
    // of these originals, serve it instead of pulling the original back.
    const renamedCoverSources = ["main.JPG", "main.jpg", "cover-instagram-20261218.jpg", "decay-sfmoma-header-20261208.jpg", "cover-full-2026-12-03.webp", "main-neck.webp"]
    if (renamedCoverSources.some((name) => coverFilename === name || fileStem(coverFilename).startsWith(`${fileStem(name)}-`))) {
      const prefix = `../assets/products/${folder}/`
      const coverWm = Object.entries(_allProductImages).find(
        ([path]) => path.startsWith(prefix) && fileStem(path.slice(prefix.length)) === `cover${WATERMARK_SUFFIX}`
      )
      if (coverWm) return { ...product, image_url: coverWm[1] }
    }
  }
  return product
})

// Photos that stay in the repo but are hidden from the store: the files
// remain in their imageFolder untouched, they are only left out of the
// store's image list below (product page gallery, grid hover image, and
// every other surface fed by productImages). Keyed by product id, holding
// the hidden files' names inside that product's imageFolder.
const HIDDEN_PRODUCT_IMAGES: Record<string, string[]> = {
  // The 300 dpi print master stays in the folder for the print shop and
  // out of the store gallery; the card shows its WebP instead.
  // The lit front/back photographs: she looked and preferred the un-lit
  // clean crops (2026-12-06), so the lit pair stays off the page, files kept.
  // Cover replaced 2026-12-20 by her watermarked front-and-back photo
  // (cover-wm-20261220.jpg); the unwatermarked same-content cover
  // leaves the gallery, file kept.
  "studio-magnetic-bookmark": ["cover-20261214.jpg", "cover-20261214-wm-20261219.jpg", "front-lit-20261206.jpg", "back-lit-20261206.jpg", "4.jpg", "5.jpg", "1.png", "2.png", "3.png", "doublesided-20261206.jpg"],
  "every-flush-bath-mat": ["Fresh Bath Mat 2.png"],
  // The webp cover failed to render on her phone (2026-12-08); the same
  // pixels now serve as cover-20261208.jpg, the webp stays hidden.
  // cover-prev-20261204.jpg (the wide shot of the packet in its linen
  // box) removed from the gallery at her word, 2026-12-07; the tighter
  // cover-box crop stays as the cover. File kept, display only.
  // Old 16-card collage replaced 2026-12-20 by the aligned 18-card
  // collage at her word; old files kept, out of the gallery.
  "notes-from-the-road-postcard-packet": ["notes-postcard-packet-poster-20261203.webp", "cover-prev-20261204.jpg", "postcards-4x4.webp", "collage-fronts-20261208.webp", "collage-fronts-20261208-wm-20261219.jpg"],
  "spiked-strawberry-shortcake-choker": ["00.webp", "001.webp", "01.webp", "1.jpg", "4.webp", "9.jpg", "cover-2026-12-03.webp", "main-neck.webp", "2.jpg"],
  // The on-neck close-up of the cake choker: hidden from the store on her
  // call (2026-12-03), the file stays in the folder.
  // The magenta linen-box photograph (3.JPG): removed from the gallery
  // at her word, 2026-12-09; the file stays in the folder. The fanned
  // cards (cover-prev-20261209.webp) and the card in the open box
  // (2.JPG) removed at her word, 2026-12-17; files stay in the folder.
  "notes-from-the-road-mini-artbox": ["3.JPG", "cover-prev-20261209.webp", "2.JPG"],
  // Duplicate gallery images hidden 2026-12-14: IMG_3486.jpg is the same
  // photo as the cover-cali-20261207.webp cover, and After Hours
  // Altar_1.jpg is the same photo as cover-prev-20261207.webp. Files kept.
  // Duplicate hidden 2026-12-17: 3.webp is the same photo as the
  // cover-20261217b.webp cover she picked. File kept.
  "hand-painted-watercolor-bookmark-set": ["3.webp"],
  // Duplicate-looking gallery images hidden 2026-12-19, files kept:
  // cover-wm-20261219.jpg is the watermarked copy of each original below
  // (renamed, so the generic watermark rule cannot pair them), tote 4.jpg
  // is the same photo as the cover-20261208.jpg cover, and the sticker
  // packet main-png-wm is a second watermarked copy of main.PNG.
  "nyc-hotdog-clip": ["main.JPG"],
  // Egg & Bacon 2026-12-21: plate and fork photo out, fridge close crop
  // replaced by the wider grid fridge photo, certificate card last.
  "egg-bacon-breakfast-magnet": ["01.jpg", "03.jpg", "3.webp", "main.jpg", "1.webp", "1-wm-20261219.jpg", "fridge-20261205.jpg", "fridge-20261205-wm-20261219.jpg"],
  "mixology-planter-4": ["IMG_3486.jpg", "After Hours Altar_1.jpg", "cover-instagram-20261218.jpg"],
  "self-portrait-card": ["self-portrait-print-300dpi.jpg", "self-portrait-2019.webp", "self-portrait-print-300dpi-20261208.jpg", "decay-sfmoma-header-20261208.jpg"],
  "spiked-cupcake-choker": ["0.webp", "6.jpg", "cover-prev.png", "main copy.webp", "cover-in-hand-20261203.webp", "cover-full-2026-12-03.webp", "cover-wm-20261219.jpg", "8.jpg", "8-wm-20261219.jpg", "wearing-wm-20261220.jpg"],
  "tote": ["cover-2026-12-04.webp", "4.jpg"],
  "remains-sticker-packet": ["main-png-wm-20261219.jpg"],
  // Removed from the gallery at her word 2026-12-19: white and pink
  // whole-chain close-ups, the video still and the brown angle shot.
  // The uncropped cover left the gallery 2026-12-20 when its square
  // crop became the cover, same photo, no duplicates. Files kept.
  "toaster-necklace": ["closeup-white-wm-20261219.jpg", "closeup-pink-wm-20261219.jpg", "still-2-wm-20261219.jpg", "closeup-brown-angle-wm-20261219.jpg", "cover-wm-20261219.jpg"],
  // Duplicate white front and side views hidden 2026-12-20 at her word:
  // cover-white and side-white watermarked copies stay in the gallery,
  // the older AI cover and side copies leave it. Files kept.
  "cursor-hair-clip": ["cover-wm-20261219.jpg", "side-wm-20261219.jpg"],
}

// Explicit gallery order for products whose thumbnail row should not follow
// the default cover-first / alphabetical sort below. Keyed by product id,
// holding filenames inside the product's imageFolder in display order.
// Hidden files (above) are filtered out before ordering applies, so listing
// one here only reserves its slot in case it is ever unhidden; files not
// listed keep their default relative order after the listed ones.
const PRODUCT_IMAGE_ORDER: Record<string, string[]> = {
  // Her pick (2026-12-20): the packet photo on the checkered cloth is
  // the cover, the previous cover (main-wm-20261219.jpg) second, then
  // the rest in their usual order. All eight are watermarked copies,
  // each a different image, no duplicates.
  "remains-sticker-packet": ["* Sticker packet 01-wm-20261219.jpg", "main-wm-20261219.jpg", "7-wm-20261219.jpg", "main 2-wm-20261219.jpg", "main 3-wm-20261219.jpg", "main 4-wm-20261219.jpg", "main 5-wm-20261219.jpg", "main 6-wm-20261219.jpg"],
  // Her order (2026-12-19): certificate-card photo first, then the
  // white, pink and brown AI-edited close-ups, then the video still.
  // Video removed from the gallery at her word 2026-12-19; still kept.
  "toaster-necklace": ["cover-square-wm-20261220.jpg", "closeup-brown-square-wm-20261219.jpg", "paper-day-wm-20261220.jpg"],
  // Her pick (2026-12-20): the certificate-card real photo, formerly
  // third, is the cover; the white front and side views follow it.
  "cursor-hair-clip": ["real-cover-wm-20261219.jpg", "cover-white-wm-20261219.jpg", "side-white-wm-20261219.jpg", "real-hand-wm-20261219.jpg", "real-pink-wm-20261219.jpg", "real-tray-wm-20261219.jpg"],
  // Her order (2026-12-21): the last three move toward the front, the
  // third from last (exhibition floor) third and the former last
  // image (3.jpg) fourth, after the cover and 2.jpg.
  "black-mirrors": ["main.jpg", "2.jpg", "exhibition-floor-20261218.jpg", "3.jpg", "long-painting-20261218.jpg", "small-painting-20261218.jpg", "set-shot-20261218.jpg"],
  // Her pick (2026-12-17): the close-up cut-paper photo is the cover.
  // Her order (2026-12-18): the two in-book photos (7.webp, 6.webp)
  // second and third; the copies she resent that day were the same
  // frames, so no duplicates were added. Then the rest.
  "hand-painted-watercolor-bookmark-set": ["cover-20261217b-wm-20261219.jpg", "7-wm-20261219.jpg", "6-wm-20261219.jpg", "cover-20261217-wm-20261219.jpg", "1-wm-20261219.jpg", "2-wm-20261219.jpg", "4.webp", "5-wm-20261219.jpg"],
  // Her order (2026-12-17): the framed-on-fur photo (main.webp) is the
  // cover, then the previous cover, then framed with plant.
  "residuals-25-original": ["main.webp", "cover-prev-20261217.webp", "framed-plant-20261217.webp"],
  // Her call, 2026-12-09: the second gallery photo (1.JPG) becomes the
  // cover; the old cover (renamed cover-prev-20261209.webp) follows it.
  "notes-from-the-road-mini-artbox": ["1-wm-20261219.jpg"],
  // Her order (2026-12-20): the acrylic stand first, the aligned
  // 18-card collage second, the box third. The spread-out photo
  // (2026-12-12) stays last in the gallery, as she set that night.
  // Filenames are the watermarked copies actually served, so the
  // order matches the gallery entries.
  "notes-from-the-road-postcard-packet": ["acrylic-stand-20261218-wm-20261219.jpg", "collage-18-aligned-wm-20261220.jpg", "cover-box-20261204-wm-20261219.jpg", "open-box-20261218-wm-20261219.jpg", "postcard-back-20261212-wm-20261219.jpg", "cover-prev-2026-12-04-wm-20261219.jpg", "postcards-spread-20261212-wm-20261219.jpg"],
  // The double-sided prints (2026-12-06): the collage cover first, then
  // the front, then the back.
  "alone-together-black-mirror-print": ["main.jpg", "front.jpg", "back.jpg"],
  "from-covid-19-to-the-end-of-neoliberalism-double-sided-print": ["main.jpg", "front.jpg", "back.jpg"],
  "bubbles-on-red-meanwhile-humans-print": ["main.jpg", "front.jpg", "back.jpg"],
  // Her two faces first after the cover: the approved front-and-back
  // composite, then the front and back photographs (2026-12-06).
  "studio-magnetic-bookmark": ["cover-wm-20261220.jpg", "front-20261206.jpg", "back-20261206.jpg", "in-book-collage-20261206.jpg"],
  "every-flush-bath-mat": ["Fresh Bath Mat photo-wm-20261219.jpg", "2.png", "1.png", "Fresh Bath Mat 2.png"],
  // Her pick (2026-12-19): the four-panel collage is the cover, the on-neck
  // close-up second in its watermarked copy (cover-wm-20261219.jpg, the
  // unwatermarked main-neck.webp is hidden), then the rest in their usual
  // order with 2.jpg likewise swapped for 2-wm-20261219.jpg, her worn
  // selfie last. Hidden files are filtered out first.
  "spiked-strawberry-shortcake-choker": ["cover-collage-wm-20261219.jpg", "cover-wm-20261219.jpg", "3.webp", "2-wm-20261219.jpg", "5.jpg", "6.gif", "worn-selfie-wm-20261219.jpg"],
  // The full-view cover first, then the previous cover (renamed cover-prev.png),
  // then the rest in their usual order. Hidden files are filtered out first.
  // The subway photo she picked on 2026-12-04 first, then the previous
  // cover (renamed cover-prev-2026-12-04.jpg), then the rest.
  // Her order (2026-12-05): the bagel-menu photo is the cover (main.jpg),
  // the hands photo second, the fridge photo third.
  // Her pick (2026-12-07): the customer's photo (blue candlestick, pink
  // candles, "a bit of Cali vibes at #homeoffice") is the cover, then the
  // previous cover (the old main.webp, renamed cover-prev-20261207.webp),
  // then the rest in their usual order.
  // Her order (2026-12-18): the top-down close-up goes third, after the
  // cover and the previous cover; the rest keep their order.
  // Her call (2026-12-18): the Instagram photo of the dark blue form
  // with the leaning pink candle becomes the cover; the Cali photo
  // moves to second, the rest keep their order.
  "spiked-cupcake-choker": ["cover-in-hand-20261203-wm-20261219.jpg", "wearing-clear-wm-20261221.jpg", "4.jpg", "poster-wm-20261219.jpg"],
  "tote": ["cover-20261208-wm-20261219.jpg", "cover-prev-2026-12-04-wm-20261219.jpg"],
  "egg-bacon-breakfast-magnet": ["cover-wm-20261219.jpg", "hands-20261205-wm-20261219.jpg", "fridge-grid-wm-20261221.jpg", "6.jpg"],
  "mixology-planter-4": ["cover-instagram-20261218.jpg", "cover-cali-20261207.webp", "cover-prev-20261207.webp", "top-down-close-up-20261218.webp", "01230691d80c99fd58e149bfd2ffce.jpeg", "22ea4cdbe138fdfbf249107e32f787.jpeg", "caa83540fbde5ee244c43835430f3a.jpeg", "previous-cover.png"],
}

// Per-image gallery captions, keyed by product id then image filename
// (matched on the filename stem, so hashed build URLs still match).
export const PRODUCT_IMAGE_CAPTIONS: Record<string, Record<string, { en: string; zh: string }>> = {
  "miniature-food-hair-clip-set": {
    // Chinese is a Beignet draft awaiting her review.
    "cover-wm-20261222.jpg": { en: "AI-edited product photo, cleaned up from the artist's own photo.", zh: "AI 修图，由艺术家自己的照片清理而成。" },
  },
  "toaster-necklace": {
    // Chinese is a Beignet draft awaiting her review.
    "closeup-white-wm-20261219.jpg": { en: "AI-edited product photo", zh: "AI 修图" },
    "closeup-pink-wm-20261219.jpg": { en: "AI-edited product photo", zh: "AI 修图" },
    "closeup-brown-square-wm-20261219.jpg": { en: "AI-edited product photo", zh: "AI 修图" },
    "closeup-brown-angle-wm-20261219.jpg": { en: "AI-edited product photo", zh: "AI 修图" },
    "still-2-wm-20261219.jpg": { en: "Still from the video", zh: "视频截图" },
  },
  "cursor-hair-clip": {
    // Chinese is a Beignet draft awaiting her review.
    "cover-white-wm-20261219.jpg": { en: "Front view.", zh: "正面。" },
    "side-white-wm-20261219.jpg": { en: "Side view.", zh: "侧面。" },
    "real-cover-wm-20261219.jpg": { en: "Real photo, on the certificate card.", zh: "实拍，夹在证书卡上。" },
    "real-hand-wm-20261219.jpg": { en: "Real photo, in hand.", zh: "实拍，手持。" },
    "real-pink-wm-20261219.jpg": { en: "Real photo, with other pieces.", zh: "实拍，和其他作品一起。" },
    "real-tray-wm-20261219.jpg": { en: "Real photo, on the tray.", zh: "实拍，托盘上。" },
    "cover-wm-20261219.jpg": { en: "Front view. AI generated image.", zh: "正面。AI 生成图片。" },
    "side-wm-20261219.jpg": { en: "Side view. AI generated image, structure not yet checked against the physical piece.", zh: "侧面。AI 生成图片，结构还没有跟实物核对。" },
  },
  "alone-together-black-mirror-print": {
    "main.jpg": { en: "Front and back", zh: "正面与背面" },
    "front.jpg": { en: "Front: Alone Together", zh: "正面：《我们之间的距离》" },
    "back.jpg": { en: "Back: Black Mirror", zh: "背面：《黑镜》" },
  },
  "from-covid-19-to-the-end-of-neoliberalism-double-sided-print": {
    "main.jpg": { en: "Front and back", zh: "正面与背面" },
    "front.jpg": { en: "Front", zh: "正面" },
    "back.jpg": { en: "Back", zh: "背面" },
  },
  "bubbles-on-red-meanwhile-humans-print": {
    "main.jpg": { en: "Front and back", zh: "正面与背面" },
    "front.jpg": { en: "Front: Bubbles on Red", zh: "正面：《红上的相位》" },
    "back.jpg": { en: "Back: Meanwhile, Humans", zh: "背面：Meanwhile, Humans" },
  },
  "studio-magnetic-bookmark": {
    "cover-wm-20261220.jpg": { en: "Front and back", zh: "正面与背面" },
    "front-20261206.jpg": { en: "Front", zh: "正面" },
    "back-20261206.jpg": { en: "Back", zh: "背面" },
  },
};

export function productImageCaption(productId: string, imageUrl: string, lang: "en" | "zh" | "bi"): string | null {
  const captions = PRODUCT_IMAGE_CAPTIONS[productId];
  if (!captions) return null;
  for (const [filename, caption] of Object.entries(captions)) {
    const stem = filename.replace(/\.[a-z0-9]+$/i, "");
    if (imageUrl.includes(stem)) return pickLang(lang, caption.zh, caption.en);
  }
  return null;
}

// Auto-generated from each product's imageFolder, no manual entries needed.
// To add images, drop files into src/assets/products/<imageFolder>/.
// The cover image (image_url) is always sorted first, and the rest of the
// thumbnail row is sorted alphabetically ascending by filename, unless the
// product has an explicit order in PRODUCT_IMAGE_ORDER above, which wins.
export const productImages = products.flatMap((product) => {
  const folder = (product as { imageFolder?: string }).imageFolder
  const coverFilename = product.image_url
    ? decodeURIComponent(product.image_url.split('/').pop() || '')
    : ''
  const hiddenFilenames = HIDDEN_PRODUCT_IMAGES[product.id] ?? []
  const orderFilenames = PRODUCT_IMAGE_ORDER[product.id] ?? []
  const folderEntries = folder
    ? Object.entries(_allProductImages).filter(([path]) => {
        if (!path.startsWith(`../assets/products/${folder}/`)) return false
        const filename = path.split('/').pop() || ''
        if (hiddenFilenames.includes(filename)) return false
        // Original with a watermarked copy in the same folder: the copy
        // stays, the original leaves the gallery (file kept in repo).
        if (watermarkedCounterpart(folder, filename)) return false
        return true
      })
    : []
  // image_url built with new URL() carries a Vite content hash
  // (1-AbCd1234.JPG) while folder entries keep the source name (1.JPG),
  // so match on the stem too or the cover is prepended as a duplicate.
  const coverStem = coverFilename.replace(/\.[a-z0-9]+$/i, '')
  const isCoverFile = (file: string) => {
    const stem = file.replace(/\.[a-z0-9]+$/i, '')
    return file === coverFilename || stem === coverStem || coverStem.startsWith(`${stem}-`)
  }
  const coverInFolder = folderEntries.some(([path]) => isCoverFile(path.split('/').pop() || ''))
  const folderImages = folderEntries
    .sort(([a], [b]) => {
      const aFile = a.split('/').pop() || ''
      const bFile = b.split('/').pop() || ''
      if (orderFilenames.length > 0) {
        const aOrder = orderFilenames.indexOf(aFile)
        const bOrder = orderFilenames.indexOf(bFile)
        if (aOrder !== -1 || bOrder !== -1) {
          if (aOrder === -1) return 1
          if (bOrder === -1) return -1
          if (aOrder !== bOrder) return aOrder - bOrder
        }
      }
      if (isCoverFile(aFile)) return -1
      if (isCoverFile(bFile)) return 1
      return a.localeCompare(b)
    })
    .map(([, url]) => url)
  const seriesImages = PRINT_PACKET_SERIES_IMAGES[product.id] ?? []
  let images = [...folderImages, ...seriesImages]
  // The cover can also live outside the imageFolder (e.g. a print-packet
  // product whose cover is a specific watercolor's series image), if so,
  // pull it to the front by exact URL match instead of relying on array order.
  if (!coverInFolder && product.image_url) {
    const coverIndex = images.indexOf(product.image_url)
    if (coverIndex > 0) {
      images = [images[coverIndex], ...images.slice(0, coverIndex), ...images.slice(coverIndex + 1)]
    } else if (coverIndex === -1) {
      // A print packet's cover can point at a series image that has since
      // been removed from the series list (e.g. the Notes from the Road
      // postcard packet's cover, watercolor #44, after that work was taken
      // out of the catalog), the cover still belongs at the front of the
      // gallery instead of disappearing from the product page.
      images = [product.image_url, ...images]
    }
  }
  return images.map((url, i) => ({
    id: `${product.id}-auto-${i}`,
    product_id: product.id,
    image_url: url,
    display_order: i,
  }))
})

// The product grid flips a card's image on hover to its second photo, if one
// exists, this attaches that second photo's URL onto each product so grid
// cards don't need to know about `productImages` at all.
const secondImageByProductId = new Map<string, string>()
for (const img of productImages) {
  if (img.display_order === 1) secondImageByProductId.set(img.product_id, img.image_url)
}
for (const product of products) {
  const secondImageUrl = secondImageByProductId.get(product.id)
  if (secondImageUrl) (product as { secondImageUrl?: string }).secondImageUrl = secondImageUrl
}
