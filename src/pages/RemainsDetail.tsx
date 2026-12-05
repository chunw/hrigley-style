import { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation, Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { remainsWorks } from "@/lib/remains";
import { withInches } from "@/lib/dimensions";
import { studioCardPayLink, PRINT_9X12_PAYLINK } from "@/lib/watercolors";
import { buyableNavigableItems, remainsCatalogNavigableItems } from "@/hooks/useProducts";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { ZoomableImage } from "@/components/ZoomableImage";
import { toast } from "sonner";
import { usePageMeta } from "@/hooks/usePageMeta";
import { buildArtworkJsonLd } from "@/lib/seo";
import { catalogMeta } from "@/lib/remains";
import { SeriesLine } from "@/components/SeriesLine";
import { RoomPreviewLink } from "@/components/RoomPreviewLink";
import ArtworkPurchase from "@/components/ArtworkPurchase";
import { Badge } from "@/components/ui/badge";

const INQUIRY_EMAIL = "chunwang.me@gmail.com";
const MAX_DETAIL_IMAGES = 20;

const RemainsDetail = () => {
  const { t, lang } = useLanguage();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [images, setImages] = useState<string[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const work = id ? remainsWorks.find((w) => w.id === id) : undefined;
  const paddedId = id?.padStart(2, "0") ?? "";

  usePageMeta({
    title: work ? work.title : "Remains",
    description: work?.description || catalogMeta.description,
    image: work ? `/remains/${paddedId}/main.jpg` : undefined,
    path: `/remains/${id ?? ""}`,
    type: "product",
    jsonLd: work
      ? buildArtworkJsonLd({
          title: work.title,
          medium: work.medium ?? catalogMeta.medium,
          year: work.year,
          image: `/remains/${paddedId}/main.jpg`,
          description: work.description || catalogMeta.description,
          price: work.price,
        })
      : undefined,
  });

  useEffect(() => {
    if (!paddedId) return;
    setSelectedIndex(0);

    const candidates = [
      `/remains/${paddedId}/main.jpg`,
      ...Array.from({ length: MAX_DETAIL_IMAGES }, (_, i) => `/remains/${paddedId}/${i + 1}.jpg`),
    ];

    Promise.all(
      candidates.map(
        (src) =>
          new Promise<string | null>((resolve) => {
            const img = new Image();
            img.onload = () => resolve(src);
            img.onerror = () => resolve(null);
            img.src = src;
          })
      )
    ).then((results) => setImages(results.filter(Boolean) as string[]));
  }, [paddedId]);

  if (!work) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex items-center justify-center min-h-[60vh]">
          <p className="handwritten text-muted-foreground">{t.watercolor.notFound}</p>
        </div>
        <Footer />
      </div>
    );
  }

  const currentImage = images[selectedIndex] ?? null;

  const handleInquire = () => {
    navigator.clipboard.writeText(INQUIRY_EMAIL).then(() => {
      toast(lang === "zh" ? "邮箱已复制到剪贴板" : "Email copied to clipboard", { description: INQUIRY_EMAIL });
    });
  };

  // Prev/next follows the catalog list only when the visitor arrived from
  // the catalog; otherwise it cycles the buyable works only.
  const fromCatalog =
    (location.state as { navFrom?: string } | null)?.navFrom === "catalog";
  const navItems = fromCatalog ? remainsCatalogNavigableItems : buyableNavigableItems;
  const prevLabel = fromCatalog
    ? lang === "zh"
      ? `上一件 · ${catalogMeta.zh}目录`
      : `Previous · ${catalogMeta.en} catalog`
    : lang === "zh"
      ? "上一件"
      : "Previous";
  const nextLabel = fromCatalog
    ? lang === "zh"
      ? `下一件 · ${catalogMeta.zh}目录`
      : `Next · ${catalogMeta.en} catalog`
    : lang === "zh"
      ? "下一件"
      : "Next";
  const currentIndex = navItems.findIndex(
    (item) => item.type === "remains" && item.id === work.id
  );
  const prevItem = currentIndex > 0 ? navItems[currentIndex - 1] : undefined;
  const nextItem = currentIndex >= 0 && currentIndex < navItems.length - 1
    ? navItems[currentIndex + 1]
    : undefined;

  const title = lang === "zh" ? work.titleZh : work.title;

  const detailChips: { en: string; zh: string }[] = [{ en: "Fine Art Prints", zh: "版画 · 限量版号" }];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        {(prevItem || nextItem) && (
          <div className="flex items-center gap-3 mt-4 mb-10">
            {prevItem && (
              <button
                type="button"
                onClick={() => navigate(prevItem.path, { state: location.state })}
                className={`prev-next-btn inline-flex items-center gap-2 px-3 py-2 text-xs text-muted-foreground hover:text-foreground transition-colors${fromCatalog ? " border border-foreground/30 rounded-full" : ""}`}
              >
                <ArrowLeft className="h-4 w-4" />
                {prevLabel}
              </button>
            )}
            {nextItem && (
              <button
                type="button"
                onClick={() => navigate(nextItem.path, { state: location.state })}
                className={`prev-next-btn inline-flex items-center gap-2 px-3 py-2 text-xs text-muted-foreground hover:text-foreground transition-colors${fromCatalog ? " border border-foreground/30 rounded-full" : ""}`}
              >
                {nextLabel}
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          <div className="space-y-3">
            {currentImage ? (
              <ZoomableImage
                src={currentImage}
                alt={work.title}
                imgClassName="w-full h-auto"
                images={images}
                startIndex={selectedIndex}
                onNavigate={setSelectedIndex}
              />
            ) : (
              <div className="aspect-[8.5/11] bg-secondary flex items-center justify-center">
                <span className="text-xs text-muted-foreground/40 uppercase tracking-widest">
                  No image
                </span>
              </div>
            )}

            {images.length > 1 && (
              <div className="flex gap-2 flex-wrap">
                {images.map((src, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedIndex(i)}
                    className={`w-24 h-24 flex-shrink-0 overflow-hidden transition-all ${
                      selectedIndex === i ? "ring-2 ring-primary" : "opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img src={src} alt={`view ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-8">
            <div>
              <p className="text-xs tracking-widest text-muted-foreground uppercase mb-2">
                Remains {paddedId}
              </p>
              <h1 className="shop-title product-title text-4xl leading-none">{title}</h1>
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              {detailChips.map((chip) => (
                <Link key={chip.en} to={`/?category=${encodeURIComponent(chip.en)}`}>
                  <Badge variant="outline" className="rounded-none font-helvetica text-[11px] uppercase tracking-[0.1em] border-foreground/30 text-muted-foreground hover:border-foreground hover:text-foreground cursor-pointer transition-colors">
                    {lang === "zh" ? chip.zh : chip.en}
                  </Badge>
                </Link>
              ))}
            </div>

            {(lang === "zh" ? work.descriptionZh : work.description) && (
              <p
                className="description-html text-sm text-muted-foreground leading-relaxed"
                dangerouslySetInnerHTML={{ __html: (lang === "zh" ? work.descriptionZh : work.description) ?? "" }}
              />
            )}

            <div className={`space-y-1 text-muted-foreground ${lang === "zh" ? "text-sm" : "text-xs"}`}>
              {(lang === "zh" ? work.mediumZh : work.medium) && (
                <p>{lang === "zh" ? work.mediumZh : work.medium}</p>
              )}
              {(lang === "zh" ? work.dimensionsZh : work.dimensions) && (
                <p>{withInches(lang === "zh" ? work.dimensionsZh : work.dimensions, lang)}</p>
              )}
              {work.year && <p>{work.year}</p>}
              <SeriesLine nameEn={catalogMeta.en} nameZh={catalogMeta.zh} path="/remains-catalog" />
              {/* Individual Remains prints are not room records of their
                  own; they hang in the room as the print packet's pieces,
                  so the preview link preselects the packet. */}
              <RoomPreviewLink recordId="remains-fine-art-print-packet" />
              {(lang === "zh" ? work.figurineZh : work.figurineEn) && (
                <p>{lang === "zh" ? work.figurineZh : work.figurineEn}</p>
              )}
              <p>{withInches(lang === "zh" ? "现提供10 × 15 厘米精细艺术哑光纸印刷品" : `Available as 10 × 15 cm fine art matte paper print`, lang)}</p>
            </div>

            <ArtworkPurchase
              baseId={`remains-${work.id}`}
              title={work.title}
              imageUrl={`/remains/${paddedId}/main.jpg`}
              options={[
                {
                  key: "print-4x6",
                  labelEn: '10 × 15 cm (4 × 6 in) fine art print',
                  labelZh: "10 × 15 厘米（4 × 6 英寸）艺术微喷印刷品",
                  price: work.price ?? 4,
                },
              ]}
            />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default RemainsDetail;
