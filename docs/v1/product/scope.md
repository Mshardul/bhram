---
role: truth
created: 2026-12-19
last_updated: 2026-12-19
---

# Feature scope

v1 ships the core experience, the safety and comfort controls, melt transitions, hold-to-go-deeper and full multi-touch; sharing, capture and sound come later. The v1 scene list is decided in the scenes round.

| Feature | Scope | Note |
| --- | --- | --- |
| Baseline touch response in every scene | v1 | Mandatory |
| Scene-specific trails | v1 | Optional layer; some scenes have none |
| Hold still to go deeper | v1 | Still-hold detection, 10 to 15 s ease-back, capped in gentle mode |
| Melt transitions between scenes | v1 | About 2 to 3 s, crossfade fallback |
| Multi-touch, every finger equal | v1 | Up to 10 fingers |
| Settle | v1 | Quick actions row; stays on until tapped again |
| Lock scene | v1 | Press-and-hold to unlock |
| When Bhram opens | v1 | Last scene (default), Signature scene, or Random scene; new seed each launch |
| Extra dim and warm night filter | v1 | Post-processing |
| Scene name on start, one-time hints | v1 |  |
| Change scenes by itself (auto-drift) | v1 | Off by default |
| Energy, Colours, gentle mode, brightness | v1 | Settings |
| Detail and Smoothness | v1 | Under Advanced |
| First-launch card, wake lock, keyboard shortcuts | v1 |  |
| Afterimage illusions | Scene idea | Only after a safety review |
| “Changed from defaults” summary | Later |  |
| Favourites / presets | Later |  |
| Save frame as image | Later |  |
| Record clip | Later |  |
| Journey mode | Later | Timed arc across scenes |
| Deeper the longer you stay | Later |  |
| Mood palettes | Later |  |
| ChromaDepth palette | Later |  |
| TV / projector mode | Later |  |
| Sleep timer, breathing guide, battery saver | Later |  |
| Haptics | Later | Android only |
| Shareable links | Later | URL parameters, no router |
| Ambient sound, music-reactive via mic | Later |  |
| WebGPU-only premium scenes | Later |  |
| Restart scene | Dropped | A launch already starts the scene from the beginning |
| Pause motion | Dropped | Overwhelm uses Settle, gentle mode, brightness, or leaving the app |
| Clear marks | Dropped | Marks fade on their own, including while Preferences is open |
| Extra on-screen controls (next/previous, clock, edge handle) | Dropped | Two buttons only |
| Two-finger swipe for next/previous | Dropped | Clashes with multi-touch painting |
| In-app rotation lock | Dropped | iOS web apps cannot lock orientation; the phone’s own lock is respected |
| Face-down pause | Dropped | Needs motion-sensor permission prompts on iPhone |
| Low-battery dimming | Dropped | Safari does not expose battery level |
| Tap to skip a melt | Dropped | Taps paint; melts are kept short instead |
| Per-scene gestures (pinch, rotate) for users | Dropped | Scenes move on their own |
| Tilt to steer | Dropped |  |
| Randomise | Dropped | Mid-session randomise stays out; **When Bhram opens** can still pick a random scene at launch |
| Symmetry control | Dropped |  |
| Idle screensaver mode, wallpaper or screensaver from the app | Dropped |  |
| Camera kaleidoscope | Dropped |  |
