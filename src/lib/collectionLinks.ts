// Shared collection -> catalog page mapping for the shop filter sidebar.
// Every entry under Collections links out to that collection's own catalog
// page instead of filtering the grid in place (owner decision, 2026-12-04).
// Keys are the collection names exactly as they appear in product data
// (see getProductCollections in lib/products). A collection with no entry
// here has no catalog page of its own and keeps the in-place filter
// behaviour, so new collections only need one line here to gain a link.
export const COLLECTION_CATALOG_LINKS: Record<string, string> = {
  "Remains": "/remains-catalog",
  "In the Spirit of the 21st Century": "/21spirit-catalog",
  "Slightly Useful Object": "/slightlyusefulobject",
  "Residuals": "/watercolor-catalog/residuals",
  "Still Things": "/watercolor-catalog/still-things",
  "Notes from the Road": "/watercolor-catalog/notes-from-the-road",
  "Inner Wilderness": "/photography-catalog",
};

export function getCollectionCatalogLink(collection: string): string | undefined {
  return COLLECTION_CATALOG_LINKS[collection];
}
