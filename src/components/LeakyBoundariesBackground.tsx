import { pickLang } from "@/lib/bilingual";
import { useLanguage } from "@/contexts/LanguageContext";
import altarImg from "@/assets/products/mixologyplanter4/main.webp";
import aperitifImg from "@/assets/products/mixologyplanter3/main.jpg";
// Uppercase .JPG is not in Vite's static-import asset types, so this one is
// referenced the same way products.ts references it.
const nestImg = new URL(
  "../assets/products/mixologyplanter2/Morning_in_the_Nest_1.JPG",
  import.meta.url,
).href;

// Leaky Boundaries series background for the Slightly Useful Object page
// (owner request, 2026-12-06). The series statement is the text the five
// ceramic works share on their product entries, in its fullest version
// (the After Hours Altar entry). The plates are the three exhibited works
// with the artist's own captions; dimensions are centimetres first like
// everywhere else in the shop, with her original inch figures kept in
// parentheses (the shared withInches helper only converts pairs, so the
// triples are written out here). Morning in the Nest stays in the plates
// even though the product itself is hidden from the storefront: the plate
// belongs to the series background, not to the grid.
const STATEMENT = {
  en: [
    "My ceramics begin as functional forms, a candle holder, a cup, a bowl, then leak into surreal landscapes.",
    "Hand-built in clay with glazes, each piece invites non-ceramic guests: dried plants, fur, glass, and miniature plastic figures. A tiny worker sleeps beside his computer under a pink candle. A pig balances on a flower-filled glass. A baby waits for toast in a wobbly nest-bowl. These are functional containers, but also of dream logic and absurdity, creating leaky boundaries between utility, sculpture, and story.",
  ],
  zh: [
    "我的陶瓷作品从实用器型起步，烛台、杯子、碗，而后渗入超现实的景观。",
    "以泥板手工搭建，施以釉料，每件作品都邀请了非陶瓷的客人：干燥植物、皮毛、玻璃与微型塑料小人。一个小职员在粉色蜡烛下靠着电脑睡着了；一头猪站在盛满花朵的玻璃杯上；一个婴儿在摇摇晃晃的巢碗里等待吐司。这些是功能性容器，也属于梦境逻辑与荒诞，在实用、雕塑与故事之间制造出渗漏的边界。",
  ],
};

const PLATES = [
  {
    img: altarImg,
    alt: "Leaky Boundaries: After Hours Altar",
    nameEn: "After Hours Altar",
    nameZh: "下班后的祭坛",
    captionEn:
      "Hand-built stoneware, glaze, candle, dried grass, miniature computer and figure. Approx. 13 × 20 × 46 cm (5 × 8 × 18 in).",
    captionZh:
      "手建炻器，釉料，蜡烛，干草，微型电脑及人偶。约 13 × 20 × 46 厘米（5 × 8 × 18 英寸）。",
  },
  {
    img: aperitifImg,
    alt: "Leaky Boundaries: Aperitif",
    nameEn: "Aperitif",
    nameZh: "开胃酒",
    captionEn:
      "Ceramics, glass cocktail cup, faux fur, fresh flowers, cherry stem, miniature pig. Approx. 13 × 13 × 15 cm (5 × 5 × 6 in).",
    captionZh:
      "陶瓷，玻璃鸡尾酒杯，人造皮毛，鲜花，樱桃梗，微型猪。约 13 × 13 × 15 厘米（5 × 5 × 6 英寸）。",
  },
  {
    img: nestImg,
    alt: "Leaky Boundaries: Morning in the Nest",
    nameEn: "Morning in the Nest",
    nameZh: "巢中清晨",
    captionEn:
      "Hand-built white stoneware nest-bowl on four legs, glaze, dried twigs, miniature toaster with toast, figure. Approx. 15 × 25 × 46 cm (6 × 10 × 18 in).",
    captionZh:
      "手建白色炻器巢碗，四条腿，釉料，干树枝，带吐司的微型烤面包机，人偶。约 15 × 25 × 46 厘米（6 × 10 × 18 英寸）。",
  },
];

const LeakyBoundariesBackground = () => {
  const { lang } = useLanguage();
  const zh = lang === "zh";

  return (
    <section className="border-t border-border">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 xl:px-24 py-16">
        <div className="max-w-3xl">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            {pickLang(lang, "作品背景", "Conceptual Background")}
          </h2>
          <p className="mt-4 font-helvetica text-2xl">
            {pickLang(lang, "渗漏的边界", "Leaky Boundaries")}
          </p>
          {(pickLang(lang, STATEMENT.zh, STATEMENT.en)).map((para, i) => (
            <p key={i} className="mt-4 text-base leading-relaxed text-muted-foreground">
              {para}
            </p>
          ))}
        </div>

        <div className="mt-10 grid gap-10 sm:grid-cols-3 sm:gap-6">
          {PLATES.map((plate) => (
            <figure key={plate.alt}>
              <img src={plate.img} alt={plate.alt} className="w-full h-auto" loading="lazy" />
              <figcaption className="mt-3 text-sm leading-relaxed text-muted-foreground">
                <span className="text-foreground">{pickLang(lang, plate.nameZh, plate.nameEn)}</span>
                {pickLang(lang, "。", ". ")}
                {pickLang(lang, plate.captionZh, plate.captionEn)}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
};

export default LeakyBoundariesBackground;
