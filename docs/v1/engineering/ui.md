---
role: truth
created: 2026-12-19
last_updated: 2026-12-19
---

# UI, styling and browser support

A thin Svelte 5 shell sits on a framework-free engine; support targets browsers and devices about 3 years old, with graceful tiers below that.

## UI framework

- **Svelte 5** for the UI shell: built-in scoped CSS, transitions and reactive state.
- **Structural rule:** engine and scenes are framework-free TypeScript, talking to the UI only through a small typed settings-and-events interface. If Svelte churns, only the shell is ported.

## Styling

- Svelte scoped styles plus one global token file of CSS custom properties (colours, spacing, radii, motion).
- Engine-driven values (accent colour, motion profile) are set as CSS variables at the root.
- Modern CSS (nesting, color-mix, oklch) is written once and lowered by the build for older browsers.
- Rejected: Tailwind, UnoCSS (churn, unneeded with scoped styles), CSS-in-JS (runtime cost).

## Browser and device floor

- **Browsers:** versions from about late 2023: iOS/iPadOS 17+, Chrome, Edge and Samsung Internet about 120+, Firefox from late 2023.
- **Devices:** design and test target is phones about 3 years old. Older devices may run at low detail but are not a target.
- **Feature detection, never version sniffing.**

| Tier (internal only) | Condition | Behaviour |
| --- | --- | --- |
| Full | WebGL2 with half-float rendering | Everything works |
| Reduced | WebGL2 without half-float rendering | Touch field uses the two-channel 8-bit fallback; scenes needing half-float simulations show “Not available on this phone”; one-time banner |
| Lite | No WebGL2 | Canvas 2D signature animation plus a browser-update message |

- Missing worker rendering is not a tier change: the engine runs on the main thread.
- Tier names never appear in the UI; About this phone describes the situation in plain words.
