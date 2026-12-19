---
role: plan
created: 2026-12-19
last_updated: 2026-12-19
status: open
---

# Plans

Work is planned in epics. Tickets live in [tickets.md](../tickets.md) and name their epic. Status is stored only in the ticket table and in each plan's frontmatter.

## Plans

| Plan | Covers |
| --- | --- |
| [repo-setup.md](repo-setup.md) | The repo skeleton: toolchain, hooks, CI, deploy, docs, `.claude` |
| [Build order and open items](../v1/delivery/plan.md) | The vertical-slice order and the open decisions |

There are no phase files. A phase file is added when a plan needs one.

## Epics

IDs are global and never reused. Epics E02 to E10 are the nine steps of the build order, in order. Tickets are written for an epic only when it is next.

| Epic | Name | Source |
| --- | --- | --- |
| E01 | Repo skeleton | [repo-setup.md](repo-setup.md) |
| E02 | Provisional safety and gentle-mode numbers | Build order step 1 |
| E03 | Signature scene and one contrasting scene | Build order step 2 |
| E04 | Engine API that fits those scenes | Build order step 3 |
| E05 | Shared touch field baseline in both scenes | Build order step 4 |
| E06 | Detail controller and tier detection on real devices | Build order step 5 |
| E07 | PWA shell, offline contract, settings, first-launch card | Build order step 6 |
| E08 | Melt transition with crossfade fallback | Build order step 7 |
| E09 | Scene picker and the remaining scenes | Build order step 8 |
| E10 | Refresh safety, gentle-mode, thermal and size numbers from devices | Build order step 9 |
| E11 | Mockups: panel material, accent colour, picker cards, icon, splash, wordmark | [repo-setup.md](repo-setup.md); runs after E06 and before E07 |
