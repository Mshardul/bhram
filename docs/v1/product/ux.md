---
role: truth
created: 2026-12-19
last_updated: 2026-12-19
---

# Product and UX

The main screen is the scene plus two buttons; everything else lives in one Preferences panel that opens over a dimmed scene.

## Main screen

- Scene fills the screen and responds to touch and mouse.
- Two buttons only: **Fullscreen** and **Preferences**, stacked bottom-right, 44 px tap targets, clear of notch and home bar.
- Buttons fade 4 s after load or after the menu closes, but keep a guaranteed minimum contrast against the brightest and darkest scene frames. Full opacity while the menu is open.
- The scene’s name shows for about 3 s whenever a scene starts.
- One-time hints, each shown once, small and auto-fading: “Marks fade on their own” and “Hold still to go deeper”.
- Laptop: cursor hides after a few seconds idle. Keyboard: F fullscreen, Esc exit, arrow keys next/previous scene.
- Portrait and landscape, adapting live; the phone’s own rotation lock is respected.

## Fullscreen

| Platform | Behaviour |
| --- | --- |
| Desktop and Android | Element Fullscreen API; one exit button that fades like the others |
| iPhone, Safari tab | No element fullscreen; the Fullscreen button shows the Add to home screen hint, at most once per session |
| iPhone, installed | Standalone: no browser UI, but the status bar and home indicator remain; safe areas handled |
| iPad, Safari and installed | Tested separately |

Android back button: closes the panel first, then leaves fullscreen.

## Preferences

- Bottom sheet on phone, side panel on laptop. While open, the scene behind is dimmed and slowed for readability and battery; marks keep decaying; auto-drift pauses.
- **Quick actions row** at the top: Settle, Lock scene (defined in [Safety and wellbeing](safety.md)).
- Three segments: **Scenes | Settings | About**, opening on Scenes.
- Text comfortably large by default; pinch-zoom allowed inside the panel.
- Settings apply live; no Save button.

## Lock scene

- Turned on from the quick actions row.
- While locked: touches still paint marks; scene changes, Preferences, auto-drift and arrow keys are blocked; Fullscreen still works.
- The Preferences button shows a lock icon. Press and hold it for about 2 s (a ring fills) to unlock.
- While locked, a short hint “Hold to unlock” appears with the lock button, including after the buttons have faded, so unlock stays discoverable.

## Scene picker

- Thumbnail grid (card design in the mockup phase) with each scene’s name and a one-word descriptor (“liquid”, “tunnel”).
- Thumbnails are generated lazily on the device; a typographic card replaces any thumbnail that fails.
- Tapping a thumbnail collapses the panel to a Keep / Back bar and melts into the scene live. Dismissing the bar counts as Keep.
- Unavailable scenes stay visible, greyed: “Not available on this phone”.
- Heavy scenes not yet downloaded: “Not downloaded yet”, with **Get scene** / **Remove** buttons.

## Settings

| Setting | Options | Default |
| --- | --- | --- |
| Energy (intensity and speed) | Slider | Not decided |
| Colours | Not decided | Not decided |
| Gentle mode | On / off | Off, or on if OS reduce motion is set |
| Brightness | Slider, extending below the normal floor (extra dim) | Not decided |
| Warm night filter | On / off | Not decided |
| When Bhram opens | Last scene / Signature scene / Random scene | Last scene |
| Change scenes by itself | On / off | Off |
| Change scenes after | 5 / 10 / 15 / 30 / 60 min | 15 min |
| Advanced (collapsed): Detail | Auto / High / Medium / Low | Auto |
| Advanced (collapsed): Smoothness | 30 / 60 / Max fps | 60 |
| About this phone | Plain-language status, no tier names | Read-only |
| Add to home screen | Native prompt (Android, desktop Chromium) or illustrated steps (iOS) |  |
| Restore defaults | With confirmation |  |
| Remove downloads | With confirmation |  |

- **When Bhram opens:** Last scene restarts the last chosen scene from the beginning. Signature scene always opens the signature scene for the current tier. Random scene picks an available scene for the current tier. Every launch uses a new random seed, so movement, colours and shapes vary within that scene’s theme. Marks start cleared. If the chosen scene is unavailable, uncached, or fails to start, Bhram opens the signature scene. Never opens into a black screen.
- **Change scenes by itself** (auto-drift): melts into the next scene after the chosen time without input. It never fires during a hold-still, a transition, with the panel open, with the tab hidden or while locked. Any pointer or key input, a launch, or closing the panel restarts the timer.
- **About this phone** says, in plain words: the detail level in use, which features are missing (for example “This phone runs Bhram at Medium detail”), “Detail lowered to keep your phone cool” when that happens, and “Your screen may dim or sleep during long sessions” where wake lock is unreliable.

## About

- Trust copy: “No accounts. No camera. No microphone. No tracking. Nothing leaves your phone. You can stop anytime. Nothing is lost. If you feel dizzy, nauseated or unwell, stop.”
- About the developer.
- “What’s new”: one plain, human-written line per release. The generated changelog stays in the repo.

## First launch and banners

- **Signature experience per tier:** a WebGL2 signature scene on Full and Reduced devices; on Lite devices, a Canvas 2D signature animation that still meets R2.
- The scene starts in gentle mode under the first-launch card (see [Safety and wellbeing](safety.md)).
- If OS reduce motion is on, the card adds: “Gentle mode is on because your phone is set to reduce motion.”
- Later launches with reduce motion on: a banner with a button to turn gentle mode off, shown until dismissed once.
- Reduced or Lite devices: a one-time banner, “This phone can’t run some scenes”, linking to About this phone.
- Install hint wording: “Add Bhram to your home screen to keep your settings and offline scenes.” On iPhone, the first launch of the installed app starts fresh, because Safari and the home-screen app do not share settings or caches. After that first installed launch, the home-screen app keeps its own settings and offline scenes.

## Launch

- Opening Bhram follows **When Bhram opens** (see Settings). The scene fades in gently over a few seconds, from the beginning, with a new random seed and marks cleared.
- Each launch starts a fresh evolution. Seed, time, GPU simulation state and touch marks are not restored.
- Falls back to the signature scene for the current tier if the chosen scene is unavailable, not cached, or fails to start, if the GPU context is lost, or if a storage migration failed. A failed launch still opens a visible scene.

## Failure states

- No WebGL2: “This browser can’t show Bhram’s full visuals. Try updating, or enjoy this simple animation.” over the Lite animation.
- GPU context lost: rebuilt silently once; after repeated failures, “Graphics restarted” with a Reload scene button.
- Stored settings wiped (for example by browser eviction): defaults apply and a one-time “Settings were reset” note appears.
