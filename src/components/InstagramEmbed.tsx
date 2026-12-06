import { useEffect } from "react";

/**
 * An Instagram post embedded the official way: the blockquote markup
 * Instagram's own embed code generates, plus its embed.js, which swaps
 * the blockquote for the live post iframe. The plain link inside stays
 * as the fallback if the script cannot load.
 */
const InstagramEmbed = ({ url }: { url: string }) => {
  useEffect(() => {
    const w = window as unknown as {
      instgrm?: { Embeds: { process: () => void } };
    };
    if (w.instgrm) {
      w.instgrm.Embeds.process();
      return;
    }
    const s = document.createElement("script");
    s.src = "https://www.instagram.com/embed.js";
    s.async = true;
    document.body.appendChild(s);
  }, [url]);

  const permalink = `${url}?utm_source=ig_embed&utm_campaign=loading`;
  return (
    <blockquote
      className="instagram-media"
      data-instgrm-permalink={permalink}
      data-instgrm-version="14"
      style={{
        background: "#FFF",
        border: 0,
        borderRadius: 3,
        margin: 1,
        maxWidth: 540,
        padding: 0,
        width: "100%",
      }}
    >
      <a href={permalink} target="_blank" rel="noreferrer">
        View this post on Instagram
      </a>
    </blockquote>
  );
};

export default InstagramEmbed;
