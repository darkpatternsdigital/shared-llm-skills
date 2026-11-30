# Establishing the branching strategy

Read this only when the repository has no `BRANCHING.md` and no equivalent strategy in `AGENTS.md`, `CLAUDE.md` or config. Follow it before creating or moving any branch. Keep one root `BRANCHING.md`; there is no map file.

## Find the facts

Find the facts yourself; do not ask the user for anything you can read. Look in `AGENTS.md`, `CLAUDE.md`, `README.md`, `CONTRIBUTING.md`, docs and release notes, plus `git branch -a`, `git tag`, recent history, CI, deployment config and version files. Challenge any stated fact that contradicts what you found, and say what you found.

## Model facts are not decisions

Environments, dependency stacking and cleanup are model facts from the invariants in `SKILL.md`. Do not put them to the user or record them as repo decisions.

## Repo decisions

The remaining checks are genuine decisions. Work them in order and choose the smallest structure the evidence supports:

| Check | Decide | Smallest answer |
|---|---|---|
| Maintained service lines | How many lines need to stay maintained? | One: `main`. Add `line/<version>` for an older supported version, or a named line for a separate product or seasonal release. |
| Release cadence | Is each change released on its own or batched? | Per change. Add release candidates only when changes must be tested together. |
| Feature sub-types | Are there distinctions between different kinds of feature branches, such as bugfixes, CI/CD corrections, hotfixes or documentation chores? | One `feature/` pattern. Add sub-types only when the team already uses them. |
| Naming | What pattern does each branch type in use follow? | `feature/<ticket>-slug` by default; add a sub-type prefix only if the team uses one. Integration is always listed: `integrate/<a>-<b>`. `rc/<version-or-date>` only when release candidates are used. Types not listed are not allowed. |

### Feature sub-types

The model has one feature branch type. Sub-types are optional naming conventions; choose the smallest set the repo uses:

- `feature/<ticket>-slug` — new or changed behaviour.
- `bugfix/<ticket>-slug` — corrects existing behaviour without adding new behaviour.
- `task/<ticket>-slug` — chores that do not change behaviour, such as docs or tests.
- `infra/<ticket>-slug` — CI, package updates and framework work.

Use `feature/` alone unless the team already routes sub-types through review, CI or release. Every sub-type is still a feature branch.

## Write the file

Create one root `BRANCHING.md` and write each decision into it **as soon as it settles**. Update the file in place when a decision changes. Do not hold a draft for later or wait for confirmation. Follow `BRANCHING-FORMAT.md` for the structure and writing rules.

**Done when:** every decision has an answer in `BRANCHING.md` and each answer matches the repo's evidence.
