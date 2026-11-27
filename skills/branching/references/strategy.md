# Establishing the branching strategy

Read this only when the repository has no `BRANCHING.md` and no equivalent strategy in `AGENTS.md`, `CLAUDE.md` or config. Follow it before creating or moving any branch. Keep one root `BRANCHING.md`; there is no map file.

## Find the facts

Find the facts yourself; do not ask the user for anything you can read. Look in `AGENTS.md`, `CLAUDE.md`, `README.md`, `CONTRIBUTING.md`, docs and release notes, plus `git branch -a`, `git tag`, recent history, CI, deployment config and version files. Challenge any stated fact that contradicts what you found, and say what you found.

## Model facts are not decisions

Environments, dependency stacking and cleanup follow from the invariants in `SKILL.md`: the service line carries the latest version for that service line (e.g. production, v2.4.x for software that maintains minor versions); fixed environments are tags on the deployed commit, never long-lived branches; dependencies are taken on only when needed; branches are deleted once merged, superseded or abandoned. Do not put these to the user or record them as repo decisions.

## Repo decisions

The remaining checks are genuine decisions. Work them in order and choose the smallest structure the evidence supports:

| Check | Decide | Smallest answer |
|---|---|---|
| Maintained service lines | How many lines need to stay maintained? | One: `main`. Add `line/<version>` only where an older version is actually supported. |
| Release cadence | Is each change released on its own or batched? | Per change. Release candidates only for batched releases. |
| Feature sub-types | Are there distinctions between different kinds of feature branches, such as used for bugfixes, CI/CD corrections, hotfixes, documentation chores, etc.? | Feature branches only; no distinct sub-types. |
| Naming | What pattern does each branch type in use follow? | `feature/<ticket>-slug`, `integrate/<a>-<b>`, `rc/<version-or-date>`. |

## Write the file

Create one root `BRANCHING.md` and write each decision into it **as soon as it settles**. Update the file in place when a decision changes. Do not hold a draft for later or wait for confirmation. Follow `BRANCHING-FORMAT.md` for the structure and writing rules.

**Done when:** every decision has an answer in `BRANCHING.md` and each answer matches the repo's evidence.
