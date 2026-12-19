---
role: truth
created: 2026-12-19
last_updated: 2026-12-19
---

# Interaction model

Every input is painted into one shared, persistent touch field that every scene reads. Each scene turns that input into its own visible response.

- **Capture:** Pointer Events with coalesced events where `getCoalescedEvents` exists, so fast swipes arrive as smooth paths. On browsers without coalesced events, including iOS 17.0 to 18.1, the engine interpolates between `pointermove` samples. The render loop pre-warms on pointer down, before the first move.
- **Shared touch field:** each finger’s movement is written as energy and direction into a GPU texture that persists and decays naturally. Scenes read it, plus raw pointer data if they need it. Resolution per tier and a saturation policy (what happens when many fingers paint the same area) are defined in the engine.
- **Response (mandatory in every scene):** a swipe injects directional energy and produces a visible response within the latency budget. The response belongs to that scene: its shape, colour, speed and trail can differ from every other scene. A swipe never switches scenes or opens panels.
- **Latency:** touch-to-photon latency is measured, not assumed. Input forwarded to the render worker has a queue limit and a drop policy so a busy frame never builds up lag.
- **Multi-touch:** up to 10 fingers, all equal, no cap by tier.
- **Tap:** drops a small pulse or ripple into the touch field.
- **Hold still to go deeper:** starts only after about 1 s of a still hold (finger moving less than a few pixels). Contacts the browser reports as large (a resting palm) are ignored, and it does not start while several large contacts are down. Depth builds slowly; on release it eases back over about 10 to 15 s, never a snap. Capped in gentle mode.
- **Mouse:** movement injects energy in proportion to speed; a still cursor does nothing. Holding the mouse button still triggers hold still to go deeper under the same rule.
- **System gestures blocked on the scene:** pinch-zoom, double-tap zoom, long-press menus, text selection, pull-to-refresh. The Safari-tab edge swipe for back cannot be blocked; installing the PWA removes it.
