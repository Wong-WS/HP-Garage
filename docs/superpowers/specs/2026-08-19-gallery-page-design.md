# Gallery Page

**Date:** 2026-08-19
**Status:** Approved

## Problem

The "View Gallery" button in the Featured Work section links out to Instagram.
The owner wants a dedicated Gallery page on the site instead: a "Gallery" nav
link (placed before "Blog"), and the "View Gallery" button routing to that page
rather than to Instagram.

This supersedes the earlier inline-reveal approach
(`2026-06-11-gallery-inline-reveal-design.md`), which was never committed or
deployed. Its working-tree changes are reverted as part of this work.

## Approach

A new standalone `gallery.html` built from the same page skeleton as the other
subpages (`blog.html`, `services-pricing.html`): shared header/nav, a hero
strip, a photo grid, footer, and sticky mobile CTA. The grid reuses the existing
`.gallery-grid` / `.gallery-item` styles so it inherits the site's look with no
new CSS required.

## Changes

### New: `gallery.html`
- Full page matching the existing subpage structure (header, hero strip, footer,
  sticky mobile CTA, `<script src="js/scripts.js">`).
- Includes the Google Ads gtag snippet in `<head>`, consistent with all pages.
- Hero strip titled "Our Work" with a short subtitle.
- A `.gallery-grid` of `.gallery-item`s:
  - Real photos already in the repo: `motorbike-front.jpg`,
    `motorbike-back.jpg`, `landing-page.jpg`, `major_service.JPG`, `garage.jpg`,
    `hero-two.jpg`.
  - Reserved slots `gallery-1.jpg` … `gallery-6.jpg`, each `<img>` with
    `onerror` handling so missing files render nothing (no broken-image icons)
    until the owner supplies them.
- Nav marks the "Gallery" link `active`.

### Navigation (all pages: `index.html`, `services-pricing.html`, `blog.html`, `service-detail.html`, `gallery.html`)
- Add `<li><a href="gallery.html">Gallery</a></li>` between "Services & Pricing"
  and "Blog" in the header nav.
- Add a "Gallery" entry to the footer "Quick Links" list for consistency.

### `index.html` — Featured Work button
- Revert the inline-reveal working-tree changes:
  - Remove the six `gallery-item--hidden` tiles from `.gallery-grid`.
  - Change the `#galleryToggle` `<button>` back to an anchor:
    `<a href="gallery.html" class="cta-button ghost">View Gallery</a>`.

### `css/styles.css`
- Revert the uncommitted `.gallery-item--hidden`, `.gallery-grid--expanded`,
  and `@keyframes gallery-reveal` additions (no longer used).

### `js/scripts.js`
- Revert the uncommitted `#galleryToggle` click handler (no longer used).

## Non-goals

- No lightbox / click-to-enlarge.
- No filtering or categories.
- No new dependencies; vanilla HTML/CSS/JS only.
- The Instagram section elsewhere on the homepage is unchanged.
