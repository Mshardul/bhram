---
role: truth
created: 2026-12-19
last_updated: 2026-12-19
---

# Performance and device adaptation

Each tier has a thermal budget that is a hard limit; visual richness is maximised inside it, and first-load size comes last.

- **Frame rate:** each scene declares its needs. Slow scenes may idle at 30 to 45 fps (checked per scene for visible choppiness) and return to full rate on touch, with the loop pre-warmed on pointer down. The Smoothness setting (30 / 60 / Max, default 60) is a cap scenes never exceed.
- **Resolution:** rendering scales from logical screen size, not physical pixels, then upscales. Glow and similar effects run at half or quarter resolution. Each detail level sets render scale, raymarch step count and which post effects are on.
- **Auto detail controller:** driven by frame-time percentiles, not single frames (GPU timers are unreliable on mobile). Hysteresis: drops after about 1 s of missed frames, rises after about 10 s of headroom; changes blend in gradually. Ignores the first frames after a scene switch or melt, resets its baseline per scene, and pauses while the tab is hidden or the panel is open.
- **Heat:** early detection from the frame-time trend. A cool-down step lowers render scale before frames start dropping. Reduced and Lite devices start at conservative detail. Thresholds are set during the vertical slice.
- **Panel open:** the dimmed scene behind Preferences renders at lower frame rate and scale.
- **Memory:** numeric budgets per tier (render-target MB, texture MB per scene, number of simultaneous render targets, transition overhead), set during the vertical slice and enforced by the scene loader. A scene’s GPU resources are freed once a transition completes.
- **Core size:** 50 KB gzipped is the starting target. Keep it as low as possible. It is measured during the vertical slice; any change needs the owner’s approval. The build fails above the currently approved number.
- **Debug overlay:** opened with `?debug`; shows fps, frame time, detail level, render scale and tier. Never shown to normal users.

## Caching and invalidation

WebGL cannot save compiled shaders to disk; browsers keep their own internal caches, outside our control.

| What | Where it is kept | How it is invalidated |
| --- | --- | --- |
| App shell, light scenes, shaders | Service worker cache, content-hashed filenames | A new deploy brings new hashes; old files are purged when the update activates on the next launch |
| Heavy scenes | Service worker cache, on explicit download | Remove downloads, or a new version |
| Compiled shader programs | Memory, for current, next likely and recent scenes | Least-recently-used eviction within the memory budget |
| Thumbnails | IndexedDB, keyed by scene, scene version and device tier | Key changes when scene or tier changes |
| Precomputed data (noise textures, lookup tables) | Generated on the GPU at startup, or IndexedDB keyed by version | Version key |

Background compile order: current scene, then the scene the picker or auto-drift will most likely switch to, then others during idle time.
