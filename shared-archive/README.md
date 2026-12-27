# Shared archive (generated, do not edit copies)

One source for the shop (chunwangshop.com, subset with prices) and the
official archive (chunwang.art/portfolio, no prices).

- Canonical generator: `~/workspace/shared-archive/build.py` locally;
  mirrored at `shared-archive/build.py` in the shop repo.
- Data source: shop `src/lib/{remains,21spirit,photography}.ts` plus the
  personal-site watercolor captions. Add or rename a work in the shop
  data first, then rerun the generator.
- Style source: shop `src/index.css` (tokens, .theme-dark, home-section,
  home-tile blocks are extracted verbatim into archive.css).
- Rerun: `python3 ~/workspace/shared-archive/build.py`, then push the
  regenerated `shared-archive/` copies to both repos and the generated
  personal pages (portfolio.html, portfolio-<series>.html) to chunwangart.
- Exhibitions Map lives in the Index view (Exhibitions tab); its data
  is embedded in the generator (moved from timeline.html 2026-12-27).
- Theme/language contract shared with the shop: localStorage `cw-theme`
  (default dark, `.theme-dark` on <html>), `cw-lang` en/zh/bi, `?lang=`.
