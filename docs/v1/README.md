---
role: truth
created: 2026-12-19
last_updated: 2026-12-19
---

# Bhram v1 spec

Dec 19, 2026 · @Shardul

Bhram is a PWA of generative, interactive visuals for people in a psychedelic or similar altered state, on phone, tablet and laptop. Personal project now; built to grow later.

This folder is the v1 spec. Read it in this order, or jump to the file you need.

## Product

- [Overview](product/overview.md): name, form, audience, core scene rules
- [Safety and wellbeing](product/safety.md): flash limits, gentle mode, overwhelm, ethics
- [Product and UX](product/ux.md): main screen, preferences, settings, launch
- [Interaction model](product/interaction.md): touch field, hold still to go deeper, multi-touch
- [Feature scope](product/scope.md): v1, later, and dropped features
- [Visual design language](product/design.md): theme, type, copy, deferred mockups

## Engineering

- [Rendering and scene engine](engineering/engine.md): WebGL2, half-float, scenes, melts
- [UI, styling and browser support](engineering/ui.md): Svelte shell, tiers, browser floor
- [Performance and device adaptation](engineering/performance.md): frame rate, heat, memory, caches
- [PWA, offline and state](engineering/pwa.md): service worker, storage, wake lock

## Delivery

- [Build, tooling and repo structure](delivery/tooling.md): Makefile, toolchain, hooks
- [Hosting, deployment and licence](delivery/hosting.md): GitHub Pages, AGPL, shared origin
- [Testing and QA](delivery/testing.md): CI, soak, comfort testing, devices
- [Build order and open items](delivery/plan.md): vertical slice and remaining decisions
