import { pickLang } from "@/lib/bilingual";
import { useLanguage } from "@/contexts/LanguageContext";
import { SITE_URL } from "@/lib/constants";

/**
 * A dimmed peek at the timeline: one still from each of the series the
 * timeline covers, all of them images the shop already carries. Purely
 * visual, no captions, part of the same single link as the banner itself.
 */
const PEEK_IMAGES = [
  "/remains/04/main-wm-20261219.jpg",
  "/photography/03/main-wm-20261219.jpg",
  "/21spirit/05/main-wm-20261219.jpg",
  "/watercolors/12/main-wm-20261219.jpg",
  "/photography/06/main-wm-20261219.jpg",
  "/watercolors/01/main-wm-20261219.jpg",
];

/**
 * The Works Timeline lives on the artist site; the shop links out to it
 * with this black banner. One shared component so the homepage and the
 * About page always carry the same banner in the same words.
 */
const WorksTimelineBanner = ({
  sectionClassName = "",
  innerClassName = "mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-8 md:px-10 md:py-10",
}: {
  sectionClassName?: string;
  innerClassName?: string;
}) => {
  const { lang } = useLanguage();

  return (
    <section className={sectionClassName}>
      <a
        href={`${SITE_URL}timeline.html`}
        target="_blank"
        rel="noreferrer"
        className="group block bg-black text-white"
      >
        <div className={innerClassName}>
          <div>
            <p className="small-title text-3xl md:text-4xl">
              {pickLang(lang, "作品时间线", "Works Timeline")}
            </p>
            <p className="mt-2 text-sm text-white/70">
              {lang === "zh"
                ? "2017–2026 年的作品与展览，在 chunwang.art 上看完整时间线。"
                : "Works and exhibitions, 2017–2026. See the full timeline at chunwang.art."}
            </p>
          </div>
          <span aria-hidden="true" className="text-3xl transition-transform duration-300 group-hover:translate-x-1.5">
            →
          </span>
        </div>
        <div aria-hidden="true" className="relative h-14 overflow-hidden md:h-[4.5rem]">
          <div className="flex h-full w-full">
            {PEEK_IMAGES.map((src) => (
              <img
                key={src}
                src={src}
                alt=""
                loading="lazy"
                className="h-full min-w-0 flex-1 object-cover opacity-40"
              />
            ))}
          </div>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black" />
        </div>
      </a>
    </section>
  );
};

export default WorksTimelineBanner;
