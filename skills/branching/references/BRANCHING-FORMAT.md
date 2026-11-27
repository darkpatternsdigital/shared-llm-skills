# BRANCHING.md Format

`BRANCHING.md` records the branching decisions for one repo. Model facts live in the `branching` skill's invariants, not here. No commands, tool names or config paths belong in this file; those live in repo config or `references/tooling.md`.

## Structure

```md
# Branching strategy

{One or two sentences: how this repo uses branches and why.}

_Model: [A scalable Git branching model, Revisited](https://dekrey.net/articles/scalable-git-branching-model-revisited/)_

## Maintained service lines

**Latest version**: `main`
The maintained service line, plus any older versions kept alive.
_Avoid_: `master`, a long-lived line per environment

## Release cadence

**Per change**:
Each merged change is released on its own.
_Avoid_: batched releases and release candidates

## Naming

**Feature**: `feature/<ticket>-slug`
Every code change uses this pattern.
_Avoid_: ad-hoc prefixes, branch names with no ticket

**Bug Fixes**: `bugfix/<ticket>-slug`
A feature sub-type for corrections to existing features that do not introduce new ones.
_Avoid_: branch names with no ticket
```

## Rules

- **Be opinionated.** Pick one canonical name or pattern for each decision and list rejected alternatives under `_Avoid_`.
- **Keep entries tight.** One or two sentences per entry. Define what the thing IS, not how to run a command.
- **Bold other strategy terms** inside an entry, for example **Feature** or **Service line**, and let the sentence say how they relate.
- **Only include decisions specific to this repo.** Model facts and general git concepts do not belong, even if the repo uses them heavily. Before adding an entry, ask: is this a choice this repo made, or something the branching model already dictates? Only the former belongs.
- **Group entries under subheadings** when natural clusters emerge. A short flat list is fine when the strategy is simple.
- **Create lazily.** Write `BRANCHING.md` when the first decision is settled, and update it in place when a decision changes. Do not add placeholder sections for decisions not yet made.
- **Link the model once.** Keep the source line near the top; do not repeat the link in individual entries.

## One file per repo

A single root `BRANCHING.md` is enough, even when the repo maintains several service lines; list them under **Maintained service lines**.
