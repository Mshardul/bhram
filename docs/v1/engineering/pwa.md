---
role: truth
created: 2026-12-19
last_updated: 2026-12-19
---

# PWA, offline and state

Everything except heavy scenes works offline after the first launch, updates never interrupt a session, and all data stays on the device.

## Offline contract

| Content | Offline when |
| --- | --- |
| App shell and signature scene | After the first launch (precached at install) |
| All light scenes | After the first launch (precached at install) |
| Heavy scenes | Only after Get scene |
| A heavy scene not downloaded | Greyed, “Not downloaded yet” |

Each case is tested with the network disabled.

## PWA

- **Service worker:** the build generates the hashed precache list; a custom service worker built from Workbox modules handles caching and heavy-scene downloads. It lives at `/bhram/sw.js` with scope `/bhram/`.
- **Updates:** no `skipWaiting()` and no `clients.claim()`. Registered with `updateViaCache: 'none'`; checks for an update on every launch, downloads it quietly and applies it on the next launch, never mid-session. A two-deploy test proves this.
- **Kill switch:** `?sw-reset` unregisters Bhram’s service worker and clears only `bhram:` caches, then reloads. The rollback checklist also includes shipping a worker whose only job is to unregister itself, if a bad deploy pins clients.
- **Eviction:** persistent storage is requested, which helps on Chromium browsers. It does not stop iOS from clearing a Safari tab’s data after about 7 days without use; installed home-screen apps are exempt. The app therefore says “Add Bhram to your home screen to keep your settings and offline scenes”, and never claims storage is protected in Safari tabs.
- **iPhone install storage:** a home-screen app does not inherit Safari `localStorage`, IndexedDB, or Cache Storage. Cookies may copy once; settings, thumbnails and offline scenes do not. The first installed launch is a fresh start. After that, the installed app keeps its own data.
- **Manifest:** display fullscreen (honoured on Android; iOS shows installed apps as standalone), black background and theme colour, any orientation, and `id`, `start_url` and `scope` pinned to `/bhram/`. Icons after the mockup phase.
- **Wake lock:** Screen Wake Lock API only, no hidden-video hack. Requested on start and re-acquired whenever the app returns to the foreground; release events handled. On iPhone it works in Safari tabs from iOS 16.4, but in installed home-screen apps only from iOS 18.4 ([Safari 18.4 release notes](https://developer.apple.com/documentation/safari-release-notes/safari-18_4-release-notes)). Where it is missing or unreliable (installed on iOS 17.0 to 18.3), About this phone says “Your screen may dim or sleep during long sessions”. Low-power-mode behaviour is tested.
- **Install:** native prompt on Android and desktop Chromium; illustrated Share > Add to Home Screen steps on iOS.

## State and persistence

| State | Storage | Why |
| --- | --- | --- |
| Settings and one-time flags | localStorage | Read synchronously at startup and handed to the engine, so the first frame is already correct |
| Last chosen scene | localStorage | Saved whenever a scene starts, so **When Bhram opens** can restart it |
| Downloaded heavy scenes list | localStorage | Small |
| Thumbnails, precomputed data | IndexedDB via a tiny wrapper (under 1 KB) | Binary, larger |

- **Data flow:** the UI owns settings, saves them (batched) and sends them to the engine. The engine never writes settings; it only reports events back.
- **Versioning:** stored data carries a schema version; updates migrate old data, drop unknown keys and reset invalid values to defaults. Empty or wiped storage starts from defaults with a one-time “Settings were reset” note.
- **Namespacing:** every storage key, database and cache name is prefixed `bhram:`. Restore defaults and Remove downloads touch only that namespace.
- **Analytics:** none in v1. Any later analytics must be opt-in, privacy-respecting and cookie-free.
