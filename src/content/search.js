import { QUERY_ALIASES } from "../data/query-aliases.js";

function normalise(value) {
  return String(value || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "");
}

export function searchBoards(pages, query = "", category = "") {
  const needle = normalise(query).replace(/tierlists?$/, "");
  const aliases = new Map();
  for (const [name, slug] of Object.entries(QUERY_ALIASES)) {
    if (!aliases.has(slug)) aliases.set(slug, []);
    aliases.get(slug).push(normalise(name));
  }
  return pages.filter((page) => (!category || page.category === category) && (!needle ||
    [page.name, page.slug, ...(aliases.get(page.slug) || [])].some((value) => normalise(value).includes(needle))));
}
