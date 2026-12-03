import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { watercolors, seriesList } from "@/lib/watercolors";
import { remainsWorks, catalogMeta as remainsMeta } from "@/lib/remains";
import { spiritWorks, catalogMeta as spiritMeta } from "@/lib/21spirit";
import { photographyWorks, catalogMeta as photographyMeta } from "@/lib/photography";
import { products, getProductCollections } from "@/lib/products";

/**
 * Homepage editorial sections, in reading order: hero, contents index,
 * series directory, the book, the shop heading (the grid itself stays
 * ProductGrid, untouched), and the artist.
 *
 * One layout system across all of them, so the page reads as one page
 * rather than a stack of widgets:
 * - the same container ProductGrid uses (max-w-7xl, px-6/8/12), so every
 *   section edge lines up with the shop grid below it;
 * - one section-heading pattern (numbered eyebrow, Gloria title, intro);
 * - Gloria for display type and Aileron for everything else, the site's
 *   two fonts, with Chinese falling through to Zhuque Fangsong exactly as
 *   it does on the product titles;
 * - black, white and the shop pink only, square corners, hairline rules.
 *
 * Language is never mixed and never falls back: copy comes from
 * `t.home`, and a work's title or medium is shown only in the current
 * language (a missing translation drops that fragment, as ProductCard
 * already does), never substituted from the other language.
 */

const CONTAINER = "mx-auto max-w-7xl px-6 sm:px-8 lg:px-12";
const EYEBROW =
  "font-helvetica text-[11px] font-bold uppercase tracking-[0.18em]";
const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary";

/** A work's fields in the current language only; absent stays absent. */
const inLang = (zh: boolean, en?: string | null, cn?: string | null) =>
  (zh ? cn : en)?.trim() || null;

const pad = (id: string) => id.padStart(2, "0");

const SectionHeading = ({
  number,
  eyebrow,
  title,
  intro,
  action,
  tone = "page",
}: {
  number: string;
  eyebrow: string;
  title: string;
  intro?: string;
  action?: ReactNode;
  tone?: "page" | "pink";
}) => (
  <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
    <div className="lg:col-span-7">
      <p className={`${EYEBROW} ${tone === "pink" ? "text-black/70" : "text-muted-foreground"}`}>
        <span className={tone === "pink" ? "text-black" : "text-primary"}>{number}</span>
        <span aria-hidden="true" className="mx-3 font-normal opacity-50">/</span>
        {eyebrow}
      </p>
      <h2 className="small-title mt-4 text-3xl leading-[1.35] sm:text-4xl lg:text-[2.75rem]">
        {title}
      </h2>
    </div>
    {(intro || action) && (
      <div className="lg:col-span-5">
        {intro && (
          <p className={`font-helvetica max-w-md text-[15px] leading-relaxed ${tone === "pink" ? "text-black/80" : "text-muted-foreground"}`}>
            {intro}
          </p>
        )}
        {action}
      </div>
    )}
  </div>
);

const TextLink = ({
  to,
  children,
  className = "",
}: {
  to: string;
  children: ReactNode;
  className?: string;
}) => (
  <Link
    to={to}
    className={`group/link font-helvetica inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] underline-offset-4 hover:underline ${FOCUS} ${className}`}
  >
    {children}
    <ArrowRight
      aria-hidden="true"
      className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover/link:translate-x-1 motion-reduce:transition-none"
    />
  </Link>
);

/**
 * First screen: the signature work at full size on the black wall the
 * catalog tiles and the About hero already use, in both themes, so the
 * painting's own black ground runs into the page and nothing is cropped
 * or written over. What the shop sells is in the eyebrow and the first
 * paragraph; the two ways onward are the two buttons.
 */
export const HomeHero = () => {
  const { t, lang } = useLanguage();
  const zh = lang === "zh";
  const work = remainsWorks[0];
  const caption = [
    inLang(zh, work.title, work.titleZh),
    work.year,
    inLang(zh, work.medium, work.mediumZh),
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <section className="bg-black text-white">
      {/* DOM order is the phone order — name, painting, then the words —
          so the work itself is in the first screen at phone width too.
          On desktop the painting spans both rows on the right and the
          two text blocks close up into one column on the left. */}
      <div className={`${CONTAINER} grid gap-8 py-10 sm:py-14 lg:grid-cols-12 lg:gap-x-12 lg:gap-y-6 lg:py-16`}>
        <div className="lg:col-span-5 lg:self-end">
          <p className={`${EYEBROW} text-primary`}>{t.home.heroEyebrow}</p>
          {/* The pink half takes its own line in both languages, and the
              Chinese setting is a size smaller: at the English size the
              first line breaks inside 日常小事 and strands 事， on its own. */}
          <h1
            className={`small-title mt-4 ${
              zh
                ? "text-[2rem] leading-[1.65] sm:text-4xl lg:text-[2rem] xl:text-[2.8rem]"
                : "text-[2.35rem] leading-[1.3] sm:text-5xl xl:text-[3.5rem]"
            }`}
          >
            {t.home.heroTitleA}
            <span className="block text-primary">{t.home.heroTitleB}</span>
          </h1>
        </div>

        <figure className="lg:col-span-7 lg:row-span-2 lg:self-center">
          <Link to={`/remains/${work.id}`} className={`block ${FOCUS}`}>
            <img
              src={`/remains/${pad(work.id)}/main.jpg`}
              alt={inLang(zh, work.title, work.titleZh) ?? ""}
              className="aspect-[7/5] w-full object-contain"
              loading="eager"
            />
          </Link>
          <figcaption className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-t border-white/20 pt-3">
            <span className="font-helvetica text-xs tracking-wide text-white/65">
              {caption}
            </span>
            <TextLink to={`/remains/${work.id}`} className="text-white hover:text-primary">
              {t.home.viewWork}
            </TextLink>
          </figcaption>
        </figure>

        <div className="lg:col-span-5 lg:self-start">
          <p className="font-helvetica max-w-md text-base leading-relaxed text-white/80">
            {t.hero.description}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-5">
            {/* The shop's pink sticker button, tilted at rest like the
                continue-shopping buttons; the hard shadow stays white
                because this wall is black in both themes. */}
            <a
              href="#products"
              className={`gloria-button-label inline-flex -rotate-2 items-center gap-2 bg-primary px-6 py-3 text-base text-primary-foreground shadow-[5px_5px_0_#fff] transition-transform duration-200 hover:rotate-0 motion-reduce:transition-none ${FOCUS}`}
            >
              {t.home.shopCta}
              <ArrowDown aria-hidden="true" className="h-4 w-4" />
            </a>
            <a
              href="#series"
              className={`font-helvetica inline-flex items-center gap-2 border border-white/50 px-5 py-3 text-xs font-bold uppercase tracking-[0.15em] text-white transition-colors hover:border-primary hover:text-primary ${FOCUS}`}
            >
              {t.home.seriesCta}
            </a>
          </div>

          <p className="font-helvetica mt-9 border-l-2 border-primary pl-3 text-xs leading-relaxed text-white/65">
            {t.home.heroAward}
          </p>
        </div>
      </div>
    </section>
  );
};

/** Contents, like the front of the book: the whole page in four lines,
 *  each one a jump. The same numbers head the sections below. */
export const HomeIndex = () => {
  const { t } = useLanguage();
  const items = [
    { href: "#series", label: t.home.indexSeries },
    { href: "#book", label: t.home.indexBook },
    { href: "#products", label: t.home.indexShop },
    { href: "#artist", label: t.home.indexArtist },
  ];
  return (
    <nav aria-label={t.catalogBook.contents} className="border-b border-foreground/15 bg-background">
      <div className={CONTAINER}>
        <ol className="grid grid-cols-2 lg:grid-cols-4">
          {items.map((item, i) => (
            <li
              key={item.href}
              className="border-foreground/15 odd:border-r max-lg:[&:nth-child(n+3)]:border-t lg:border-r lg:first:border-l"
            >
              <a
                href={item.href}
                className={`group flex items-center gap-3 px-1 py-4 sm:px-4 lg:py-5 ${FOCUS}`}
              >
                <span className="font-helvetica text-xs font-bold tracking-[0.15em] text-primary">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="small-title text-base leading-none sm:text-lg">
                  {item.label}
                </span>
                <ArrowDown
                  aria-hidden="true"
                  className="ml-auto h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-300 group-hover:translate-y-0.5 group-hover:text-primary motion-reduce:transition-none"
                />
              </a>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
};

interface SeriesTileData {
  to: string;
  name: string;
  medium: string | null;
  count: number;
  image: string;
  imageAlt: string;
}

const SeriesTile = ({ tile, large = false }: { tile: SeriesTileData; large?: boolean }) => {
  const { t } = useLanguage();
  return (
    <Link to={tile.to} className={`group block ${FOCUS}`}>
      {/* The work whole, matted on black, never cover-cropped: a portrait
          watercolor and a landscape photograph keep one shared frame. */}
      <div className="aspect-[4/3] overflow-hidden border border-foreground/15 bg-black">
        <img
          src={tile.image}
          alt={tile.imageAlt}
          loading="lazy"
          className="h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
        />
      </div>
      <div className="flex items-start justify-between gap-4 pt-4">
        <div>
          <h3 className={`small-title leading-[1.45] group-hover:text-primary ${large ? "text-2xl" : "text-[1.05rem] sm:text-xl"}`}>
            {tile.name}
          </h3>
          <p className="font-helvetica mt-1.5 text-[11px] uppercase tracking-[0.15em] text-muted-foreground">
            {[tile.medium, `${tile.count} ${t.watercolorCatalog.works}`]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        <ArrowUpRight
          aria-hidden="true"
          className="mt-1 h-5 w-5 shrink-0 text-muted-foreground transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary motion-reduce:transition-none"
        />
      </div>
    </Link>
  );
};

const GroupLabel = ({ children }: { children: ReactNode }) => (
  <div className="flex items-center gap-5">
    <h3 className={`${EYEBROW} shrink-0 text-muted-foreground`}>{children}</h3>
    <span aria-hidden="true" className="h-px flex-1 bg-foreground/15" />
  </div>
);

/**
 * Series directory. Every catalog the site has, grouped the way the work
 * is made — paintings and prints first, then photography and objects at
 * a larger size — instead of leaving the catalogs to a footer link.
 * Names, media and counts come from the series data itself and match
 * each catalog page (a catalog counts all of its works, so this does
 * too); only the cover work of each series is curated, by id, and it is
 * looked up inside that series so a tile can never show another
 * series' painting.
 */
export const HomeSeries = () => {
  const { t, lang } = useLanguage();
  const zh = lang === "zh";

  const watercolorTile = (slug: string, coverId: string, medium?: string): SeriesTileData | null => {
    const series = seriesList.find((s) => s.slug === slug);
    if (!series) return null;
    const works = watercolors.filter((w) => w.series === series.id);
    const cover = works.find((w) => w.id === coverId) ?? works[0];
    if (!cover) return null;
    const name = zh ? series.chineseName : series.englishName;
    return {
      to: `/watercolor-catalog/${series.slug}`,
      name,
      medium: medium ?? inLang(zh, cover.medium, cover.mediumZh),
      count: works.length,
      image: `/watercolors/${pad(cover.id)}/main.jpg`,
      imageAlt: inLang(zh, cover.title, cover.titleZh) ?? name,
    };
  };

  const remainsCover = remainsWorks.find((w) => w.id === "4") ?? remainsWorks[0];
  const spiritCover = spiritWorks.find((w) => w.id === "4") ?? spiritWorks[0];
  const photographyCover =
    photographyWorks.find((w) => w.id === "3") ?? photographyWorks[0];
  const choker = products.find((p) => p.id === "spiked-cupcake-choker");
  const objects = products.filter(
    (p) =>
      p.showInStorefront !== false &&
      getProductCollections(p).includes("Slightly Useful Object")
  );

  const paintings = [
    watercolorTile("notes-from-the-road", "47"),
    watercolorTile("residuals", "1"),
    watercolorTile("still-things", "12"),
    {
      to: "/remains-catalog",
      name: zh ? remainsMeta.zh : remainsMeta.en,
      medium: inLang(zh, remainsMeta.medium, remainsMeta.mediumZh),
      count: remainsWorks.length,
      image: `/remains/${pad(remainsCover.id)}/main.jpg`,
      imageAlt: inLang(zh, remainsCover.title, remainsCover.titleZh) ?? "",
    },
    {
      to: "/21spirit-catalog",
      name: zh ? spiritMeta.zh : spiritMeta.en,
      medium: inLang(zh, spiritMeta.medium, spiritMeta.mediumZh),
      count: spiritWorks.length,
      image: `/21spirit/${pad(spiritCover.id)}/main.jpg`,
      imageAlt: inLang(zh, spiritCover.title, spiritCover.titleZh) ?? "",
    },
    watercolorTile("studio-cards", "34", t.home.cardsMedium),
  ].filter((tile): tile is SeriesTileData => tile !== null);

  const photoAndObjects: SeriesTileData[] = [
    {
      to: "/photography-catalog",
      name: zh ? photographyMeta.zh : photographyMeta.en,
      medium: inLang(zh, photographyMeta.medium, photographyMeta.mediumZh),
      count: photographyWorks.length,
      image: `/photography/${pad(photographyCover.id)}/main.jpg`,
      imageAlt: inLang(zh, photographyCover.title, photographyCover.titleZh) ?? "",
    },
    ...(choker?.image_url
      ? [
          {
            to: "/slightlyusefulobject",
            name: t.usefulCatalog.subtitle,
            medium: t.home.objectsMedium,
            count: objects.length,
            image: choker.image_url,
            imageAlt: inLang(zh, choker.title, choker.title_zh) ?? "",
          },
        ]
      : []),
  ];

  return (
    <section id="series" className="scroll-mt-6 bg-background">
      <div className={`${CONTAINER} py-16 lg:py-24`}>
        <SectionHeading
          number="01"
          eyebrow={t.home.seriesEyebrow}
          title={t.home.seriesTitle.replace(
            "{n}",
            String(paintings.length + photoAndObjects.length)
          )}
          intro={t.home.seriesIntro}
          action={
            <TextLink to="/catalogs" className="mt-4 hover:text-primary">
              {t.home.allCatalogs}
            </TextLink>
          }
        />

        <div className="mt-12 lg:mt-16">
          <GroupLabel>{t.home.paintingGroup}</GroupLabel>
          <div className="mt-7 grid grid-cols-2 gap-x-5 gap-y-10 sm:gap-x-8 sm:gap-y-12 lg:grid-cols-3">
            {paintings.map((tile) => (
              <SeriesTile key={tile.to} tile={tile} />
            ))}
          </div>
        </div>

        <div className="mt-14 lg:mt-20">
          <GroupLabel>{t.home.photoObjectsGroup}</GroupLabel>
          <div className="mt-7 grid gap-x-8 gap-y-12 sm:grid-cols-2">
            {photoAndObjects.map((tile) => (
              <SeriesTile key={tile.to} tile={tile} large />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

/**
 * The book, on the shop pink — the one coloured chapter of the page, in
 * both themes. Two different books, kept visibly different: the art book
 * to look through (/catalogs/book, which no page linked to before), and
 * the printed paintings book that is for sale, whose photograph this is
 * and whose title and price come from the product data.
 */
export const HomeBook = () => {
  const { t, lang } = useLanguage();
  const zh = lang === "zh";
  const printed = products.find((p) => p.id === "book-paintings-2019-2026");
  const printedTitle = printed ? inLang(zh, printed.title, printed.title_zh) : null;

  return (
    <section id="book" className="scroll-mt-6 bg-primary text-black">
      <div className={`${CONTAINER} py-16 lg:py-24`}>
        <SectionHeading
          number="02"
          eyebrow={t.home.bookEyebrow}
          title={t.home.bookTitle}
          tone="pink"
        />

        <div className="mt-12 grid items-center gap-10 lg:mt-16 lg:grid-cols-12 lg:gap-12">
          {printed?.image_url && (
            <figure className="lg:col-span-6">
              <Link to={`/product/${printed.id}`} className={`block ${FOCUS}`}>
                <img
                  src={printed.image_url}
                  alt={printedTitle ?? ""}
                  loading="lazy"
                  className="aspect-[3/2] w-full object-cover"
                />
              </Link>
              {printedTitle && (
                <figcaption className="font-helvetica mt-3 text-xs tracking-wide text-black/70">
                  {printedTitle}
                </figcaption>
              )}
            </figure>
          )}

          <div className="lg:col-span-6">
            <p className="small-title text-3xl leading-tight sm:text-4xl">
              {t.home.bookName}
            </p>
            <p className={`${EYEBROW} mt-3 text-black/70`}>
              {t.catalogBook.subtitle}
            </p>
            <p className="font-helvetica mt-6 max-w-lg text-base leading-relaxed text-black/85">
              {t.home.bookBody}
            </p>
            <Link
              to="/catalogs/book"
              className={`gloria-button-label mt-8 inline-flex items-center gap-2 bg-black px-6 py-3 text-base text-white shadow-[5px_5px_0_rgba(0,0,0,0.35)] transition-transform duration-200 hover:-rotate-2 motion-reduce:transition-none ${FOCUS}`}
            >
              {t.home.bookCta}
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>

            {printed && printedTitle && (
              <div className="mt-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 border-t border-black/25 pt-6">
                <div>
                  <p className={`${EYEBROW} text-black/70`}>{t.home.printedBookLabel}</p>
                  <p className="small-title mt-2 text-lg leading-snug">{printedTitle}</p>
                  <p className="font-helvetica mt-1 text-sm tracking-wide">
                    ${printed.price.toFixed(2)}
                  </p>
                </div>
                <TextLink to={`/product/${printed.id}`}>{t.home.printedBookCta}</TextLink>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

/** Heading for the shop grid, so search and filters arrive with a name
 *  and a place in the contents instead of opening the page unexplained. */
export const HomeShopHeading = () => {
  const { t } = useLanguage();
  return (
    <div className={`${CONTAINER} pt-16 lg:pt-24`}>
      <SectionHeading
        number="03"
        eyebrow={t.home.shopEyebrow}
        title={t.home.shopTitle}
        intro={t.home.shopIntro}
      />
    </div>
  );
};

/** The artist, last: the studio photograph the About page uses, her own
 *  opening line, and one door into the biography and the markets. */
export const HomeArtist = () => {
  const { t } = useLanguage();
  return (
    <section id="artist" className="scroll-mt-6 border-t border-foreground/15 bg-background">
      <div className={`${CONTAINER} grid items-center gap-10 py-16 lg:grid-cols-12 lg:gap-12 lg:py-24`}>
        <div className="lg:col-span-5">
          <img
            src="/about/studio-1.jpg"
            alt=""
            loading="lazy"
            className="aspect-[4/5] w-full object-cover object-[50%_68%]"
          />
        </div>
        <div className="lg:col-span-7">
          <p className={`${EYEBROW} text-muted-foreground`}>
            <span className="text-primary">04</span>
            <span aria-hidden="true" className="mx-3 font-normal opacity-50">/</span>
            {t.home.artistEyebrow}
          </p>
          <h2 className="small-title mt-4 text-3xl leading-[1.35] sm:text-4xl lg:text-[2.75rem]">
            {t.home.artistTitle}
          </h2>
          <blockquote className="small-title mt-7 max-w-xl border-l-2 border-primary pl-5 text-lg leading-[1.8] sm:text-xl">
            {t.home.artistQuote}
          </blockquote>
          <p className="font-helvetica mt-7 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
            {t.home.artistBody}
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
            <Link
              to="/about"
              className={`gloria-button-label inline-flex items-center gap-2 bg-primary px-6 py-3 text-base text-primary-foreground shadow-[5px_5px_0_hsl(var(--foreground))] transition-transform duration-200 hover:-rotate-2 motion-reduce:transition-none ${FOCUS}`}
            >
              {t.home.artistCta}
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
            <p className="font-helvetica text-xs tracking-wide text-muted-foreground">
              {t.home.artistNote}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
