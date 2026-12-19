---

## role: truth
created: 2026-12-19
last_updated: 2026-12-19

# Testing and QA

Automated tests cover logic, UI, visuals, flows and flash safety in CI; real devices and real people cover performance, heat, comfort and PWA behaviour before each release.

| Layer | Tool / method | Covers |
| --- | --- | --- |
| Unit | Vitest | Non-GPU logic: detail controller, settings migrations, cache keys, message protocol, input processing, hold-still detection |
| Component | Vitest browser mode (real browser) | Svelte UI: focus, animation, layout |
| Visual regression | Scene frames at fixed time and seed vs approved snapshots, per-scene tolerance, software GPU in CI; real-device reference images for the signature scene when devices are available | Accidental visual breaks from shader changes |
| Flash safety | Luminance and flash analysis on scene frames | Flash limits in [Safety and wellbeing](../product/safety.md) |
| End-to-end | Playwright in Chromium, WebKit, Firefox | First launch, Preferences, Keep / Back, Lock scene, When Bhram opens, persistence, offline contract, update on next launch, Reduced and Lite tiers |
| Accessibility | axe in end-to-end runs; contrast of faded buttons and panel text; gentle-mode path | UI panels |
| Soak | `?soak` touch bot (scheduled swipes, holds, multi-touch) plus debug-overlay reports, 60 min per scene on real devices, with numeric thermal thresholds | Heat, memory growth, stutter, context loss; per-tier default detail |
| PWA checklist | Manual, before each release | Install on iOS and Android, wake lock, fullscreen and standalone, safe areas, offline after install, update flow |

**Specific tests to add:** two-deploy service worker update (no mid-session swap); service-worker kill switch (`?sw-reset`); storage eviction and cache miss (graceful reset); WebGL context-loss injection (retry policy, no infinite loop); launch edge cases (last / signature / random, unavailable scene, cache miss, context loss, new seed each launch); auto-drift cancellation (hold, panel, transition, hidden tab, lock); 10-finger saturation on the smallest supported device; a resting palm during hold-still (must not trigger); pointer interpolation where coalesced events are missing; thumbnail generation failure; CSP; iPhone install starts with empty settings and caches.

| Stage | What runs |
| --- | --- |
| Pre-push | Unit tests |
| CI, every push | Unit, component, visual regression, flash safety, end-to-end in 3 engines, accessibility, size budget |
| Before release | Soak on real devices, manual PWA checklist, user comfort test |

## User comfort testing

- 5 to 10 people, including someone motion-sensitive, in a dark room for 20+ minutes, with the first-launch card, gentle mode, Settle and hold still to go deeper.
- Checks: can they find the exit, Preferences, Settle and unlock? Does a resting palm trigger hold still to go deeper? Is panel text readable? Is extra dim needed at minimum brightness? Do the plain-language labels read as information rather than rejection?
- Nobody is asked to be in an altered state to test, and people known to be photosensitive are not test participants.

## Devices and coverage

- iPhone, iPad and Mac, Android (Mali and Adreno GPUs), Samsung Internet, Firefox Android and Windows (Chrome renders WebGL through DirectX there).
- iOS versions 17.x, 18.x and 26.x as available, for OffscreenCanvas and wake lock.
- Coverage on ~80% of non-GPU logic only; no targets for shaders or UI markup.
- Playwright’s WebKit is close to Safari but does not replace a real iPhone.
