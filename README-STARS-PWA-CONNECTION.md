# Nexus Website + PWA, Orbit & Stars Update

## Design
- Quiet deterministic starfield appears behind the website hero; no photos, pseudo-nebulas or infinite canvas redraw.
- Interactive violet Orbit star circles the exact central X composition and links to the Orbit section.
- The Collectives access now uses a reference-derived transparent emblem matching the four-division parent mark in the brand guide. **An approved vector export was not available in these source files.** Replace `assets/collectives-parent-mark.png` with the approved master artwork at publication if available.
- Atmosphere SDK v2.0 remains installed once; Eco and reduced motion stop the sky and Orbit motion.

## Connected routes
Put website files at the site root and the Nexus PWA files under `app/`.
- `index.html` — marketing website
- `app/index.html` — production PWA login shell (requires backend)
- `app/preview.html` — browser-local fictional demo PWA, does not save to production.

The website header opens the PWA preview, while Log in opens the production shell. The hero, demo footer and site footer link to the PWA preview. Links are relative, so hosting under a GitHub Pages project base path works. For a separately hosted PWA set `window.NEXUS_PWA_BASE_URL` in `nexus-app-settings.js` to an approved HTTPS origin and path ending in `/`. This never transfers tokens.

## Safety / launch status
Production authentication, database sync and role permissions remain unconfigured in the supplied PWA. Do not publish the demo as live civic or employee operations. Avoid adding sensitive information to sample data. Test real devices, reduced-motion, mobile Safari and PWA installation before launch.
