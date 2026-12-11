# Nexus PWA — Civic Collectives Workspace

Build: 2026-12-10 | Release: Civic demo integration v1.0

## What was added

Civic Collectives (`Civic Collective` workspace) is now a fifth workspace **filter** in Nexus, not a fifth business division; the four divisions remain Job, Code, Creative and Civic. Nexus is the common platform and Orbit is the AI layer. The Civic workspace uses the official Philippine red `#CE1126` for primary brand treatments; the dark theme adjusts control ink for readability. Functional success/warning/error colors remain semantic.

New navigation module group: **Civic Collectives** with seven pages:

1. **Civic Overview** — summary of sample open citizen reports, service requests, incident simulations, programs, and direct actions into the Civic modules.
2. **Citizen Reports** — create sample reports (category, urgency, area, summary), filter queue by status, and move an item through Received → In review → In progress → Resolved.
3. **Service Desk** — create sample barangay service requests, filter queues, and move a request through Pending → In review → Processing → Completed.
4. **Emergency Command** — *training simulation only*. Create a fictional incident and mark it Acknowledged or Closed. No real dispatch, alerts, or monitoring.
5. **Civic Programs** — draft announcements, programs and events. The “Ready” state is local only, not public publishing.
6. **Weekly Accomplishments** — compile a weekly local draft and export an inspectable CSV of fictional accomplishments and summary counts. It does not publish or transmit reports.
7. **Civic Platforms** — describe BalangayOS (barangay operating system) and CiudadOS (city-level coordination), with links into their example Nexus workflows.

Pilot projects for BalangayOS and CiudadOS were added to the sample Projects dataset.

## How to open

Use `preview.html` served from a local static server (e.g. `python3 -m http.server 8080`). Enter **Management** preview, choose **Civic Collective** from the workspace picker, and explore the Civic modules. On mobile, the dropdown sits below the header; on desktop, workspace tabs are visible beneath the page header. Civic Overview becomes the selected workspace's Home destination.

The one-file `Nexus-Civic-Standalone-Preview.html` is also provided separately for quick review. It is not the deployable multi-file PWA.

## Data and security boundaries

- The interactive Civic workflows are fictional and browser-local. They are not real citizen services or cross-device synchronized records.
- `index.html` remains the invite-only authentication shell. In authenticated/shared mode the new Civic pages are read-only until a dedicated backend and appropriate authorization policy exist. No unsecured writes were added to the existing Supabase tables.
- Civic navigation is Management-only for now. HR, Client and Partner demo roles do not receive Civic module navigation. Real Civic staff roles and organizational permissions must be separately designed and enforced server-side before deployment.
- **No Philippine national ID numbers, identity evidence, sensitive citizen contact data, or resident documents should be entered into the demo.** Verification must use an approved identity flow with privacy review.
- Emergency Command is a training simulator. It does not contact responders, send SMS, or serve as an actual emergency response tool.
- No public announcements are published, and no official accomplishment reports are submitted.
- Do not publish the demo into an environment where citizens might mistake it for an official barangay/city service.

## Integration work still required

Build dedicated civic schema with barangay/city tenancy, membership and role enforcement; test row-level security with multiple accounts; secure storage; event/audit trail; case and document retention policies; consent and privacy notices; approved verification and anti-spam controls; notification and emergency routing; authorized government-publication workflows; offline conflict handling and safe sync; backups and real-incident testing. BalangayOS and CiudadOS are displayed as planned products, not integrated live external applications.

## Validation completed

- `node --check` on both preview and authenticated application modules.
- CSS parse and PWA cache asset reference checks.
- Chromium in-memory UI smoke tests at 320, 390, 768 and 1440 CSS pixels: Civic workspace selection, all seven module routes, no tested horizontal overflow or uncaught page errors.
- Management demo interactions: sample report and service creation, status advancement, simulated incident acknowledgment, program creation, weekly report drafting and CSV export.
- Client demo: Civic workspace and navigation unavailable.

These checks do not replace Safari/iOS, accessibility, authentication, security, and real-device release testing.
