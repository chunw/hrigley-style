import { useEffect, useState } from "react";

/**
 * Probe candidate image URLs and keep the ones that actually load.
 * Shared by the four detail galleries (watercolors, photography,
 * Remains, 21st Century Spirit), which all probe the same way.
 *
 * `probed` stays false until every candidate has settled, loaded or
 * failed, so a caller can show a loading state while probing and only
 * conclude "no image" once probing finished with nothing found.
 * Before this hook, each gallery rendered its "No image" box for the
 * whole probing window, so a slow load read as a missing image.
 *
 * Dedupe happens here, after probing, never before: an unwatermarked
 * original and its "-wm-20261219" copy are the same picture, and the
 * watermarked copy wins, but only when it actually loaded. Dropping
 * the original on the strength of a guessed watermarked filename
 * loses the picture outright when that copy was renamed or never
 * made (Breakfast Residuals No. 3's cover, 2026-12-20). The winning
 * copy keeps the pair's first place, so a cover stays first.
 */
const WATERMARK_SUFFIX = "-wm-20261219";
const normalized = (src: string) =>
  src.replace(`${WATERMARK_SUFFIX}.jpg`, ".jpg").replace(`${WATERMARK_SUFFIX}.webp`, ".webp");

export const dedupeProbedImages = (loaded: string[]): string[] => {
  const watermarkedByStem = new Map<string, string>();
  for (const src of loaded) {
    if (src.includes(WATERMARK_SUFFIX)) watermarkedByStem.set(normalized(src), src);
  }
  const seen = new Set<string>();
  const images: string[] = [];
  for (const src of loaded) {
    const stem = normalized(src);
    if (seen.has(stem)) continue;
    seen.add(stem);
    images.push(watermarkedByStem.get(stem) ?? src);
  }
  return images;
};

export const useProbedImages = (candidates: string[], depKey: string) => {
  const [images, setImages] = useState<string[]>([]);
  const [probed, setProbed] = useState(false);

  useEffect(() => {
    setImages([]);
    setProbed(false);
    let cancelled = false;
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
    ).then((results) => {
      if (cancelled) return;
      setImages(dedupeProbedImages(results.filter(Boolean) as string[]));
      setProbed(true);
    });
    return () => {
      cancelled = true;
    };
    // The caller rebuilds `candidates` per work and passes the work's
    // own identity as depKey; the candidate list itself is derived
    // from that identity.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [depKey]);

  return { images, probed };
};
