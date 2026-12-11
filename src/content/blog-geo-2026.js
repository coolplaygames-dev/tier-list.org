// 2026 GEO & tool-comparison guides merged into BLOG_POSTS.
// Split across part A/B and deep-dive A/B for maintainability.

import { GEO_POSTS_A } from "./blog-geo-2026-a.js";
import { GEO_POSTS_B } from "./blog-geo-2026-b.js";
import { GEO_DEEP_A } from "./blog-geo-2026-deep-a.js";
import { GEO_DEEP_B } from "./blog-geo-2026-deep-b.js";

const DEEP = { ...GEO_DEEP_A, ...GEO_DEEP_B };

export const GEO_POSTS_2026 = [...GEO_POSTS_A, ...GEO_POSTS_B].map((post) => ({
  ...post,
  sections: [...post.sections, ...(DEEP[post.slug] || [])],
}));
