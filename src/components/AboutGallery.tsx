import { pickLang, type Lang } from "@/lib/bilingual";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

/**
 * Studio photo gallery at the bottom of the About page: an overview grid
 * of numbered cells, and clicking a cell opens the photos in a BOOK,
 * the way chunwang.art/photos.html opens hers (her call, 2026-12-06):
 * on wide screens a two-page spread with a spine down the middle and
 * leaves that turn with a 3D flip; on small screens one page at a time,
 * sliding. Each page carries its photo, its caption and its folio
 * number in the corner.
 *
 * Captions are hers to write: a photo's caption renders only once its
 * text exists here, in the current language only, never substituted
 * from the other language. Every caption must state what option the
 * photo shows (print, framed print, framed original, object, video),
 * in both languages (her rule, 2026-12-12).
 */
interface GalleryPhoto {
  src: string;
  /** Instagram post/reel embed URL (…/p/<code>/embed or …/reel/<code>/embed).
   *  When set, the book page embeds the Instagram post instead of the
   *  image; src stays the grid thumbnail. Stories and highlights have no
   *  embeddable permalink, so those use videoSrc instead. */
  instagramEmbedUrl?: string;
  /** Self-hosted video (her own story/highlight videos, which Instagram
   *  will not embed). src is the poster frame and grid thumbnail. */
  videoSrc?: string;
  captionEn: string;
  captionZh: string;
  /** When the photo shows her wearing a shop product, the caption says so
   *  and links straight to that product (her call, 2026-12-03). */
  wearing?: { path: string; nameEn: string; nameZh: string };
  /** When set, the caption text itself is a link to this path (used when a
   *  photo of a product, rather than of her wearing it, points back to the
   *  product page). */
  captionLink?: string;
  /** When a photo shows two framed works, the caption names both and
   *  each title links to its own listing; only the titles are links,
   *  never the whole image (her call, 2026-12-18). captionEn/Zh hold
   *  the same words as plain text for the overview grid. */
  captionLinks?: {
    prefixEn: string;
    prefixZh: string;
    joinerEn: string;
    joinerZh: string;
    suffixEn: string;
    suffixZh: string;
    links: { path: string; nameEn: string; nameZh: string }[];
  };
  /** Optional plain-text lead-in before a linked caption: the lead-in
   *  renders as text, only the caption itself stays the link. */
  captionPrefixEn?: string;
  captionPrefixZh?: string;
}

const PHOTOS: GalleryPhoto[] = [
  {
    // Her photo (2026-12-12): Chun holding the Breakfast Residuals No. 1
    // framed original with its certificate of authenticity, put at the
    // front of the gallery as the newest photo. The caption states the
    // option shown, framed original with certificate, linking to its page.
    src: "/about/gallery-holding-breakfast-no1-20261212.webp",
    captionEn:
      "Breakfast Residuals No. 1, framed original with certificate of authenticity",
    captionZh: "早餐残留 其一，装框原作和真品证书",
    captionLink: "/watercolors/1",
  },
  {
    // Her photo (2026-12-12): Chun holding the Breakfast Residuals No. 2
    // framed original with its certificate of authenticity, second in
    // the gallery after the No. 1 holding photo. The caption states the
    // option shown, framed original with certificate, linking to its page.
    src: "/about/gallery-holding-breakfast-no2-20261212.webp",
    captionEn:
      "Breakfast Residuals No. 2: Three Pieces of Fermented Tofu, framed original with certificate of authenticity",
    captionZh: "早餐残留 其二：三块腐乳，装框原作和真品证书",
    captionLink: "/watercolors/7",
  },
  {
    // A framed original, first in the gallery from 2026-12-07 (her call)
    // until the two holding photos took the front slots on 2026-12-12:
    // the Breakfast Residuals No. 1 original in its white frame on the
    // wall, the straight-on shot from that work's own photo set. The
    // caption is the work's title, linking to its page, same as the
    // framed No. 2 photo further down.
    src: "/about/gallery-framed-original-20261207.webp",
    captionEn: "Breakfast Residuals No. 1, framed original",
    captionZh: "早餐残留 其一，装框原作",
    captionLink: "/watercolors/1",
  },
  {
    // Folio 4: Breakfast Residuals No. 3 framed giclee print with
    // its certificate on the magenta cloth. Her call 2026-12-18:
    // this photo replaces the earlier framed print photo of the
    // same scene everywhere it appeared; caption per her
    // correction the same day, framed giclee print.
    src: "/about/gallery-framed-residuals-20261218.webp",
    captionEn: "Breakfast Residuals No. 3, framed giclée print",
    captionZh: "早餐残留 其三，装框微喷",
    captionLink: "/watercolors/3",
  },
  {
    // Her photo (2026-12-06): 4x6 prints from the studio in their sleeves,
    // the Boxes for Meaningless Work card standing behind them. Her
    // caption; the Chinese is Beignet's rendering, pending her review.
    // A mixed shot, so no product link.
    src: "/about/gallery-prints-20261206.webp",
    captionEn: "4x6 fine art prints from the studio",
    captionZh: "来自工作室的 4×6 艺术微喷",
  },
  {
    // Her Instagram photo of the print packets laid out (post DajZx1gjrav,
    // first image), put first in the gallery on her call (2026-12-04).
    // Her caption (2026-12-07), verbatim; the Chinese is Beignet's
    // rendering, pending her review. It was the right page of the book's
    // opening spread until 2026-12-07, when the framed original took
    // the first slot and this photo moved to third.
    src: "/about/gallery-2026-12-04.webp",
    captionEn: "9x12 fine art prints and framed prints from the studio",
    captionZh: "来自工作室的 9×12 艺术微喷和装框艺术微喷",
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
    src: "/about/gallery-1.jpg",
    captionEn: "Fresh out of the oven: hand sculpted polymer clay pieces for Slightly Useful Objects.",
    captionZh: "刚烤好的手工捏塑软陶物件，微用之物系列。",
  },
  {
    src: "/about/gallery-2.jpg",
    captionEn: "Fresh out of the oven: hand sculpted polymer clay pieces for Slightly Useful Objects.",
    captionZh: "刚烤好的手工捏塑软陶物件，微用之物系列。",
  },
  {
    // This photo shows her clay earring, not the hotdog clip (her
    // correction, 2026-12-08): a plain caption, no product link. The
    // Chinese is Beignet's rendering, pending her review.
    src: "/about/gallery-3.webp",
    captionEn: "Wearing an original clay earring design",
    captionZh: "戴着原创黏土耳环",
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
    // 2026-12-08 she added a lead-in: "Hand sculpted clay pendant of the"
    // before the linked name (her spelling "pandent" landed as "pendant").
    // The Chinese lead-in is Beignet's rendering, pending her review.
    src: "/about/gallery-6.webp",
    captionEn: "Spiked Strawberry Shortcake Choker",
    captionZh: "尖钉草莓奶油蛋糕挂坠项圈",
    captionPrefixEn: "Hand sculpted clay pendant of the",
    captionPrefixZh: "手工捏塑的黏土吊坠：",
    captionLink: "/product/spiked-strawberry-shortcake-choker",
  },
  {
    // Her Instagram highlight video (2026-09-12): Slightly Useful Objects
    // in the making, inspiration beside result. Highlights have no
    // embeddable permalink, so the video is hosted here and the caption
    // links back to the highlight. Her caption; the Chinese is
    // Beignet's rendering, pending her review.
    src: "/about/gallery-suo-making-20260912-poster.webp",
    videoSrc: "/about/gallery-suo-making-20260912.mp4",
    captionEn: "Slightly Useful Objects in the making.",
    captionZh: "微用之物，制作中。",
    captionLink:
      "https://www.instagram.com/s/aGlnaGxpZ2h0OjE3OTM3NjA5NzY4MjczMjk4?story_media_id=3984857551321577884",
  },
  {
    // Her Instagram story screenshot announcing the series (2026-09-12),
    // blurred screenshot border cropped off the top and sides, her story
    // text kept whole. Caption polished with her and chosen by her
    // (2026-12-11, version 1); the Chinese is the rendering she picked.
    src: "/about/gallery-suo-debut-20260912.webp",
    captionEn: "Slightly Useful Objects debuted on September 12, 2026.",
    captionZh: "微用之物于 2026 年 9 月 12 日首发。",
  },
  {
    // Her photo (2026-12-14): the After Hours Altar candlestick on the
    // red-cloth dinner table, added at the end of the gallery. The
    // caption states the option shown, original ceramic object, sold,
    // linking to its page; the Chinese is a draft pending her review.
    src: "/about/gallery-after-hours-altar-20261214.webp",
    captionEn: "Leaky Boundaries: After Hours Altar, original ceramic object, sold. Handbuilt and glazed - I kept it intentionally structural and uneven, so you can still see the pinched coils where the dark blue glaze pools thick.",
    captionZh: "渗漏的边界：下班后的祭坛，陶瓷原作物件，已售出。手工成型、上釉，我有意保留了它的结构感和不规整，所以你还能看到手工捏制的盘条痕迹，深蓝色的釉在那里厚厚地堆积。",
    captionLink: "/product/mixology-planter-4",
  },
  {
    // Her original photo (2026-12-17), added at the end of the gallery
    // on her call: unfired clay pieces in the studio. No product link,
    // the pieces are works in progress with no listing. Caption given
    // with the photo; the Chinese is a draft pending her review.
    src: "/about/gallery-clay-before-firing-20261217.webp",
    captionEn: "In the studio, unfired clay pieces before firing.",
    captionZh: "工作室里，烧陶之前的白胚。",
  },
  {
    // Her photo (2026-12-18), added at the end of the gallery on her
    // call: two framed originals in light wood floating frames on a
    // wood block, Still Things #8 in front and Lunch Residuals No. 1
    // behind it (matched to the listing artwork). Her caption call:
    // the caption is about the framed originals and links to both
    // listings; the Chinese is a draft pending her review.
    src: "/about/gallery-framed-originals-20261218.webp",
    captionEn: "Framed originals: Still Things #8 and Lunch Residuals No. 1.",
    captionZh: "装框原作：静物 其八与午餐残留 其一。",
    captionLinks: {
      prefixEn: "Framed originals: ",
      prefixZh: "装框原作：",
      joinerEn: " and ",
      joinerZh: "与",
      suffixEn: ".",
      suffixZh: "。",
      links: [
        { path: "/watercolors/14", nameEn: "Still Things #8", nameZh: "静物 其八" },
        { path: "/watercolors/54", nameEn: "Lunch Residuals No. 1", nameZh: "午餐残留 其一" },
      ],
    },
  },
  {
    // Her photo (2026-12-18), added at the end of the gallery on her
    // call: the two Black Mirror oil paintings on easels, painted in
    // Palo Alto. Caption links to the set listing; the Chinese is a
    // draft pending her review.
    src: "/about/gallery-black-mirrors-easels-20261218.webp",
    captionEn: "Black Mirrors oil paintings, made in Palo Alto, on easels.",
    captionZh: "黑镜油画，作于帕洛阿尔托，置于画架。",
    captionLinks: {
      prefixEn: "",
      prefixZh: "",
      joinerEn: "",
      joinerZh: "",
      suffixEn: " oil paintings, made in Palo Alto, on easels.",
      suffixZh: "油画，作于帕洛阿尔托，置于画架。",
      links: [{ path: "/product/black-mirrors", nameEn: "Black Mirrors", nameZh: "黑镜" }],
    },
  },
  {
    // Her photo (2026-12-19), added at the end of the gallery on her
    // call: Slightly Useful Objects on display in the studio, toaster
    // necklace, boxed bacon and egg cursor clip, cake clip and hotdog
    // clip on a tray with the series sign behind. Invisible watermark
    // SHOP P5JU4ES1, 1117x1600. No product link; the Chinese caption
    // is a draft pending her review.
    src: "/about/gallery-suo-display-20261219-wm.jpg",
    captionEn: "Slightly Useful Objects, objects on display in the studio.",
    captionZh: "微用之物，工作室陈列的物件。",
  },
  {
    // Her photo (2026-12-12): the Breakfast Residuals No. 1 framed
    // original on the wall with its exhibition label. It stood as the
    // large photo above the gallery until her call on 2026-12-19 to
    // move it into the studio gallery; the product listing keeps the
    // same photo. Caption and link carried over from the large photo.
    src: "/about/gallery-breakfast-residuals-wall-20261212-wm-20261219.jpg",
    captionEn: "Breakfast Residuals No. 1, framed original",
    captionZh: "早餐残留 其一，装框原作",
    captionLink: "/watercolors/1",
  },
  {
    // Her photo (2026-12-19), added at the very bottom of the gallery
    // on her call: Chun in a white shirt holding a framed Residuals
    // original with its certificate, books hung diagonally on the wall
    // behind her. Invisible watermark SHOP MJZCKTLO, 744x1326 (original
    // size, not upscaled). The Chinese caption is a draft pending her
    // review.
    src: "/about/gallery-residuals-framed-certificate-20261219-wm.jpg",
    captionEn: "Residuals, framed original with certificate of authenticity",
    captionZh: "残留系列，装框原作和真品证书",
  },
  {
    // Her photo (2026-12-19), added at the end of the studio gallery on
    // her call: hotdog clip, white hand cursor clip, cake clip and the
    // toaster necklace on the Slightly Useful Object certificate card,
    // pink ground. Invisible watermark SHOP UOVFL6X6, 720x760 (original
    // size, not upscaled). The Chinese caption is a draft pending her
    // review.
    src: "/about/gallery-suo-certificate-pink-20261219-wm.jpg",
    captionEn: "Slightly Useful Objects, hotdog clip, cursor clip, cake clip and toaster necklace on the certificate card.",
    captionZh: "微用之物，热狗发夹、光标发夹、蛋糕发夹和面包机项链在证书卡上。",
  },
  {
    // Her call (2026-12-20): the last photo in the Cursor Hair Clip
    // listing gallery, added at the end of the studio gallery. Same
    // invisible-watermark SHOP file as the listing (5UX4DRTR,
    // 720x900), not re-watermarked. The Chinese caption is a draft
    // pending her review.
    src: "/about/gallery-cursor-hair-clip-tray-20261220-wm.jpg",
    captionEn: "Cursor Hair Clip and Toaster Necklace, objects on the certificate card on a tray.",
    captionZh: "光标发夹和面包机项链，物件，证书卡放在托盘上。",
    captionLinks: {
      prefixEn: "",
      prefixZh: "",
      joinerEn: " and ",
      joinerZh: "和",
      suffixEn: ", objects on the certificate card on a tray.",
      suffixZh: "，物件，证书卡放在托盘上。",
      links: [
        { path: "/product/cursor-hair-clip", nameEn: "Cursor Hair Clip", nameZh: "光标发夹" },
        { path: "/product/toaster-necklace", nameEn: "Toaster Necklace", nameZh: "面包机项链" },
      ],
    },
  },
];

const LEAVES = Math.ceil(PHOTOS.length / 2);
const MAX_SPREAD = LEAVES - 1;
const FLIP_MS = 850;

/** One photo's caption, in the current language only (existing rules:
 *  a wearing photo names and links the product; a captionLink photo's
 *  caption text is itself the link; otherwise plain text). */
const Caption = ({ photo, lang }: { photo: GalleryPhoto; lang: Lang }) => {
  const caption = (pickLang(lang, photo.captionZh, photo.captionEn)).trim();
  const prefix = (pickLang(lang, photo.captionPrefixZh, photo.captionPrefixEn))?.trim();
  if (photo.wearing) {
    return (
      <div className="font-body pointer-events-auto max-w-[24rem] text-left text-[0.64rem] font-normal leading-[1.55] tracking-normal text-neutral-600">
        {pickLang(lang, (
          <>
            Chun Wang 戴着
            <a href={photo.wearing.path} className="no-underline transition-colors duration-300 hover:text-neutral-900">
              {photo.wearing.nameZh}
            </a>
          </>
        ), (
          <>
            Chun Wang wearing the{" "}
            <a href={photo.wearing.path} className="no-underline transition-colors duration-300 hover:text-neutral-900">
              {photo.wearing.nameEn}
            </a>
          </>
        ))}
      </div>
    );
  }
  if (!caption) return null;
  if (photo.captionLinks) {
    const cl = photo.captionLinks;
    const line = (l: "zh" | "en") => (
      <>
        {l === "zh" ? cl.prefixZh : cl.prefixEn}
        {cl.links.map((link, i) => (
          <span key={link.path}>
            {i > 0 ? (l === "zh" ? cl.joinerZh : cl.joinerEn) : null}
            <a href={link.path} className="no-underline transition-colors duration-300 hover:text-neutral-900">
              {l === "zh" ? link.nameZh : link.nameEn}
            </a>
          </span>
        ))}
        {l === "zh" ? cl.suffixZh : cl.suffixEn}
      </>
    );
    return (
      <div className="font-body pointer-events-auto max-w-[24rem] text-left text-[0.64rem] font-normal leading-[1.55] tracking-normal text-neutral-600">
        {lang === "bi" ? (
          <>
            {line("zh")}
            <br />
            {line("en")}
          </>
        ) : (
          line(lang)
        )}
      </div>
    );
  }
  return (
    <div className="font-body pointer-events-auto max-w-[24rem] text-left text-[0.64rem] font-normal leading-[1.55] tracking-normal text-neutral-600">
      {photo.captionLink ? (
        <>
          {prefix ? (
            <>
              {prefix}
              {/[：:]$/.test(prefix) ? "" : " "}
            </>
          ) : null}
          <a href={photo.captionLink} className="no-underline transition-colors duration-300 hover:text-neutral-900">
            {caption}
          </a>
        </>
      ) : (
        caption
      )}
    </div>
  );
};

/** The content of one book page: photo centred, plate number and
 *  caption along the bottom. No folio: the plate number beside the
 *  caption is the only number on the page (museum catalogue style,
 *  her 2026-12-18 note on the duplicate 7 / 07). */
const PageFace = ({
  index,
  side,
  lang,
}: {
  index: number;
  side: "left" | "right";
  lang: Lang;
}) => {
  const photo = PHOTOS[index];
  return (
    <div className="absolute inset-0 flex flex-col overflow-hidden bg-white px-10 pb-16 pt-14 sm:px-16 sm:pt-16">
      {photo && (
        <>
          {/* Photo takes all height left after the caption, so vertical
              photos fill the page instead of floating small in the
              middle with wide cream margins (her 2026-12-12 note). */}
          <div className="flex min-h-0 w-full flex-1 items-center justify-center">
            {photo.instagramEmbedUrl ? (
              <iframe
                src={photo.instagramEmbedUrl}
                title={pickLang(lang, photo.captionZh, photo.captionEn)}
                loading="lazy"
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
                className="block h-full w-full max-w-[420px] border-0 bg-white"
              />
            ) : photo.videoSrc ? (
              <video
                src={photo.videoSrc}
                poster={photo.src}
                controls
                playsInline
                preload="none"
                className="block max-h-full max-w-full object-contain"
              />
            ) : (
              <img
                src={photo.src}
                alt=""
                className="block max-h-full max-w-full object-contain"
              />
            )}
          </div>
          <div className="mt-6 flex shrink-0 items-baseline gap-4">
            <span className="font-body shrink-0 text-[0.64rem] font-normal text-neutral-400">
              {index + 1}
            </span>
            <Caption photo={photo} lang={lang} />
          </div>
        </>
      )}
    </div>
  );
};

const AboutGallery = () => {
  const { t, lang } = useLanguage();
  const zh = lang === "zh";
  const [openAt, setOpenAt] = useState<number | null>(null);
  const [spread, setSpread] = useState(0);
  const [page, setPage] = useState(0);
  const [flipping, setFlipping] = useState<number | null>(null);
  const flipTimer = useRef<number | null>(null);

  const close = useCallback(() => setOpenAt(null), []);

  const openPhoto = useCallback((i: number) => {
    setOpenAt(i);
    setPage(i);
    setSpread(Math.floor(i / 2));
    setFlipping(null);
  }, []);

  const stepSpread = useCallback(
    (delta: number) => {
      const ns = Math.min(MAX_SPREAD, Math.max(0, spread + delta));
      if (ns === spread) return;
      setFlipping(delta > 0 ? spread : ns);
      setSpread(ns);
      setPage(delta > 0 ? Math.min(2 * ns, PHOTOS.length - 1) : Math.min(2 * ns + 1, PHOTOS.length - 1));
      if (flipTimer.current) window.clearTimeout(flipTimer.current);
      flipTimer.current = window.setTimeout(() => setFlipping(null), FLIP_MS + 40);
    },
    [spread]
  );

  const stepPage = useCallback(
    (delta: number) => {
      const np = Math.min(PHOTOS.length - 1, Math.max(0, page + delta));
      if (np === page) return;
      setPage(np);
      setSpread(Math.floor(np / 2));
    },
    [page]
  );

  /** Arrows and keys: one photo at a time on small screens, one spread
   *  at a time on wide ones (decided at press time, like the layout). */
  const step = useCallback(
    (delta: number) => {
      if (window.innerWidth < 768) stepPage(delta);
      else stepSpread(delta);
    },
    [stepPage, stepSpread]
  );

  useEffect(() => {
    if (openAt === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openAt, close, step]);

  const leftIndex = 2 * spread;
  const rightIndex = 2 * spread + 1;

  return (
    <div>
      <div className="mb-12 flex items-baseline justify-between gap-6 border-t border-white/15 pt-6">
        <h2 className="font-body text-base font-normal tracking-normal text-white">
          {t.about.galleryLabel}
        </h2>
        <p className="font-body shrink-0 text-[0.64rem] font-normal text-white/40">
          {t.about.galleryHint}
        </p>
      </div>
      <div className="grid grid-cols-2 gap-x-8 gap-y-12 sm:grid-cols-3 lg:grid-cols-4">
        {PHOTOS.map((photo, i) => (
          <button
            key={photo.src}
            type="button"
            onClick={() => openPhoto(i)}
            className="group text-left focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-8 focus-visible:outline-white/60"
          >
            <span className="relative flex aspect-[4/5] items-end justify-center">
              {(photo.videoSrc || photo.instagramEmbedUrl) && (
                <span className="absolute bottom-3 right-3 z-10 flex h-7 w-7 items-center justify-center rounded-full border border-white/25 bg-black/35 text-white backdrop-blur-sm">
                  <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                </span>
              )}
              <img
                src={photo.src}
                alt=""
                loading="lazy"
                className="block max-h-full max-w-full object-contain transition duration-500 ease-out group-hover:opacity-85 motion-reduce:transition-none"
              />
            </span>
            <span className="mt-4 flex items-baseline gap-3">
              <span className="font-body shrink-0 text-[0.64rem] font-normal text-white/35">{i + 1}</span>
              <span className="font-body line-clamp-2 text-left text-[0.64rem] font-normal leading-[1.55] text-white/50">
                {pickLang(lang, photo.captionZh, photo.captionEn)}
              </span>
            </span>
          </button>
        ))}
      </div>

      {openAt !== null && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black p-4 sm:p-8"
          onClick={close}
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="absolute right-5 top-5 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-[#ffffff40] text-[#ffffff99] transition hover:border-[#ffffff99] hover:text-[#ffffff]"
          >
            <X className="h-4 w-4" strokeWidth={1.25} aria-hidden="true" />
          </button>

          <button
            type="button"
            aria-label="Previous"
            onClick={(e) => {
              e.stopPropagation();
              step(-1);
            }}
            className="absolute left-4 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#ffffff40] text-[#ffffff99] transition hover:border-[#ffffff99] hover:text-[#ffffff]"
          >
            <ChevronLeft className="h-5 w-5" strokeWidth={1.25} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Next"
            onClick={(e) => {
              e.stopPropagation();
              step(1);
            }}
            className="absolute right-4 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#ffffff40] text-[#ffffff99] transition hover:border-[#ffffff99] hover:text-[#ffffff]"
          >
            <ChevronRight className="h-5 w-5" strokeWidth={1.25} aria-hidden="true" />
          </button>

          {/* Spread (wide screens): two paper pages, a spine down the
              middle, and leaves that turn around the spine. */}
          <div
            className="relative hidden md:block"
            style={{ width: "min(1120px, 92vw)", height: "min(82vh, 780px)", perspective: "2400px" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="absolute left-0 top-0 h-full w-1/2 overflow-hidden bg-white">
              <PageFace index={0} side="left" lang={lang} />
            </div>
            <div className="absolute right-0 top-0 h-full w-1/2 bg-white" />
            {Array.from({ length: LEAVES }, (_, k) => {
              const flipped = k < spread;
              const z = flipping === k ? 999 : flipped ? k + 1 : 2 * LEAVES - k;
              return (
                <div
                  key={k}
                  className="absolute right-0 top-0 h-full w-1/2"
                  style={{
                    transformStyle: "preserve-3d",
                    transformOrigin: "left center",
                    transform: flipped ? "rotateY(-180deg)" : "rotateY(0deg)",
                    transition: `transform ${FLIP_MS}ms cubic-bezier(0.3, 0.55, 0.3, 1)`,
                    zIndex: z,
                  }}
                >
                  <div
                    className="absolute inset-0"
                    style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}
                  >
                    <PageFace index={2 * k + 1} side="right" lang={lang} />
                  </div>
                  <div
                    className="absolute inset-0"
                    style={{
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                      transform: "rotateY(180deg)",
                    }}
                  >
                    <PageFace index={2 * k + 2} side="left" lang={lang} />
                  </div>
                </div>
              );
            })}
            <div className="pointer-events-none absolute left-1/2 top-0 z-[90] h-full w-px bg-neutral-900/10" />
          </div>

          {/* Single page (small screens): one page at a time, sliding. */}
          <div
            className="relative md:hidden"
            style={{ width: "min(94vw, 560px)", height: "min(78vh, 700px)" }}
            onClick={(e) => e.stopPropagation()}
          >
            {PHOTOS.map((photo, i) => (
              <div
                key={photo.src}
                className="absolute inset-0 overflow-hidden bg-white"
                style={{
                  opacity: i === page ? 1 : 0,
                  transform: i === page ? "translateX(0)" : i < page ? "translateX(-26px)" : "translateX(26px)",
                  transition: "opacity 0.45s ease, transform 0.45s ease",
                  pointerEvents: i === page ? "auto" : "none",
                }}
              >
                <PageFace index={i} side="right" lang={lang} />
              </div>
            ))}
          </div>

          <div className="font-body mt-6 text-[0.64rem] font-normal text-[#ffffff80]">
            <span className="hidden md:inline">
              {`${leftIndex + 1} `}
              {rightIndex < PHOTOS.length ? `${rightIndex + 1} ` : ""}/ {PHOTOS.length}
            </span>
            <span className="md:hidden">
              {page + 1} / {PHOTOS.length}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default AboutGallery;
