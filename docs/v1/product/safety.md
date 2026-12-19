---
role: truth
created: 2026-12-19
last_updated: 2026-12-19
---

# Safety and wellbeing

Warnings are part of the product. Safety is enforced by numeric limits and automated checks, not by a warning card alone.

## Flash limits (every scene, transition, touch effect and melt)

- At most 3 flashes in any 1-second period, following [WCAG 2.3.1](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html). A general flash is a pair of opposing changes in relative luminance of 10% or more where the darker state is below 0.80; saturated-red flashes are counted and capped separately.
- No full-screen white or black flashes, ever.
- A maximum per-frame luminance change and a flashing-area limit. Provisional numbers are written before the first scene is treated as finished; they are measured and refreshed during the vertical slice.
- Automated flash and luminance analysis on scene frames in CI and on every soak run. The analyser counts saturated-red flashes with the WCAG red-flash definition, not luminance alone.

## Gentle mode

- Caps flash rate, camera speed, field-of-view changes, brightness ceiling, post-processing intensity and hold-still depth. Provisional numbers are written before the first scene is treated as finished; they are measured and refreshed during the vertical slice.
- Overrides each scene’s UI motion profile with plain fades.
- On automatically when the OS reduce-motion setting is on.

## First-launch card

- Copy: “Take it slow. These visuals can be bright and moving. Start gently, or go full intensity when you’re ready.”
- Two explicit buttons: **Start gently** (primary) and **Full intensity** (secondary). No tap-anywhere dismissal.
- Full intensity eases in over 20 to 30 s, never a snap.

## Quick actions for overwhelm (top of Preferences)

- **Settle:** gentle mode turned far down (near-still, dim, low contrast) with a quiet line: “You’re okay. Take your time.” Settle stays on until tapped again.
- **Lock scene:** see [Product and UX](ux.md).
- Marks fade on their own, including while Preferences is open. Overwhelm is handled by Settle, gentle mode, brightness, or leaving the app.

## Scene curation

- No face-, eye-, skull- or insect-like patterns in scenes.
- Afterimage illusions only after a dedicated safety review.

## Copy and ethics

- Harm-reduction wording only: “If you feel dizzy, nauseated or unwell, stop.” No mention of substances anywhere in the app, no medical or therapeutic claims, no marketing aimed at drug use.
- **Never add:** streaks, rewards, push notifications, “we miss you” prompts, ads, accounts, social features, camera, microphone, biometrics, mood detection, hidden analytics or tracking, gamification.
