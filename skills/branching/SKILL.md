---
name: branching
description: Branch dependencies and propagation with the scalable git branching tools (git new, add-deps, pull-deps, show-deps, rc, release). Use when creating or updating a stacked branch, pulling changes from a branch's dependencies, resolving a conflict between dependencies, assembling a release candidate, cleaning up merged branches, or establishing a repo's branching strategy in `BRANCHING.md`.
---

# Branching

This is a **model** for thinking about branch dependencies, not a team playbook. The team's **strategy** lives in `BRANCHING.md` at the repo root and is the source of truth for branch names, branch types and release cadence. Branch names in this skill's examples are placeholders.

The vocabulary comes from [A scalable Git branching model, Revisited](https://dekrey.net/articles/scalable-git-branching-model-revisited/): a branch's **dependencies** are the work it builds on; its **dependants** are the work built on it. The article spells the word both *Dependents* and *dependants*; this skill uses *dependants* consistently.

The [scalable git branching tools](https://github.com/darkpatternsdigital/scalable-git-branching-tools) implement this model. They record the graph in a shared `$dependencies` branch that is pushed with the rest of the work, so the whole team sees the same graph, and they enforce the currency checks. Prefer them when they are installed or can be installed. Without them, plain Git can follow the same invariants.

## Invariants

The first seven are the article's principles; the last is derived from them. All hold regardless of tooling.

- **Isolation until finalised.** Keep a change separate from unrelated work until its timeline and quality are confirmed, or until the other work is a real dependency.
- **Multiple dependencies.** Any change may have several dependencies; record all of them.
- **Immediate propagation to dependants.** A change in a dependency reaches every dependant promptly, one level at a time. When C depends on B and B depends on A, A merges into B first, then B into C.
- **No backwards propagation.** Merge code-complete work into its dependants; never merge it back into its dependencies until the team's strategy says it is safe.
- **No branch is sacred.** Delete a branch when it is merged, superseded or corrupted. Every branch needs a start and an end.
- **Move infrastructure out.** CI changes, package updates and framework work get their own branch so other work can depend on them.
- **Limit dependencies.** Take on a dependency only when the work needs it; otherwise stay independent.
- **Service lines carry versions; environments are tags.** A service line carries the newest release for its line, so a fixed environment is a tag on the deployed commit, not a long-lived branch.

## Branch types

Use only the types the strategy allows. This table defines the model, not permission to add every type.

| Type | Use | Dependency shape |
|---|---|---|
| Service line | A maintained line of the product, application or library. Created when a new product line starts, or when an older version must stay maintained; deleted when maintenance ends. | Depends only on other service lines. |
| Feature | Any code change. Created when there is a reason to change code; deleted when integrated or abandoned. | Depends on a service line, other features, or an integration branch. |
| Integration | Holds only the resolution when two or more dependencies conflict, for example a three-way conflict. | Two or more dependencies, never a release candidate. Any branch type may depend on it. |
| Release candidate | Bundles changes for a realistic release test. Created when two or more changes need testing together; deleted when merged into the service line. Rebuilt, never edited. | Any branch type may be a dependency. Only release candidates may depend on it. |

Bug fix, task and infrastructure branches are feature sub-types, not separate types. Their naming is a strategy decision; see `references/strategy.md`.

## Before you start

- **Strategy:** Read `BRANCHING.md`, or the repo's existing strategy location, before you create a branch (including an integration branch or a release candidate) or choose its name. Other branch work does not need it. If no strategy exists, follow `references/strategy.md` to establish one first. Do not invent rules mid-task.
- **Tools:** Run the tool commands directly. When Git answers `'<command>' is not a git command`, the tools are missing: **stop and ask the user to install them** before any other branch work. In that message, say the tools are missing, show the steps from `references/install.md`, and ask whether to install them now. Wait for the answer. Switch to plain Git only after the user declines, in this conversation or in a decision recorded in memory or repo notes, or when the prerequisites are unavailable. Record a new decline in memory if you have it, so the question is asked once per repo.

## Commands

Every command fetches first. The commands that change branches push when there is a remote: `new`, `add-deps` and `pull-deps` here, and the commands in `references/advanced.md`. Common flags:

- `-dryRun` tests the change without pushing. See Guardrails for when to use it.
- `-target <branch>` acts on a branch other than the current one.
- `-comment "..."` adds a note to the dependency-tracking commit. `git new` limits it to 25 characters.
- `-noFetch` skips the fetch. Only the read-only commands and `git release` accept it.

Branch lists are comma-separated: `-dependencyBranches feature/a,feature/b`.

A command that updates the checked-out branch refuses to run on a dirty working tree (`Git working directory is not clean`). Commit first, or stash around the command and restore afterwards.

### Start a branch

```powershell
git new feature/<ticket>-slug
git new feature/<ticket>-slug -dependencyBranches feature/<a>,feature/<b>
git new feature/<ticket>-slug -fromCurrent
```

Without dependencies, `git new` branches from the default service line and records it as the dependency. `-fromCurrent` adds the current branch as a dependency. Declare every dependency the work needs when the branch is created.

### Add a dependency later

```powershell
git add-deps feature/<a>[,feature/<b>] [-target <branch>]
```

Only when the work needs it. On a branch the tools do not track yet, `git add-deps main` starts tracking it with the service line as its dependency. The branch must already exist on the remote; push a new local branch first. In a repo with no dependency-tracking branch yet, this creates it.

### Stay current

```powershell
git pull-deps -recurse
git verify-updated -recurse
```

`git pull-deps` merges every dependency into the branch. With `-recurse` it first updates the dependencies' own dependencies, one level at a time, and stops at the first failure so unrelated conflicts are not reported. Without `-recurse` it merges what the dependencies hold now, but does not check that they are current. `git verify-updated` is read-only and reports whether the branch is current.

### Inspect the graph

```powershell
git show-deps [-target <branch>] [-recurse]
git show-dependants [-target <branch>] [-recurse]
```

Both are read-only. `-recurse` walks the whole chain.

### Resolve a conflict between dependencies

Do not resolve it in the dependant. Create an integration branch from the conflicting dependencies, resolve the conflict there and nowhere else, then make the dependant depend on it:

```powershell
git new integrate/<a>-<b> -dependencyBranches feature/<a>,feature/<b>
git add-deps integrate/<a>-<b> -target feature/<dependant>
```

Make no other change on an integration branch.

When one of the conflicting dependencies later gets the other's changes, release the integration branch into it. For example, `integrate/<a>-<b>` joins `feature/<a>` and `feature/<b>`, and `feature/<a>` merges into a dependency of `feature/<b>`. When `feature/<b>` pulls that dependency, it gets the same conflict that `integrate/<a>-<b>` already resolved. Do not resolve it again in `feature/<b>`. Release the integration branch into it instead:

```powershell
git release integrate/<a>-<b> feature/<b> -dryRun
```

Before the release deletes the integration branch, change each pull request that targets `integrate/<a>-<b>` to target `feature/<b>`. Most platforms close a pull request when its target branch is deleted.

### Release candidates, release and cleanup

Read `references/advanced.md` to build or rebuild a release candidate, release a branch into a service line, clean up after a pull request merge, restructure the graph, or prune stale tracking.

## Plain Git

Without the tools, follow the same steps by hand: create the branch from its dependencies, record them where the team can see them, merge (never rebase) each dependency into its dependants one level at a time, and delete merged branches.

## Guardrails

- **Use merges, not rebases.** Rebasing rewrites shared history and breaks the dependency graph. When the tools are installed, use `git pull-deps` instead of `git merge` or `git rebase` with a dependency, so the tracked graph stays accurate.
- **Update before work.** Before starting or continuing work on a branch with dependencies other than the service line, run `git pull-deps -recurse`. If it reports a conflict, stop and report what conflicted. If an integration branch already resolves that conflict, release the integration branch into the current branch, as described in "Resolve a conflict between dependencies".
- **Ask before changing other work.** The tools push to the shared remote. Run `git new`, `git add-deps` and `git pull-deps` on the branch you are working on without asking, including the dependency updates that `-recurse` pushes, and say what they pushed. For anything else, such as `-target` on another branch, release candidates, `git release`, `git refactor-deps` and the audit commands, run `-dryRun` first, state what the command will change, and get consent before running it for real.
- **Never bypass a check without consent.** Do not use `-force`, `-allowOutOfDate` or `-allowNoDependencies` unless the user agrees. When a currency check fails, find out why and fix the graph.
- **Conflicts between dependencies go in an integration branch.** Keep the current branch clean.
- **Rebuild release candidates; never edit them.**
- **Let the tools delete branches.** Use `git release` (with `-cleanupOnly` after a pull request merge) instead of deleting a tracked branch by hand, so the tracking stays correct.
- **Ask to install as soon as the tools are missing; install only with consent.** Get consent before cloning the tools, running `init.ps1` or changing Git config.
