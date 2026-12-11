# Nexus Website + Civic PWA — Stars / Orbit Edition

## What is connected
- `index.html` is the public Nexus website.
- `app/index.html` is the production PWA login shell. Production authentication is NOT configured.
- `app/preview.html` is the complete browser-local preview PWA with Job, Code, Creative and Civic. Sample records are fictional and not synchronized.
- The main website CTA, hero and demo footer link to `app/preview.html`. Log in links to `app/index.html`.
- All default links are relative, so you may deploy at a domain root or GitHub Pages repository subpath without changing URLs.
- For PWA hosted at a different HTTPS origin, edit `nexus-app-settings.js` and set `window.NEXUS_PWA_BASE_URL` to the full app root ending in `/`.
- For dedicated production central login (once secured), set `window.NEXUS_LOGIN_URL` in `nexus-login-settings.js` to the approved HTTPS login page. No credentials are transferred by the site.

## Branding and motion
- Five-color Nexus X unchanged.
- `assets/collectives-parent-mark.png` is extracted from the supplied four-division Collectives brand-guidelines artwork and made transparent. An original approved SVG was not available in the supplied website/PWA sources. Replace with approved master vector when supplied, retaining the same path.
- The small violet star is the Orbit animated companion, distinct from the parent mark and the Nexus X.
- Star positions are deterministic and drawn once, with CSS-only soft breathing; no continuous canvas rendering.
- Reduced motion and Atmosphere Eco mode stop Orbit travel and sky animation.
- Atmosphere SDK v2.0.0 retained unchanged.

## Production checklist
1. Host the entire package under HTTPS with all website files at your site root and `app/` intact.
2. Open website, choose “Open the PWA,” verify `app/preview.html`.
3. Check mobile menu, screen-reader labels, Atmosphere theme and reduced motion.
4. Configure a dedicated production authentication backend, enforce role-based authorization/RLS, and validate all data storage and privacy practices before allowing real users.
5. Test PWA install and service-worker update on physical iOS and Android devices.

Do not use the browser-local Civic emergency scenarios as live dispatch or incident reporting. No production user, client or government data is synchronized in this release.
