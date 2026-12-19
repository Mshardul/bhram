---
role: truth
created: 2026-12-19
last_updated: 2026-12-19
---

# Rendering and scene engine

A custom WebGL2 engine, rendering in a Web Worker where it works reliably, built around persistent GPU state, with a thin seam left for WebGPU scenes later.

## Rendering technology

- **WebGL2 is the base.** The engine keeps only a thin render-backend interface for what WebGL2 needs; no WebGPU code until a real WebGPU scene exists. WebGPU-only premium scenes remain the later direction.
- **3D is mainly raymarched:** whole worlds computed in shaders (fractals, tunnels, liquid geometry). A mesh scene may pull in three.js individually if it needs one.
- **Heavy simulations** (GPU fluids, hundreds of thousands of particles) run on WebGL2.
- **Scene loading:** light scenes are precached; heavy scenes download only on request.

## Persistent GPU state and half-float

- R1 depends on ping-pong render targets in half-float (RGBA16F) textures, read and rewritten every frame. Half-float keeps fine values and negative values, so marks fade smoothly instead of sticking or vanishing abruptly.
- Rendering to RGBA16F is enabled through [`EXT_color_buffer_half_float`](https://developer.mozilla.org/docs/Web/API/EXT_color_buffer_half_float) or `EXT_color_buffer_float`, whichever exists. RGBA32F is never used: iOS can expose 32-bit float render targets, but it lacks `EXT_float_blend` and float32 linear filtering, so half-float is the portable format. Framebuffer completeness is checked; a scene never runs on a silently broken framebuffer.
- **Without half-float rendering:** the shared touch field stores each value across two 8-bit channels (65,536 levels), so touch keeps working smoothly everywhere. Scenes whose simulations need half-float show as unavailable, with a reason.

## Scene engine

- **Where it runs:** OffscreenCanvas in a Web Worker, so UI work cannot cause jank. When worker rendering is unavailable, the same engine runs on the main thread; this never makes scenes unavailable. Safari supports WebGL in OffscreenCanvas from 17.0 but has known OffscreenCanvas bugs (such as flicker); if real-device tests reproduce them, Safari uses the main-thread path.
- **What a scene is:** a code module with an engine API (create persistent buffers, run passes, read input). A declarative multi-pass helper covers most scenes; complex ones use raw access.
- **Shared post-processing pipeline:** glow (bloom), chromatic aberration, grain, tone mapping, brightness, extra dim and the warm night filter; each scene sets its own levels within the safety limits.
- **Long sessions:** time is wrapped and each scene gets stable phase values, so hour three is as smooth as minute one.
- **Melt transitions:** about 2 to 3 s, both scenes rendering. If frame time exceeds a threshold, the melt falls back to a crossfade; if frames collapse, it is cancelled. Never runs while the tab is hidden. Old touch marks fade out during the melt.
- **Shader compilation:** compiled in the background where `KHR_parallel_shader_compile` exists; elsewhere, compiled on first use behind a transition cover. Each tier has a maximum compile time; a scene that exceeds it is simplified or unavailable on that tier.
- **GPU context loss:** stop the loop, prevent the default, rebuild every resource on restore and drop old references. Silent once; then retry with backoff; after repeated failures, “Graphics restarted” with Reload scene.
- **Per-scene budgets,** enforced by the scene loader, with numbers set during the vertical slice: JS size (gzipped), shader count and size, raymarch steps at default quality, texture memory at default and maximum quality, compile time, first-frame time on the floor device, download size for heavy scenes.
- **Scene metadata** declares: UI motion profile, required capabilities, version, light or heavy, frame-rate needs, budgets.
- **Engine-to-UI events:** current detail level, scene accent colour, UI motion profile.
