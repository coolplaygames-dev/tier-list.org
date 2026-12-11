// One Organization node, reused everywhere a page names its publisher. Google's
// article guidance expects publisher.logo, and an AI engine that resolves the
// brand needs the same entity on every page rather than three look-alike ones.
function organizationNode(site, { name = site.name, path = "" } = {}) {
  return {
    "@type": "Organization",
    name,
    url: `${site.origin}${path}`,
    logo: {
      "@type": "ImageObject",
      url: `${site.origin}/apple-touch-icon.png`,
      width: 180,
      height: 180,
    },
  };
}

export function webSiteSchema(site) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: site.name,
    url: site.origin,
    inLanguage: "en",
    description:
      "A free tier list maker with community rankings for games, anime, movies, music and more.",
    publisher: organizationNode(site),
  };
}

export function webAppSchema(site, { name = "Tier List Maker", path = "/tier-list-maker" } = {}) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name,
    url: `${site.origin}${path}`,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript for drag-and-drop editing; the image export is generated in the browser.",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    isAccessibleForFree: true,
    publisher: organizationNode(site),
  };
}

export function webPageSchema(site, { name, path, description }) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name,
    url: `${site.origin}${path}`,
    description,
    inLanguage: "en",
    isPartOf: { "@type": "WebSite", name: site.name, url: site.origin },
  };
}

export function breadcrumbSchema(site, trail) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((entry, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: entry.label,
      item: `${site.origin}${entry.href || ""}`,
    })),
  };
}

export function keywordSchema({ site, page, faqs, items }) {
  const canonical = `${site.origin}${page.path}`;
  const webPage = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: `${page.name} Tier List`,
    url: canonical,
    description: `${page.name} tier list with a named roster, labelled community votes and a free maker.`,
    citation: (page.sources || []).map((source) => source.url),
    inLanguage: "en",
    isPartOf: { "@type": "WebSite", name: site.name, url: site.origin },
    dateModified: page.reviewedAt || undefined,
    about: { "@type": "Thing", name: page.name },
  };
  const faqPage = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(([question, answer]) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };
  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${page.name} tier list roster`,
    numberOfItems: items.length,
    itemListElement: items.slice(0, 100).map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
    })),
  };
  return [webPage, faqPage, itemList];
}

export function collectionSchema({ site, name, description, path, pages }) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name,
    description,
    url: `${site.origin}${path}`,
    inLanguage: "en",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: pages.length,
      itemListElement: pages.slice(0, 100).map((page, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: `${page.name} Tier List`,
        url: `${site.origin}${page.path}`,
      })),
    },
  };
}

export function faqSchema(entries) {
  if (!Array.isArray(entries) || !entries.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: entries.map((entry) => {
      const question = Array.isArray(entry) ? entry[0] : entry.q;
      const answer = Array.isArray(entry) ? entry[1] : entry.a;
      return {
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer", text: answer },
      };
    }),
  };
}

export function articleSchema({ site, post, path, words = 0 }) {
  const minutes = words ? Math.max(1, Math.round(words / 220)) : 0;
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    url: `${site.origin}${path}`,
    mainEntityOfPage: { "@type": "WebPage", "@id": `${site.origin}${path}` },
    datePublished: post.date,
    dateModified: post.updated || post.date,
    inLanguage: "en",
    // Word count and reading time are measured from the rendered sections, not
    // declared by hand, so the schema cannot drift away from the prose.
    ...(words ? { wordCount: words, timeRequired: `PT${minutes}M` } : {}),
    articleSection: post.category,
    author: organizationNode(site, { name: `${site.name} editorial` }),
    publisher: organizationNode(site),
    image: `${site.origin}/og.png`,
  };
}
