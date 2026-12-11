# Nexus Workspace PWA — Start Here

This is the latest available Nexus UI/UX v2 source (including the sidebar Find a Page fix), with install metadata/service worker and an unchanged authenticated application shell.

## What to open
- `preview.html`: fictional-data UI testing, not a real login or live collaboration.
- `index.html`: authentication-gated shell; will not accept live users with the current empty configuration.
- `manifest.webmanifest`: install metadata.
- `sw.js`: offline shell cache for static frontend files only; it does not cache user documents, authentication responses, or database API requests.

## How to run locally
Start a server in this directory: `python3 -m http.server 8080`, then open `http://localhost:8080/preview.html`.
Use HTTPS on a real domain to enable mobile home-screen installation.

## Before deploying live access
1. Choose and configure a dedicated Nexus Supabase project; do not use an unrelated existing company project.
2. Review schema and Row Level Security policies for every company/team/client role.
3. Put only publishable project URL/key in `nexus-config.js` (never service_role or other secret).
4. Test real login/invite, logout, role isolation, files, messaging, and shift/approval workflows before entering private data.
5. Register the verified app HTTPS URL in website `nexus-login-settings.js`.
6. Read `docs/PRODUCTION-GO-LIVE.md` for the full checklist.

**Production status**: UI preview and install shell are available; authentication/backend integrations remain unverified.
