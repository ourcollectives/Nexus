# Floating controls update

- Atmosphere v2.0.0 is anchored bottom-left using the unmodified official SDK. Hover or focus expands its label; opening the control reveals its floating panel upwards.
- Universal Discover Our Collectives access is a fixed bottom-right compact pill. Hover or keyboard focus expands the label; a click opens https://ourcollectives.github.io/home/.
- All controls are outside the sticky header to prevent clipping or incorrect fixed positioning.
- Desktop offsets: 24px, mobile: 16px plus safe-area insets; controls have 46–48px touch targets.
- `floating-controls.css` provides the only new positioning layer. `nexus-atmosphere-integration.js` no longer relocates the SDK into the header.
- Website routes to the Civic-enabled PWA via relative `app/` path. Production login and synchronization remain unconfigured.
