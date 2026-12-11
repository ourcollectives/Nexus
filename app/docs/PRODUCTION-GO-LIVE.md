# Nexus — Production Integration and Launch Gates

**Status: NOT connected to a live Nexus identity service.** This package contains a functional fictional-data preview and an authentication-gated application shell. No live permission grants, real message delivery or backend synchronization were performed.

## Backend inventory checked November 25, 2026

Connected Supabase projects: `JOBSystems` (active, unrelated), `tjc-portal` (inactive), and `Naknak` (active, unrelated). There is **no identified dedicated, active Nexus project**. Do not repurpose the unrelated databases without explicit design, migration, and permission review. Creating or reactivating Supabase projects may have billing consequences.

## Mandatory launch sequence

1. Assign a dedicated staging backend for Nexus and confirm its approved ownership and cost.
2. Inventory the existing `cc_*` tables, migrations, API functions and auth adapter from the latest authoritative production source. Do **not** blindly apply a generic schema over existing data.
3. Verify that Nexus is the only central authentication entry point and that all five websites use a registered HTTPS redirect URI and an authenticated post-login return path. Reject open redirects.
4. Store authorization in protected server-side memberships and scopes. Users must not grant themselves access to other Collectives by editing client storage, a URL or user metadata.
5. Enforce per-organization and per-client access using Postgres Row Level Security, not just hidden UI tabs. Client accounts may access only their own authorized projects, deliverables, files and messages; staff and HR must be similarly restricted.
6. Use short-lived sessions, invite/verification flows, recovery and change-password processes. Require MFA for high-privilege access where operationally appropriate.
7. Confirm sensitive invite, approval, payroll preparation and message-to-task actions validate permissions on the server.
8. Configure private object storage with per-object authorization, safe file handling, recovery plans and upload limits before enabling real attachments.
9. Use reliable server persistence for timesheets, shift timestamps, notifications, approvals, messages and audit logs. The local preview is not evidence of durable delivery.
10. Run the complete role/tenant matrix below in a staging environment with **four distinct real accounts**, not a local role switcher.
11. Conduct privacy, security and usability review; only then deploy to production with a rollback and backup plan.

## Real account and tenant test matrix

| Test identity | Allowed | Must be denied |
|---|---|---|
| HQ Management | Authorized organization-wide oversight | Changes without explicit permission/audit trail |
| Job HR | Job team people, recruitment, attendance, assigned approvals | Code/Creative private rosters, HQ-only finances |
| Code Partner/VA | Assigned tasks, own shifts, own learning and messages | Other workers' payroll, other division clients |
| Job Client | Own company's projects, authorized messages and deliverables | Every other client and all internal HR data |

Additional adversarial checks: direct API reads using another client's UUID; forged form submissions; expired sessions; revoked memberships; storage URL enumeration; replayed approval requests; stale access tokens; direct navigation to restricted screens; and offline edits during reconnect.

## Operational gates

Do not claim these features are live until tested: cross-website SSO, real multi-user sync, messaging delivery, notification fan-out, AI execution, reminders, invoice processing, payroll, private file upload, real-time reports and backup recovery.

## Deployment and rollback

- Back up the current site and database before replacing them.
- Deploy the refactored frontend to an internal staging URL first.
- Record source commit/version and environment configuration without committing secrets.
- Smoke-test all four roles, every workspace theme, account recovery, logout, iOS home-screen install, and interrupted network behavior.
- Roll back by restoring the previous static build and the last known-good backend deployment. Never delete or overwrite user data merely to repair frontend styling.
