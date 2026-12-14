import { pickLang, type Lang } from "@/lib/bilingual";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowRight } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { products } from "@/lib/products";
import { featuredWorksFor } from "@/lib/homeFeatured";

const CONTAINER = "mx-auto max-w-7xl px-6 sm:px-8 lg:px-12";
const EYEBROW =
  "font-helvetica text-[11px] font-bold uppercase tracking-[0.18em]";
const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary";

/** A work's fields in the current language only; absent stays absent. */
const inLang = (lang: Lang, en?: string | null, cn?: string | null) =>
  (pickLang(lang, cn, en))?.trim() || null;

const ROTATE_MS = 6000;

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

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
  const works = useMemo(() => featuredWorksFor(lang), [lang]);
  const [active, setActive] = useState(0);
  const [taken, setTaken] = useState(false);

  // The featured set is language-dependent (untranslated works are dropped
  // rather than shown in the other language), so the index has to stay in range.
  const index = works.length > 0 ? active % works.length : 0;

  useEffect(() => {
    if (taken || works.length < 2 || prefersReducedMotion()) return;
    const timer = window.setInterval(() => setActive((i) => (i + 1) % works.length), ROTATE_MS);
    return () => window.clearInterval(timer);
  }, [taken, works.length]);

  const current = works[index];

  return (
    <section className="bg-black text-white">
      {/* DOM order is the phone order — name, painting, then the words —
          so the work itself is in the first screen at phone width too.
          On desktop the stage spans both rows on the right and the
          two text blocks close up into one column on the left. */}
      <div className={`${CONTAINER} grid gap-8 py-10 sm:py-14 lg:grid-cols-12 lg:gap-x-12 lg:gap-y-6 lg:py-16`}>
        <div className="lg:col-span-5 lg:self-start">
          <p className="home-eyebrow">{t.home.heroEyebrow}</p>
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

        <div className="lg:col-span-7 lg:row-span-2 lg:self-start">
          {current && (
            <div className="home-hero-stage">
              <p className="home-eyebrow home-stage-eyebrow">{t.home.heroFeatured}</p>

              <div className="home-stage-frame">
                {works.map((work, i) => (
                  <img
                    key={work.key}
                    src={work.image}
                    alt={work.title}
                    className={`home-stage-img ${i === index ? "is-active" : ""}`}
                    loading={i === 0 ? "eager" : "lazy"}
                    aria-hidden={i === index ? undefined : true}
                  />
                ))}

                <Link to={current.path} className="home-stage-caption">
                  <span className="home-stage-caption-series">{t[current.catalog].subtitle}</span>
                  <span className="home-stage-caption-title">{current.title}</span>
                  <span className="home-stage-caption-cta">
                    {t.home.heroViewWork}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </Link>
              </div>

              {current.catalog === "remainsCatalog" && (
                <p className="font-helvetica mt-4 border-l-2 border-primary pl-3 text-xs leading-relaxed text-white/65">
                  {t.home.heroAward}
                </p>
              )}

              <div className="home-stage-thumbs" role="group" aria-label={t.home.heroPickWork}>
                {works.map((work, i) => (
                  <button
                    key={work.key}
                    type="button"
                    onClick={() => {
                      setActive(i);
                      setTaken(true);
                    }}
                    aria-label={work.title}
                    aria-pressed={i === index}
                    className={`home-thumb ${i === index ? "is-active" : ""}`}
                  >
                    <img src={work.image} alt="" loading="lazy" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 lg:self-start">
          <p className="font-helvetica max-w-md whitespace-pre-line text-base leading-relaxed text-white/80">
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
  const printedTitle = printed ? inLang(lang, printed.title, printed.title_zh) : null;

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
