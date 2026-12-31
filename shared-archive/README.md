# Shared archive (generated, do not edit copies)

One source for the shop (chunwangshop.com, subset with prices) and the
official archive (chunwang.art/portfolio, no prices).

- Canonical generator: `~/workspace/shared-archive/build.py` locally;
  mirrored at `shared-archive/build.py` in the shop repo.
- Data source: shop `src/lib/{remains,21spirit,photography}.ts`, the
  Slightly Useful Objects collection + artwork-level products in shop
  `src/lib/products.ts`, plus the personal-site watercolor captions.
  Add or rename a work in the shop
  data first, then rerun the generator.
- Style source: shop `src/index.css` (tokens, .theme-dark, home-section,
  home-tile blocks are extracted verbatim into archive.css).
- Rerun: `python3 ~/workspace/shared-archive/build.py`, then push the
  regenerated `shared-archive/` copies to both repos and the generated
  personal pages (portfolio.html, portfolio-<series>.html) to chunwangart.
- Index views follow the shop IndexViews: Grid / Map / Timeline
  (default) / Motifs. Timeline is the timeline.html sheet first, shop
  stream graph below it, background following dark/light mode (data and
  renderer + styles reused from assets/timeline-data.js +
  timeline-sheet.js + timeline-sheet.css (same as about page),
  shop links dropped). Map is the shop mind map plus the
  Exhibitions Map below it (data embedded in the generator, moved
  from timeline.html 2026-12-27). Motifs data is shop src/lib/motifIndex.ts verbatim;
  archive works + SUO + the artwork supplement render, pure shop
  products (packets, tote, bookmarks) drop out; the residue motif
  reads Residuals. Featured by SFMOMA is a selection series (tile,
  catalog and Map branch, last like the shop): its works and names
  come from the motifIndex featured-by-sfmoma entry. Every series
  tile cover and hover is read from the shop homeFeatured tile
  settings, never hardcoded in the generator. Tile order is read
  from the shop homeFeatured seriesTiles order too.
- Theme/language contract shared with the shop: localStorage `cw-theme`
  (default dark, `.theme-dark` on <html>), `cw-lang` en/zh/bi, `?lang=`.
