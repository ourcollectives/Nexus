# Nexus — Connected Experience (December 9, 2026)

A deployable static website redesign built from the latest Nexus Directional Atlas source. It retains the approved five-color Nexus X, the official The Collectives access button, the supplied Atmosphere Adaptive Control Center SDK v2.0.0, and the existing authentication bridge.

## What changed

- **Interactive X.** The four official arms are selectable by pointer or keyboard. A click selects Job, Code, Creative, or Civic, updates the contextual copy, and sets the corresponding division in the product demo. The official X artwork is not rotated or distorted.
- **Scroll story.** The X moves into the header of an illustrative Nexus dashboard as the reader scrolls. It smoothly scales and repositions, and the dashboard fades in. Reduced-motion preferences render the final readable dashboard without requiring animation.
- **Hands-on front-end demo.** Five sections: Tasks (toggle local completion), Shift (local sample timer with break/reset), Approvals (approve/reset sample), Inbox (draft and send a local-only message), and Orbit (clearly scripted sample briefs). Switching Collective changes the preview context and colors.
- **Sharper visual hierarchy.** Editorial copy and restrained glow, consistent form/status spacing, responsive navigation, focused calls-to-action, light/dark mode support through Atmosphere.
- **Honest conversion.** “Try Nexus” navigates to the working sample. “Log in” shows a clear informational state until a real central login URL is securely configured.

## File structure

- `index.html` — page structure and accessible controls
- `styles.css` — original Nexus visual system (preserved)
- `atlas.css` — original Directional Atlas adjustments (preserved)
- `experience.css` — new experience and mobile layout styling
- `script.js` — original nav, dialogs, reveal behavior, with obsolete static demo removed
- `experience.js` — interactive Atlas controls and self-contained front-end demo
- `nexus-login-settings.js`, `nexus-login-bridge.js` — existing optional central-login bridge
- `nexus-atmosphere-integration.js` — host binding for official Atmosphere assets
- `assets/` — official Nexus and Collectives logos, approved colors, SDK v2.0.0

## Run / stage

From this directory, serve it via HTTPS or use a local static server such as `python -m http.server 8000` and open `http://localhost:8000/`. Deploy the entire directory contents to the static site host. Keep folder paths intact. Replace/extend the optional login bridge only after validating a production SSO endpoint and real permissions.

A separate self-contained HTML preview is supplied for review. It strips a remote Google Fonts import for offline rendering, using a close system fallback if Inter is unavailable. The deployable source retains the Inter font import.

## Honest feature boundaries

This is **not a backend release**. All interactions in the product demo are local to the browser page and reset when reloaded. No message, timesheet, approval, or task change is sent to a real user or server. Orbit outputs are scripted examples and do not call an AI service. The real Nexus PWA is separate and was not modified by this website change. Login is not live unless the user independently configures and tests the Nexus login bridge.

## Validation

- Browser-verified at 320, 390, 768, and 1440 CSS-pixel widths, with no horizontal page overflow or JavaScript errors in tested routes.
- Verified division switching using an actual colored X arm; no unwanted modal; task-state changes, example approval, local messages, sample timer, and scripted Orbit response.
- Verified role of existing Log in dialog, mobile navigation, Atmosphere panel opening/closing, and light-mode switching.
- Verified centered X relative to guides and scroll-migrating X landing on the dashboard icon target.
- Remaining before production: Safari/iPhone physical testing, screen reader/keyboard audit, full contrast audit, domain configuration, real authentication and server-side authorization, and deployment checks.
