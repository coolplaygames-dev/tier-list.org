# ADR 0005 — one AdSense publisher, injected once

- **Date**: 2026-11-04
- **Status**: accepted

## Context

Public HTML already loaded Google's Auto ads script when `ADSENSE_CLIENT` was
set. Two things were wrong. `src/seo/files.js` hardcoded a different publisher
(``) from the page tag, so `ads.txt` could authorise an
account the pages no longer called. And the publisher the site should serve is
``.

Google's ads.txt line is `google.com, pub-…, DIRECT, f08c47fec0942fa0`. The
`ca-` product prefix stays on the script and the account meta, and comes off
in ads.txt.

## Decision

1. `ADSENSE_CLIENT` is the only publisher. `adsTxt(site)` derives its line from
   that value. An empty value serves no tag and an empty ads.txt. A value that
   is not `ca-pub-` plus 16 digits throws while config is built.
2. The tag is injected in `renderMarketingTags`, the one HTML shell. Copying
   the script into each page would drift.
3. Pricing, order, login, account, admin, shared boards, alignment charts,
   decision links and the embed frame do not load it. Checkout stays free of
   ads so the buy button is the only next step. The embed is framed on other
   sites and its CSP allows no scripts; an ad there would be a third-party
   frame, which AdSense does not allow.
4. The previous publisher is removed rather than listed beside the new one.
   ads.txt authorises whoever is on the line. Leaving the old id would keep
   selling inventory for an account the pages no longer call.

## Consequences

- Production config lives in `wrangler.jsonc`. Changing publishers is a config
  change plus the existing test that the file, the tag and ads.txt agree.
- Turning ads off is deleting the variable, not editing a template.
