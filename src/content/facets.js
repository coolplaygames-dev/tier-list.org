// Facet pages are a view of one column the board's own wiki publishes, not a
// second editorial pass. This module owns the naming, the URL and the rule for
// whether a facet is substantial enough to be indexed, so the router, the
// sitemap and the renderer cannot disagree about which pages exist.

import { FACETS, facetFor } from "../data/facets.js";

export const FACET_KINDS = [
  {
    kind: "codes",
    label: "Codes",
    noun: "codes",
    path: (slug) => `/tier-list/${slug}/codes`,
    // Five is the point where a codes page is worth opening at all; below it
    // the page is a stub that competes with the wiki it copied from.
    indexable: (facet) => (facet.items || []).length >= 5,
  },
  {
    kind: "class",
    label: "Classes",
    noun: "classes",
    path: (slug) => `/tier-list/${slug}/class`,
    indexable: (facet) => facet.groups.length >= 3 && facet.groups.reduce((sum, group) => sum + group.items.length, 0) >= 12,
  },
  {
    kind: "dps",
    label: "DPS",
    noun: "damage",
    path: (slug) => `/tier-list/${slug}/dps`,
    indexable: (facet) => (facet.rows || []).length >= 10,
  },
];

export const FACET_BY_KIND = new Map(FACET_KINDS.map((entry) => [entry.kind, entry]));

export function facetPath(slug, kind) {
  return `/tier-list/${slug}/${kind}`;
}

export function facetEntry(slug, kind) {
  const spec = FACET_BY_KIND.get(kind || "codes");
  if (!spec) return null;
  const facet = facetFor(slug, spec.kind);
  if (!facet) return null;
  return { spec, facet, indexable: spec.indexable(facet) };
}

// Every facet that may be indexed, as `{ slug, kind, path }`. The sitemap and
// the board page's cross-links both read this, so a facet can never be
// published without being linked from somewhere.
export function indexableFacets() {
  const out = [];
  for (const [slug, entry] of Object.entries(FACETS)) {
    for (const spec of FACET_KINDS) {
      const facet = entry[spec.kind];
      if (facet && spec.indexable(facet)) out.push({ slug, kind: spec.kind, path: spec.path(slug) });
    }
  }
  return out;
}

export function facetsForSlug(slug) {
  const entry = FACETS[slug];
  if (!entry) return [];
  return FACET_KINDS.filter((spec) => entry[spec.kind]).map((spec) => ({
    ...spec,
    facet: entry[spec.kind],
    indexable: spec.indexable(entry[spec.kind]),
  }));
}

export function facetCounts() {
  const counts = { codes: 0, class: 0, dps: 0 };
  for (const [slug, entry] of Object.entries(FACETS)) {
    for (const spec of FACET_KINDS) {
      if (entry[spec.kind] && spec.indexable(entry[spec.kind])) counts[spec.kind] += 1;
    }
  }
  return { slugs: Object.keys(FACETS).length, ...counts };
}
