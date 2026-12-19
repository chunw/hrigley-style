/**
 * The artist's round portrait (her chun.jpg, the same file the
 * homepage Meet the artist band uses). One shared component so the
 * treatment stays identical everywhere it appears: a small circle,
 * never a framed photo. Used by the homepage Meet the artist band
 * and the About page bio column. Sizing lives in index.css under
 * .artist-portrait, the one definition both places share.
 */
const ArtistPortrait = ({ className = "" }: { className?: string }) => (
  <div className={`artist-portrait${className ? ` ${className}` : ""}`}>
    <img
      src="/about/meet-artist-circle-20261204-wm-20261219.jpg"
      alt=""
      aria-hidden="true"
      loading="lazy"
    />
  </div>
);

export default ArtistPortrait;
