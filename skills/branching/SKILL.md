---
name: branching
description: Branch dependencies and propagation. Use when creating or updating a stacked branch, resolving a conflict between dependencies, assembling a release candidate, cleaning up merged branches, or establishing a repo's branching strategy in `BRANCHING.md`.
---

# Branching

This is a **model** for thinking about branch dependencies, not a team playbook. The team's **strategy** lives in `BRANCHING.md` at the repo root. Read it before any branch work and treat it as the source of truth.

The vocabulary comes from [A scalable Git branching model, Revisited](https://dekrey.net/articles/scalable-git-branching-model-revisited/): a branch's **dependencies** are the work it builds on; its **dependants** are the work built on it. The article spells the word both *Dependents* and *dependants*; this skill uses *dependants* consistently.

The [scalable git branching tools](https://github.com/darkpatternsdigital/scalable-git-branching-tools) implement this model. Prefer them when they are installed or can be installed: they record the graph in a shared `$dependencies` branch and enforce the currency checks. They are optional; plain Git can follow the same invariants.

## Install scalable git branching tools

Prerequisites: PowerShell 7+ and Git 2.41+. Clone the tools once per project if projects need different versions, then run `init.ps1` from inside the repository that will use them:

```powershell
git clone https://github.com/DarkPatternsDigital/scalable-git-branching-tools.git ../scalable-git-branching-tools
../scalable-git-branching-tools/init.ps1
git tool-config -defaultServiceLine main
```

If the remote is not the first one, set it explicitly with `git tool-config -remote <name>`. Azure DevOps and similar servers may need `git tool-config -disableAtomicPush`. `git tool-update` updates the tools.

Dependencies are recorded in a `$dependencies` branch that is pushed with the rest of the work, so the whole team sees the same graph.

## Flags that recur

- `-dryRun` tests a merge without pushing. Use it before a mutating command to see what would happen.
- `-force` bypasses currency checks. Only use when the change is small and you understand the risk.
- `-target` applies changes to a branch other than the current.
- `-noFetch` accelerates the commands by skipping a fetch check.
- `-comment "..."` adds a note to the dependency-tracking commit.

## Commands

- `git tool-init` - Initialize a new branch with dependencies
- `git tool-check` - Check current branch's currency against its dependencies
- `git tool-merge` - Merge dependencies into the current branch
- `git tool-propagate` - Propagate changes to dependants
- `git tool-release` - Release and clean up branches
- `git tool-config` - Configure tool settings
- `git tool-update` - Update the tools to the latest version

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

## Pick a branch type

Use only the types the settled strategy allows. This table defines the model, not permission to add every type.

| Type | Use | Dependency shape |
|---|---|---|
| Service line | A maintained line of the product, application or library. Created when a new product line starts, or when an older version must stay maintained; deleted when maintenance ends. | Depends only on other service lines. Features, integrations and release candidates depend on it. |
| Feature | Any code change. Created when there is a reason to change code; deleted when integrated or abandoned. | Depends on a service line, other features, or an integration branch. May have feature, integration or release-candidate dependants. |
| Integration | Holds the resolution when two dependencies have a technical or logical conflict. | Exactly two dependencies, unless all are integration branches; never a release candidate. Any branch type may depend on it. |
| Release candidate | Bundles changes for a realistic release test. Created when two or more changes need testing together; deleted when merged into the service line. | Any branch type may be a dependency, including another release candidate. Only release candidates may depend on it. |

`bugfix/`, `task/` and `infra/` are feature sub-types, not separate models. Their naming is a strategy decision; see `references/strategy.md`.

**Done when:** the change is classified using the strategy and every dependency is named and justified.

## Work the graph

### Step 1: Establish the baseline
Read `BRANCHING.md`, or the repo's existing strategy location. If none exists, read `references/strategy.md` and establish one first; do not invent rules mid-task.
    - Identify the service line.
    - Check whether the scalable git branching tools are installed.
    - If they are missing, recommend installing them once per repo and offer the setup steps from the tooling section above. Treat installation as a separate decision; see Guardrails.
    - If the user declines or the prerequisites are unavailable, apply the same invariants with plain Git and record dependencies in the tracker or a repo file so the graph stays visible.
    
**Done when:** The strategy is settled and either the tools are installed or the plain-Git fallback is agreed.

### Step 2: Create or continue the branch
Declare its dependencies, or state that it has none, before the merge work starts. Add a dependency later only when the work genuinely needs it.

```powershell
git new <branch>
git new <branch> -dependencyBranches <branch-1>/<branch-2>
git new <branch> -fromCurrent -comment "builds on current work"
git add-deps <dependency-branch> [-target <branch>]
```

`git new` branches from the default service line unless dependencies are given. `-fromCurrent` adds the current branch as a dependency. `git add-deps` adds dependencies after creation.
    
**Done when:** The branch has been created with correct dependencies identified and documented.

### Step 3: Verify currency
Merge dependencies into the branch one level at a time, never rebase, and check the branch is current with them.
    
**Done when:** All dependencies are properly merged into the branch and the branch is current with all its dependencies.

### Step 4: Propagate
Merge dependencies into dependants promptly. When two dependencies conflict, resolve it only in an integration branch and add that branch as a dependency of the dependant.
    
**Done when:** All dependants are updated with the latest changes from their dependencies, conflicts are resolved properly in integration branches.

### Step 5: Release and clean up
Merge along the graph, then delete merged branches and prune stale dependency records.
    
**Done when:** The dependency graph matches the work, every dependant is current, conflicts are resolved in their own integration branches, and merged branches are gone.

## Tool Usage Decision Points

When working with branches, make decisions about tool usage:

1. **Use scalable git branching tools when available**: 
   - These provide better tracking of dependencies
   - They enforce currency checks automatically
   - They maintain a shared dependency graph

2. **Fallback to plain Git when tools are not available**:
   - Apply the same invariants manually
   - Record dependencies in tracker or repo file
   - Maintain visibility of branch relationships

3. **Decision criteria for tool usage**:
   - Tools installed and working properly → Use tools
   - Tools not available or declined → Use plain Git with manual tracking
   - New repository → Install tools if possible, otherwise establish manual process

**Done when:** The appropriate approach (tools vs. plain Git) has been chosen based on availability and circumstances.

## Guardrails

Keep these as hard gates, and pair each with the positive behaviour that satisfies it.

- **Do not rebase.** Rebasing rewrites shared history and breaks the dependency graph, currency checks and branch state. Propagate with merges, and resolve conflicts in an integration branch. If a branch needs tidying, merge instead.
- Pushing, releasing and force flags change shared history. Run the dry run first, state what the command will do, and ask before running it for real or bypassing a currency check.
- Release candidates are rebuilt, not edited. When a dependency changes, rebuild the candidate from its dependencies.
- Currency checks are the gate. When one fails, find out why and fix the graph; escalate rather than bypassing it.
- Conflicts between two dependencies belong in an integration branch. Keep the current branch clean and report the conflict.
- Installing the tools is a separate decision. Present the recommendation and the steps, but get consent before cloning, running `init.ps1` or changing Git config. If the user declines, use plain Git and do not ask again for this repo.
