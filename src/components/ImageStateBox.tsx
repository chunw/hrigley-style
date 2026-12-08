import { Loader2 } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

/**
 * What an image area shows before, or instead of, the image itself:
 * a quiet spinner while the image is still loading, and the "no
 * image" label only once loading has finished and there is genuinely
 * nothing to show. Shared by the detail galleries, so a slow load can
 * never be mistaken for a missing image. The spinner carries no text,
 * so the loading state needs no translation; the empty label reads
 * the existing bilingual noImage string.
 */
export const ImageStateBox = ({
  state,
  className = "aspect-[8.5/11]",
}: {
  state: "loading" | "empty";
  className?: string;
}) => {
  const { t } = useLanguage();
  return (
    <div className={`${className} bg-secondary flex items-center justify-center`}>
      {state === "loading" ? (
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground/40" />
      ) : (
        <span className="text-xs text-muted-foreground/40 uppercase tracking-widest">
          {t.productDetails.noImage}
        </span>
      )}
    </div>
  );
};

export default ImageStateBox;
