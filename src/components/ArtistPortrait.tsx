/**
 * The artist's round portrait (her chun.jpg, the same file the
 * homepage Meet the artist band uses). One shared component so the
 * treatment stays identical everywhere it appears: a small circle,
 * never a framed photo. Sizing lives in index.css (.artist-portrait,
 * grouped with .home-about-media).
 */
const ArtistPortrait = ({ className = "" }: { className?: string }) => (
  <div className={`artist-portrait${className ? ` ${className}` : ""}`}>
    <img
      src="/about/meet-artist-circle-20261204.webp"
      alt=""
      aria-hidden="true"
      loading="lazy"
    />
  </div>
);

export default ArtistPortrait;
