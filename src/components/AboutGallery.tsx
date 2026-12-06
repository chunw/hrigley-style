import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

/**
 * Studio photo gallery at the bottom of the About page, laid out the way
 * chunwang.art/photos.html lays out its photographs: an overview grid of
 * numbered cells, and clicking a cell opens the photo large on a book
 * page (paper surface, folio number in the corner).
 *
 * Captions are hers to write: a photo's caption renders only once its
 * text exists here, in the current language only, never substituted
 * from the other language.
 */
interface GalleryPhoto {
  src: string;
  captionEn: string;
  captionZh: string;
  /** When the photo shows her wearing a shop product, the caption says so
   *  and links straight to that product (her call, 2026-12-03). */
  wearing?: { path: string; nameEn: string; nameZh: string };
  /** When set, the caption text itself is a link to this path (used when a
   *  photo of a product, rather than of her wearing it, points back to the
   *  product page). */
  captionLink?: string;
}

const PHOTOS: GalleryPhoto[] = [
  {
    // Her photo (2026-12-06) of the framed Oil, Vinegar, Soup print with
    // its Residuals certificate (CW-RESIDUALS-013) on magenta cloth. The
    // caption is the work's title, linking to its page, as she asked.
    src: "/about/gallery-framed-residuals-20261206.webp",
    captionEn: "Oil, Vinegar, Soup",
    captionZh: "油、醋、汤",
    captionLink: "/watercolors/13",
  },
  {
    // Her July 2026 market collage (a phone screenshot she sent 2026-12-04,
    // cleaned here: status bar, date header and black bands cropped off,
    // collage only). Put first as the newest gallery photo. The caption is
    // Beignet's draft, pending her review.
    src: "/about/gallery-market-july-2026-12-04.webp",
    captionEn: "At the market, July 2026.",
    captionZh: "2026 年 7 月，摆摊现场。",
  },
  {
    // Her Instagram photo of the print packets laid out (post DajZx1gjrav,
    // first image), put first in the gallery on her call (2026-12-04).
    // Caption left empty until she writes one, as with the other photos.
    src: "/about/gallery-2026-12-04.webp",
    captionEn: "",
    captionZh: "",
  },
  {
    src: "/about/gallery-1.jpg",
    captionEn: "Fresh out of the oven: polymer clay pieces for Slightly Useful Objects.",
    captionZh: "刚烤好的软陶物件，微用之物系列。",
  },
  {
    src: "/about/gallery-2.jpg",
    captionEn: "Fresh out of the oven: polymer clay pieces for Slightly Useful Objects.",
    captionZh: "刚烤好的软陶物件，微用之物系列。",
  },
  {
    src: "/about/gallery-3.webp",
    captionEn: "",
    captionZh: "",
    wearing: { path: "/product/nyc-hotdog-clip", nameEn: "NYC Hotdog Clip", nameZh: "纽约热狗小夹子" },
  },
  {
    src: "/about/gallery-4.webp",
    captionEn: "",
    captionZh: "",
    wearing: { path: "/product/nyc-hotdog-clip", nameEn: "NYC Hotdog Clip", nameZh: "纽约热狗小夹子" },
  },
  {
    src: "/about/gallery-5.webp",
    captionEn: "",
    captionZh: "",
    wearing: { path: "/product/spiked-strawberry-shortcake-choker", nameEn: "Spiked Strawberry Shortcake Choker", nameZh: "尖钉草莓奶油蛋糕挂坠项圈" },
  },
  {
    // The shortcake four-panel strip, moved here from the choker's product
    // gallery on her call (2026-12-03). Its caption is the product's name,
    // linking back to the product page, as she asked the same evening.
    src: "/about/gallery-6.webp",
    captionEn: "Spiked Strawberry Shortcake Choker",
    captionZh: "尖钉草莓奶油蛋糕挂坠项圈",
    captionLink: "/product/spiked-strawberry-shortcake-choker",
  },
];

const AboutGallery = () => {
  const { t, lang } = useLanguage();
  const zh = lang === "zh";
  const [open, setOpen] = useState<number | null>(null);

  const close = useCallback(() => setOpen(null), []);
  const step = useCallback(
    (delta: number) =>
      setOpen((i) => (i === null ? i : (i + delta + PHOTOS.length) % PHOTOS.length)),
    []
  );

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close, step]);

  const current = open !== null ? PHOTOS[open] : null;
  const caption = current ? (zh ? current.captionZh : current.captionEn).trim() : "";

  return (
    <div>
      <h2 className="small-title mb-7 text-2xl text-white sm:text-3xl">
        {t.about.galleryLabel}
      </h2>
      <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {PHOTOS.map((photo, i) => (
          <button
            key={photo.src}
            type="button"
            onClick={() => setOpen(i)}
            className="rounded-md border border-white/20 bg-white/5 p-[0.7rem] pb-[0.55rem] text-left transition duration-200 hover:-translate-y-[3px] hover:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary motion-reduce:transition-none"
          >
            <span className="flex aspect-[4/3.4] items-center justify-center overflow-hidden">
              <img
                src={photo.src}
                alt=""
                loading="lazy"
                className="block max-h-full max-w-full object-contain"
              />
            </span>
            <span className="mt-[0.55rem] block text-[0.72rem] tracking-[0.14em] text-white/50">
              {i + 1}
            </span>
          </button>
        ))}
      </div>
      <p className="mt-5 text-center text-xs tracking-wide text-white/45">
        {t.about.galleryHint}
      </p>

      {current && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={close}
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="absolute right-4 top-4 p-2 text-white/60 transition-colors hover:text-primary"
          >
            <X className="h-6 w-6" aria-hidden="true" />
          </button>

          {PHOTOS.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous"
                onClick={(e) => {
                  e.stopPropagation();
                  step(-1);
                }}
                className="absolute left-2 top-1/2 z-10 -translate-y-1/2 p-3 text-white/50 transition-colors hover:text-primary"
              >
                <ChevronLeft className="h-8 w-8" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Next"
                onClick={(e) => {
                  e.stopPropagation();
                  step(1);
                }}
                className="absolute right-2 top-1/2 z-10 -translate-y-1/2 p-3 text-white/50 transition-colors hover:text-primary"
              >
                <ChevronRight className="h-8 w-8" aria-hidden="true" />
              </button>
            </>
          )}

          {/* The book page: paper surface, the photo, its caption when
              she has written one, and the folio number in the corner. */}
          <figure
            className="w-full max-w-[min(92vw,560px)] bg-[#f5f2ea] p-5 text-neutral-900 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={current.src}
              alt=""
              className="mx-auto block max-h-[72vh] w-auto max-w-full object-contain"
            />
            {current?.wearing ? (
              <figcaption className="mt-5 text-center text-sm leading-relaxed text-neutral-700">
                {zh ? (
                  <>
                    Chun Wang 戴着
                    <a href={current.wearing.path} className="underline underline-offset-2">
                      {current.wearing.nameZh}
                    </a>
                  </>
                ) : (
                  <>
                    Chun Wang wearing the{" "}
                    <a href={current.wearing.path} className="underline underline-offset-2">
                      {current.wearing.nameEn}
                    </a>
                  </>
                )}
              </figcaption>
            ) : (
              caption &&
              (current.captionLink ? (
                <figcaption className="mt-5 text-center text-sm leading-relaxed text-neutral-700">
                  <a href={current.captionLink} className="underline underline-offset-2">
                    {caption}
                  </a>
                </figcaption>
              ) : (
                <figcaption className="mt-5 text-center text-sm leading-relaxed text-neutral-700">
                  {caption}
                </figcaption>
              ))
            )}
            <div className="mt-4 text-right text-[0.72rem] tracking-[0.14em] text-neutral-500">
              {open !== null ? open + 1 : ""}
            </div>
          </figure>
        </div>
      )}
    </div>
  );
};

export default AboutGallery;
