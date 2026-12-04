// Shared header row for catalog grid cards (photography, watercolors):
// work code on the left, series name on the right, pink star next to the
// code for highlighted works.
//
// Layout contract: the row always keeps a real gap between the two sides.
// The code block never shrinks and never wraps, so the star stays on the
// code's line; the series name gets whatever space remains (min-w-0) and
// wraps inside its own box, right-aligned. Long series names on narrow
// (mobile two-column) cards therefore stack neatly instead of squeezing
// against the code or pushing the star onto the text lines.
export const CatalogCardHeader = ({
  code,
  highlighted,
  seriesName,
}: {
  code: string;
  highlighted?: boolean;
  seriesName?: string;
}) => (
  <div className="flex items-start gap-3 mb-2">
    <span className="flex items-center gap-1 shrink-0 whitespace-nowrap text-xs leading-5">
      {code}
      {highlighted && (
        <span className="text-base leading-none" style={{ color: "rgb(244, 114, 182)" }}>
          ★
        </span>
      )}
    </span>
    {seriesName && (
      <span className="flex-1 min-w-0 text-right text-[10px] uppercase tracking-widest leading-5 text-muted-foreground">
        {seriesName}
      </span>
    )}
  </div>
);

export default CatalogCardHeader;
