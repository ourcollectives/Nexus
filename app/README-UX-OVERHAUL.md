# Nexus SaaS — UI/UX Overhaul 2.0

## What's included

- `preview.html`: fictional-data application review, with separate styles and scripts.
- `index.html`: authenticated application shell. It will not claim a live backend until configured.
- `styles/legacy-preview.css` and `styles/legacy-index.css`: frozen original CSS preserving compatibility. **Avoid editing or adding overrides here.**
- `styles/nexus-design-system.css`: new common design tokens and responsive/semantic components.
- `scripts/app-preview.js`, `scripts/app-index.js`: original application behaviors extracted from the previous inline monolith, with a rapid-transition fix and shorter Shift button labels on mobile.
- `scripts/nexus-ux.js`: keyboard, focus, route announcements and searchable sidebar.
- `assets/`: current approved artwork and externalized inline icons for cacheability.
- `docs/`: design-system specification, verified QA scope and secure production gates.
- `tests/`: runnable browser checks.

## Run locally

From the package root, start a static server:

```bash
python3 -m http.server 8080
```

Then visit `http://localhost:8080/nexus-saas/preview.html` to inspect with sample data. The login shell at `/nexus-saas/index.html` requires backend setup and is not an unrestricted demo login.

## Key UI changes

1. Unified card, metrics, statuses, buttons and form spacing based on design tokens.
2. Brand-themed action accents and independent semantic success/warning/error colors.
3. Compact Overview and task filters; better density on phones without shrinking key text.
4. Centered Nexus Home mobile dock; left-side searchable More navigation.
5. Compact My Shift buttons and no oversized empty conversation list panel when no thread is selected.
6. Accessible keyboard activation for route links, modal focus, screen-reader route announcements and inert background while mobile navigation is open.
7. Native view-transition race protection for rapid repeated page selections.
8. Modular source files instead of a large all-inline document, with the frozen legacy cascade preserved and clearly isolated.

## Known constraints

Do not confuse the fictional sample-data preview with a working multiuser product. The available Supabase account has no dedicated active Nexus project, and deployment to the user's hosted site is not included in this package. `docs/PRODUCTION-GO-LIVE.md` lists the required gates before accepting real client or employee data.
