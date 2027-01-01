import { pickLang, type Lang } from "@/lib/bilingual";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  TIMELINE_PARTS,
  TIMELINE_SERIES,
  TIMELINE_YEARS,
  type TimelineSeries,
} from "@/lib/bookTimeline";

/**
 * The Works Timeline on the About page, drawn the way she specced it
 * (2026-12-06): a year axis 2017–2026 with dashed gridlines, one block
 * per book part (big numeral, part name, a dotted rule running across),
 * and one row per series — a 🛍️ emoji + name on the series that can
 * be bought (the same marker as the chunwang.art timeline component,
 * her call, 2026-12-06), the year span in brown under it, and the span
 * drawn on the axis as a brown dotted segment with a dot at each end
 * (ongoing series run off the right edge).
 * Series and spans come from the settled timeline data (bookTimeline);
 * the emoji links to the series' shop catalog where the shop has one.
 * The About page used to carry only the link-out banner here; the
 * banner itself is unchanged and still serves the homepage.
 */
const CATALOG_LINKS: Record<string, string> = {
  remains: "/remains-catalog",
  residuals: "/watercolor-catalog/residuals",
  stillthings: "/watercolor-catalog/still-things",
  road: "/watercolor-catalog/notes-from-the-road",
  spirit: "/21spirit-catalog",
  deathvalley: "/photography-catalog",
  sahara: "/photography-catalog",
  highlands: "/photography-catalog",
  theater: "/photography-catalog",
  shop: "/slightlyusefulobject",
};

const BROWN = "#cf9250";
/** Compressed year axis: text takes the main width (her call 2026-12-19). */
const AXIS_W = "w-[130px] sm:w-[200px] lg:w-[240px] shrink-0";
const YEAR_COUNT = TIMELINE_YEARS.last - TIMELINE_YEARS.first + 1;

/** Centre of a year's column, as a % of the axis width. */
const yearCentre = (year: number) =>
  ((year - TIMELINE_YEARS.first + 0.5) / YEAR_COUNT) * 100;

const SeriesRow = ({ s, lang }: { s: TimelineSeries; lang: Lang }) => {
  const name = pickLang(lang, s.zh ?? s.en, s.en);
  const base = s.start === s.end ? `${s.start}` : `${s.start} – ${s.end}`;
  const span = `${base}${s.ongoing ? (pickLang(lang, " 进行中", " ongoing")) : ""}`;
  const link = CATALOG_LINKS[s.chapterKey];
  const from = yearCentre(s.start);
  const to = s.ongoing ? 100 : yearCentre(s.end);
  return (
    <div className="relative flex items-stretch pl-7 sm:pl-0">
      <span aria-hidden="true" className="absolute left-[3px] top-[22px] h-2 w-2 rounded-full sm:hidden" style={{ backgroundColor: BROWN }} />
      <div className="min-w-0 flex-1 border-b border-white/10 py-3.5 sm:border-b-0 sm:py-3 sm:pr-8">
        {link ? (
          <a
            href={link}
            className="group inline-flex items-center gap-2 text-base font-semibold text-white sm:text-[15px]"
          >
            <span className="shrink-0 text-[15px] leading-none" aria-hidden="true">🛍️</span>
            <span className="group-hover:underline group-hover:underline-offset-4">{name}</span>
          </a>
        ) : (
          <span className="inline-flex items-center gap-2 text-base font-semibold text-white sm:text-[15px]">
            <span className="inline-block w-4 shrink-0" aria-hidden="true" />
            {name}
          </span>
        )}
        <div className="mt-1.5 pl-6 text-[13px]" style={{ color: BROWN }}>
          <span className="max-sm:rounded-full max-sm:bg-[#cf9250]/15 max-sm:px-2.5 max-sm:py-0.5 max-sm:font-semibold">{span}</span>
        </div>
        {s.credits && (
          <div className="mt-2 space-y-1 pl-6 text-[12.5px] leading-[1.55] text-white/50 sm:mt-1.5 sm:space-y-0.5 sm:text-[12px] sm:leading-snug">
            {(pickLang(lang, s.credits.zh, s.credits.en)).map((line) => (
              <div key={line}>{line}</div>
            ))}
          </div>
        )}
      </div>
      <div className={`relative hidden sm:block ${AXIS_W}`}>
        <div
          className="absolute top-1/2 -translate-y-1/2 border-t-[2px] border-dotted"
          style={{
            left: `${from}%`,
            width: `${Math.max(to - from, 0)}%`,
            borderColor: BROWN,
          }}
        />
        <span
          className="absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ left: `${from}%`, backgroundColor: BROWN }}
        />
        {!s.ongoing && s.end > s.start && (
          <span
            className="absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ left: `${to}%`, backgroundColor: BROWN }}
          />
        )}
      </div>
    </div>
  );
};

const AboutWorksTimeline = () => {
  const { lang } = useLanguage();
  const zh = lang === "zh";
  const years = Array.from({ length: YEAR_COUNT }, (_, i) => TIMELINE_YEARS.first + i);
  return (
    <section className="border-b border-white/25 py-6 text-left">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h2 className="text-xs font-semibold uppercase tracking-[0.32em] text-white/50">
          {pickLang(lang, "作品时间线", "Works Timeline")}
        </h2>
        <p className="ml-auto text-right text-[13px] text-white/60">
          <a
            href="https://www.chunwangshop.com/"
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-4 hover:text-white"
          >
            <span aria-hidden="true">🛍️</span>{" "}
            {pickLang(lang, "在 chunwangshop.com 有售", "Available at chunwangshop.com")}
          </a>
        </p>
      </div>
      <div className="mt-6">
        <div className="relative">
          {/* Year axis */}
          <div className="hidden sm:flex">
            <div className="min-w-0 flex-1" />
            <div className={`grid ${AXIS_W}`} style={{ gridTemplateColumns: `repeat(${YEAR_COUNT}, 1fr)` }}>
              {years.map((y, i) => (
                <div key={y} className="text-center text-[10px] text-white/40 sm:text-[11px]">
                  <span className={i % 2 === 1 ? "hidden min-[1600px]:inline" : undefined}>{y}</span>
                </div>
              ))}
            </div>
          </div>
          {/* Dashed gridlines under everything */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 top-6 hidden sm:flex">
            <div className="min-w-0 flex-1" />
            <div className={`grid h-full ${AXIS_W}`} style={{ gridTemplateColumns: `repeat(${YEAR_COUNT}, 1fr)` }}>
              {years.map((y) => (
                <div key={y} className="border-l border-dashed border-white/10" />
              ))}
            </div>
            <div className="border-r border-dashed border-white/10" />
          </div>
          {/* Parts and their series */}
          <div className="relative">
            {TIMELINE_PARTS.map((p) => (
              <div key={p.part} className="relative mt-10 first:mt-5 sm:mt-8">
                <span aria-hidden="true" className="absolute bottom-2 left-[6px] top-14 border-l-2 border-dotted border-[#cf9250]/40 sm:hidden" />
                <div className="flex items-center gap-4">
                  <span className="gloria-title text-4xl leading-none sm:text-5xl" style={{ color: BROWN }}>
                    {p.part}
                  </span>
                  <span className="text-base font-bold uppercase tracking-wide text-white sm:text-lg">
                    {pickLang(lang, p.zh, p.en)}
                  </span>
                  <span
                    className="flex-1 border-t-2 border-dotted"
                    style={{ borderColor: `${BROWN}66` }}
                  />
                </div>
                <div className="mt-2">
                  {TIMELINE_SERIES.filter((s) => s.part === p.part).map((s) => (
                    <SeriesRow key={s.chapterKey} s={s} lang={lang} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutWorksTimeline;
