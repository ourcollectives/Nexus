# Nexus Official Collectives Logo + Install PWA Update

Updated: 2026-12-11

## Changes

- Replaced the old circular/three-loop mark in the production and preview login footer with the four-point official parent star logo already included in the website assets.
- Reused `assets/collectives-parent-mark.png` in the PWA (`app/assets/collectives-parent-mark.png`), without distortion or circular clipping.
- Changed the public website's primary, mobile, hero, and final call-to-action from "Open the PWA" / "Explore the PWA" to "Install PWA".
- Added `app/install.html`, `app/install.css`, and `app/install.js` to support the browser install prompt and display iPhone, Android, and desktop instructions when not offered.
- Kept the full demo preview link and the private sign-in link as separate actions.
- Updated optional external PWA base routing for `data-nexus-app="install"` links.
- Updated the PWA service-worker cache version and included the install page, supporting code, and four-point star asset.

## Deployment

Serve this entire directory via HTTPS at your website root. The public landing page is `/index.html`, the install route is `/app/install.html`, the production account shell is `/app/index.html`, and the fictional-data demo is `/app/preview.html`.

**Installation:** A browser may only show `beforeinstallprompt` after eligibility requirements are met. iPhone/iPad Safari generally requires Share > Add to Home Screen. A local `file://` preview cannot verify installation. The button will show instructions rather than falsely claiming installation.

**Authentication:** Installing the PWA does not activate live login or production data. Backend access remains separately configurable.
