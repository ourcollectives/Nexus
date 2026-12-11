# Nexus UX QA — November 25, 2026

## Automated passes completed

- Preview app navigation: 14 representative Management routes at 320, 390, 430, 768, 1024 and 1440 px; no JavaScript page errors or document-level horizontal overflow.
- Role menus: Management (34 available navigation destinations), HR (20), Client (7), Partner/VA (10) at 390 and 1024 px. All role-visible destinations navigated in **reduced motion** test mode. This is a preview UI test, **not a database authorization test**.
- Mobile More drawer: visible from the left, background content inert while open, closes with Escape, searchable navigation filter narrows pages.
- Workspace theme: Creative activates the creative workspace state.
- Task status geometry: statuses measured equal within each tested viewport (94–112 CSS px depending on the source's responsive breakpoint).
- Task modal: keyboard focus enters the dialog and Escape closes it in tested browser runs.
- Rapid navigation: sequences such as My Work→Inbox and My Shift→Connected Operations end on the latest selected page, without errors.
- Source syntax: Node.js checks on extracted scripts and `tinycss2` parse of the design system.

## Not yet verified

- Full WCAG conformance, especially color combinations in every state, VoiceOver/TalkBack, 200% zoom and keyboard navigation for every module.
- Performance and network behavior on physical iPhones, Android devices and older laptops.
- Real browser push notifications, OS-level install and lock-screen behavior.
- Backend data integrity, live RLS policies, organization/tenant isolation, user invitations, messaging and approval delivery.
- Upload security, audit retention, production access logs or disaster recovery.

## QA follow-up procedure

1. Test iPhone Safari at 320/375/390/430 CSS px, including landscape and the keyboard open.
2. Test tablet 768/1024 px and desktop 1440/1920 px, both themes and all workspace accents.
3. Test all forms for required-field errors, preserved drafts, date/select behavior, validation and keyboard focus.
4. Test focus order and screen-reader announcements for the route switcher, More drawer, new-task modal, message composer and Orbit.
5. Test completion/approval, rescheduling, cancellations and duplicate-submission prevention once the backend exists.

## How to run the provided browser QA

Install Python Playwright with access to Chromium, then run:

```bash
python nexus-saas/tests/e2e_nexus.py
python nexus-saas/tests/role_access_qa.py
python nexus-saas/tests/interaction_qa.py
```

The scripts deliberately block external network requests and use fictional sample records. They must not be used to claim production authorization or delivery verification.
