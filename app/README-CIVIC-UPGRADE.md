# Nexus Civic Collectives Integration

**Status:** Functional local demonstration + production-safe, read-only Civic shell. Not a live government service.

Open `preview.html` using a static server, choose Management, then Civic Collective. Or use the separate standalone HTML preview.

Civic modules: Overview, Citizen Reports, Service Desk, Emergency Command (simulation only), Civic Programs, Weekly Accomplishments (CSV export) and Civic Platforms for BalangayOS and CiudadOS.

Production login remains subject to dedicated Supabase configuration, server-side authorization and a verified Civic backend. No real citizen records are stored or transmitted through this new module.

See `docs/CIVIC-COLLECTIVES-RELEASE.md` for the complete feature list, governance caveats, testing, and deployment checklist. The website source has not changed in this PWA feature release.
