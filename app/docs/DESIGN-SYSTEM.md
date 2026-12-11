# Nexus Design System 2.0

## Brand and product hierarchy

Nexus is the shared operating workspace. The multicolor X is the Nexus mark. The selected workspace changes the primary action color and navigation highlight only:

| Workspace | Accent | Use |
|---|---|---|
| Nexus / All | `#AE95FF` | Cross-company navigation and shared operations |
| Job | `#4D8DFF` | Job Collective tools |
| Code | `#58DEB3` | Code Collective tools |
| Creative | `#FFD657` | Creative Collective tools |

**Never** map general success, warning, pending or error states to a division's accent color. Statuses are semantic across the entire application.

## Single source of truth

- `styles/legacy-preview.css` / `styles/legacy-index.css`: frozen original cascade. Existing selectors are retained to protect working features. Don't append new modifications here.
- `styles/nexus-design-system.css`: authoritative new tokens, card, button, status, form, mobile navigation, responsive, accessibility and motion rules.
- `scripts/nexus-ux.js`: non-invasive navigation finder, keyboard-accessible route links, modal/drawer focus handling, semantic route announcements.
- `scripts/app-preview.js`: fictional-data review build; no real authentication.
- `scripts/app-index.js`: production auth-gated application shell; live authentication depends on a configured dedicated backend.

The original 15 embedded style blocks and monolithic inline application code have been externalized for browser caching, change review and diffing. **This is a migration boundary, not a claim that all historical CSS technical debt has already been removed.** Legacy declarations, including `!important`, still require careful component-by-component migration before the legacy sheet can be deleted.

## Tokens

Use the `--nx-*` token names from `nexus-design-system.css`. Base spacing follows 4 / 8 / 12 / 16 / 20 / 24 / 32 px. Standard card radii are 10 / 14 / 18 px. Avoid new unrelated sizes on individual feature pages.

Component priorities:
1. One `.card` for ordinary content, with a compact version through responsive styles.
2. One `.btn` system with primary, default, small and destructive variants.
3. One `.status-pill` geometry: 30 px desktop, 29 px mobile, context-dependent width but equal within a viewport.
4. Forms follow the global 44–46 px input rhythm, with 16 px minimum mobile input text.
5. Important actions in every module should be visible without forcing multiple additional button rows.
6. On mobile, use the five-tab dock: Tasks / Shift / Nexus Home / Inbox / More. The drawer opens from the left and includes page search.

## Motion and feedback

Quick = 140 ms. Standard = 220 ms. Drawer = 280 ms. Page transitions support rapid repeated taps without stale routes winning. `prefers-reduced-motion: reduce` disables decorative transitions.

Avoid animated status badges, perpetual card movement, or bouncy repeated effects on productivity pages. Use movement primarily to communicate a change of route or state.

## Accessibility and information density

- Label all controls, including icon-only actions.
- Route links without href are given keyboard role/Tab access in the UX adapter.
- Side navigation, dialogs and drawers manage focus; content behind open mobile navigation is inert.
- A live region announces route changes. It is not a notification feed.
- Content may wrap for long titles, but do not add a third structural row solely for status and actions.
- Badge size and semantics should remain recognizable in light and dark mode.
- Verify color contrast, VoiceOver/TalkBack, 200% zoom, and keyboard order manually before launch.

## New development requirement

Before adding a new module, use `styles/nexus-design-system.css` tokens and existing card/button/status patterns. Don't introduce a fresh block of inline overrides, copy an entire dashboard into another module, or bypass the role authorization adapter.
