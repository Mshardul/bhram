---
role: plan
created: 2026-12-19
last_updated: 2026-12-19
status: open
---

# Build order and open items

Building starts with a vertical slice, not the full platform: the scenes decide the engine API and budgets. Provisional safety numbers exist before the first scene is treated as finished, then they are measured and refreshed on device.

## Build order

1. Write provisional safety and gentle-mode numbers.
2. Signature scene plus one contrasting scene, authored inside those numbers.
3. Engine API that fits those scenes.
4. Shared touch field baseline working in both.
5. Detail controller and tier detection on real devices.
6. PWA shell, offline contract, settings, first-launch card.
7. Melt transition with its crossfade fallback.
8. Scene picker and the remaining scenes.
9. Refresh safety, gentle-mode, thermal and size numbers from device measurement.

## Open items

- [ ] **Scenes round:** the v1 scene list, the signature scene and its Lite version, each scene’s look, motif, motion, touch response, trails and UI motion profile, scene curation, afterimage safety review. Next scenes pass uses a lens other than point of view.
- [ ] **Mockup phase:** panel material (tinted vs frosted), accent colour (neutral vs scene-tinted), scene picker cards, app icon and splash, wordmark, subtitle wording.
- [ ] **Setting defaults:** Energy, Colours (options and default), Brightness, Warm night filter.
- [ ] **Provisional safety numbers:** flash and luminance caps, gentle-mode caps, written before the first scene is treated as finished.
- [ ] **Numbers to refresh in the vertical slice:** those safety caps, latency budget, per-scene budgets, memory budgets, thermal thresholds, shader compile limits, core size check.
- [ ] **Optional fix in other repos:** prefix the shared `theme` key in the root site and ContentVault.
