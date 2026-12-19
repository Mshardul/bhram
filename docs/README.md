---
role: truth
created: 2026-12-19
last_updated: 2026-12-19
---

# Docs

Project documents for Bhram. The repo is public, so every doc is written for one audience and has no `audience` field.

## Layout

| Path | Content |
| --- | --- |
| [`v1/`](v1/README.md) | The v1 spec, split by concern: `product/` (what the app is and how it behaves), `engineering/` (how it is built), `delivery/` (tooling, hosting, testing) |
| [`plans/`](plans/index.md) | Epics and open plans |
| [`tickets.md`](tickets.md) | Every ticket of the repo, in one table |
| `conventions.md` | Code, testing and commit rules of the repo |
| `mockups.md`, `mockups/` | The mockup spec and the static HTML mockups |

The original single-file spec at the repo root points here.

## Document roles

Every markdown file has exactly one role.

| Role | Holds | How it changes |
| --- | --- | --- |
| `truth` | How things are now: the spec, conventions, checklists | Edited in place. The body has no history, status or to-do notes |
| `plan` | What is intended next: plans, open-item lists | Edited in place while open. When finished, set `status: done` and move it to an `archive/` folder next to it. A dropped plan is deleted, or kept with `status: dropped` |

- A truth file never says "planned", "provisional", "not decided", "deferred" or "changed from". Those belong in a plan. A truth file may link to the plan that settles it.
- The v1 spec files are truth and are edited in place. When a plan settles an open item, the same change updates the spec file and ticks the item.
- History lives in `git log`. There is no changelog file inside a truth file.
- One fact lives in one file. Link to the owner instead of repeating it.
- Write short bullets, not paragraphs. Say what matters and nothing else.
- Only the repo root is named `README.md`. A folder with several files has an `index.md`. A one-file topic is a named file.

## Metadata

Every markdown file starts with this block:

```
---
role: truth | plan
created: YYYY-MM-DD
last_updated: YYYY-MM-DD
status: open | done | dropped   (plans only)
---
```

- `created` never changes.
- `last_updated` changes in the same commit as the content.

## Recording decisions

- A decision is written into the file that owns it in the same change that makes it. Chat is not a record.
- Open decisions live in the open-items list in [Build order and open items](v1/delivery/plan.md) and move into the owning spec file when settled.
