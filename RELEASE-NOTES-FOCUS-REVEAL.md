# Nexus Website — Focus Reveal / Hero Refinement

## Changes
- Removed only the two decorative hero-corner labels: `NEXUS / THE COLLECTIVES` and `CONNECTED WORKSPACE — 2026`.
- Retained the Nexus wordmark and official five-color X.
- Updated hero to read exactly:
  - **Work moves across teams.**
  - **Nexus keeps it together.**
- Added a deliberate gap between `ORBIT · SHARED INTELLIGENCE` under the X and the active Collective panel.
- Implemented lightweight blur-to-sharp hero entrance and scroll reveals using the existing scroll observer; avoids applying expensive blur to the entire app demo.
- Preserved existing Motion v4 page changes, the official Atmosphere SDK v2.0, and universal Collectives access. The access hover label is now `Discover Our Collectives`.
- Respects system reduced-motion and Atmosphere Eco/motion-off preferences. Without JavaScript, the text remains visible.

## Deploy / verify
Deploy the entire `Nexus-Website` directory to a static host, preserving folder structure. The login bridge remains unconfigured for production. Do not infer live authentication from the interactive website preview.

Open `index.html` using an HTTP(S) static server. Local preview is included separately as a single-file HTML export.

No changes to the Nexus PWA source or production data were made in this release. No live site was deployed.
