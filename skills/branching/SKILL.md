---
name: branching
description: Branch dependencies and propagation. Use when creating a branch that builds on other work, bringing changes into a stacked branch, resolving a conflict between two branches, assembling a release candidate, or cleaning up merged branches. The model is tool-neutral; it recommends the scalable git branching tools, with install steps and exact commands in references/tooling.md.
---

# Branching

This is a **model** for thinking about branch dependencies, not a team playbook. The team's **strategy** — service line names, release cadence and environment policy — lives in the repository's `AGENTS.md`, `CLAUDE.md` or config. Read that first and treat it as the source of truth.

The vocabulary comes from [A scalable Git branching model, Revisited](https://dekrey.net/articles/scalable-git-branching-model-revisited/): a branch's **dependencies** are the work it builds on; its **dependants** are the work built on it. Use those words consistently.

## Invariants

These hold regardless of tooling.

- **Isolation until finalised.** Keep a change separate from unrelated work until its timeline and quality are confirmed, or until the other work is a real dependency.
- **Any change may have several dependencies.** Record all of them.
- **Immediate propagation.** A change in a dependency reaches every dependant promptly, one level at a time. When C depends on B and B depends on A, A merges into B first, then B into C.
- **No backward propagation.** Finished work is not merged into its dependencies automatically. Keep it isolated until the team's strategy says it is safe.
- **No branch is sacred.** Delete a branch when it is merged, superseded or corrupted. Every branch needs a start and an end.
- **Infrastructure moves out.** CI changes, package updates and framework work get their own branch so other work can depend on them.
- **Limit dependencies.** Take on a dependency only when the work needs it.

## Choose the strategy

Ask business questions before picking branch types:

| Question | What it changes |
|---|---|
| How many versions must stay maintained? | One service line (`main`), or several (`line/5.1`, `line/6.0`, a seasonal line). |
| How often do you release? | Per-feature deployment needs no release candidate. Batched releases do. |
| Do fixed environments exist besides production? | Prefer a tag on the deployed commit over a long-lived branch for QA, staging or demo. |

Start with the smallest set of branch types that fits. Add workflows only when a real release needs them.

**Done when:** you can name the service line(s), decide whether release candidates are needed, and justify every extra branch type.

## Pick a branch type

| Type | Use | Dependency shape |
|---|---|---|
| Service line | A maintained product line. Created when a new version or product line starts; deleted when maintenance ends. | Depends only on other service lines. Features, integrations and release candidates depend on it. |
| Feature | Any code change: feature, task, bugfix, infrastructure. Created when there is a reason to change code; deleted when integrated or abandoned. | Depends on a service line, other features, or an integration branch. May have feature, integration or release-candidate dependants. |
| Integration | Holds the resolution when two dependencies have a technical or logical conflict. | Usually exactly two non-release-candidate dependencies. Any branch type may depend on it. |
| Release candidate | Bundles changes for a realistic release test. Created when two or more changes need testing together; deleted when merged into the service line. | Any branch type may be a dependency, including another release candidate. Only release candidates may depend on it. |

`bugfix/`, `task/` and `infra/` are feature sub-types, not separate models.

**Done when:** the change is classified and every dependency is named and justified.

## Work the graph

1. **Establish the baseline.** Read the repo's strategy, identify the service line, and check whether the scalable git branching tools are installed (for example, `git tool-config` or the `git new` alias resolves). Read `references/tooling.md` for both install steps and exact commands. If the tools are missing, recommend installing them and offer the short setup from that reference; ask before cloning the tools or running `init.ps1`, since both change the workspace and Git config. If the user declines or the prerequisites are unavailable, apply the same invariants with plain Git and record dependencies in the tracker or a repo file so the graph stays visible.
2. **Create or continue the branch.** Declare its dependencies before the merge work starts. Add a dependency later only when the work genuinely needs it.
3. **Verify currency.** Bring dependencies up to date one level at a time and check the branch is current with them.
4. **Propagate.** Merge dependencies into dependants promptly. When two dependencies conflict, resolve it only in an integration branch and add that branch as a dependency of the dependant.
5. **Release and clean up.** Merge along the graph, then delete merged branches and prune stale dependency records.

**Done when:** the dependency graph matches the work, every dependant is current, conflicts are resolved in their own integration branches, and merged branches are gone.

## Guardrails

Keep these as hard gates, and pair each with the positive behaviour that satisfies it.

- Pushing, releasing and force flags change shared history. Run the dry run first, state what the command will do, and ask before running it for real or bypassing a currency check.
- Release candidates are rebuilt, not edited. When a dependency changes, rebuild the candidate from its dependencies.
- Currency checks are the gate. When one fails, find out why and fix the graph; escalate rather than bypassing it.
- Conflicts between two dependencies belong in an integration branch. Keep the current branch clean and report the conflict.
- Installing the tools is a separate decision. Present the recommendation and the steps, but get consent before cloning, running `init.ps1` or changing Git config.
