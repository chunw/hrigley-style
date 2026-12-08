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
 */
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
      setImages(results.filter(Boolean) as string[]);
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
