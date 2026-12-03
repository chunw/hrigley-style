import { useLanguage } from "@/contexts/LanguageContext";
import { SITE_URL } from "@/lib/constants";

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
              {lang === "zh" ? "作品时间线" : "Works Timeline"}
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
        {/* A dimmed visual peek strip is added below in a follow-up change. */}
      </a>
    </section>
  );
};

export default WorksTimelineBanner;
