# Scalable git branching tools

Exact commands for https://github.com/darkpatternsdigital/scalable-git-branching-tools, which implements the model in `SKILL.md`. Read this only when those tools are installed in the target repository.

## Install

Prerequisites: PowerShell 7+ and Git 2.41+. Clone the tools once per project if projects need different versions, then run `init.ps1` from inside the repository that will use them:

```powershell
git clone https://github.com/DarkPatternsDigital/scalable-git-branching-tools.git ../scalable-git-branching-tools
../scalable-git-branching-tools/init.ps1
git tool-config -defaultServiceLine main
```

If the remote is not the first one, set it explicitly with `git tool-config -remote <name>`. Azure DevOps and similar servers may need `git tool-config -disableAtomicPush`. `git tool-update` updates the tools.

Dependencies are recorded in a `$dependencies` branch that is pushed with the rest of the work, so the whole team sees the same graph.

## Flags that recur

- `-dryRun` tests a merge without pushing. Use it before a mutating command you are unsure about.
- `-target <branch>` operates on a branch other than the current one.
- `-comment "..."` adds a note to the dependency-tracking commit.
- `-noFetch` skips the fetch on commands that support it (for example `verify-updated` and `release`). Check each command's docs instead of assuming it.
- `-d`, `-dependency` and `-dependencies` are aliases of `-dependencyBranches`.

## Start or extend a branch

```powershell
git new feature/<id>-short-title
git new feature/<id>-short-title -dependencyBranches feature/<other-id>,infra/<change>
git new feature/<id>-short-title -fromCurrent -comment "builds on current work"
git add-deps feature/<other-id> [-target <branch>]
```

`git new` branches from the default service line unless dependencies are given. `-fromCurrent` adds the current branch as a dependency. `git add-deps` adds dependencies after creation.

## Stay current

```powershell
git pull-deps [-target <branch>] [-recurse] [-dryRun]
git verify-updated [-target <branch>] [-recurse] [-noFetch]
```

`-recurse` updates or checks the dependencies' own dependencies first, one level at a time, and stops at the first failure so irrelevant conflicts are not reported.

## Inspect the graph

```powershell
git show-deps <branch> [-recurse]
git show-dependants <branch> [-recurse]
```

`-recurse` walks the whole chain; omit it for immediate dependencies only.

## Resolve conflicts between dependencies

```powershell
git new integrate/<a>-<b> -dependencyBranches feature/<a>,feature/<b>
```

An integration branch should have exactly two dependencies unless all of its dependencies are integration branches. Make no changes on it other than making those dependencies work together. When one dependency takes on the other directly, merge the integration branch into it and delete the integration branch.

## Rebuild the dependency graph

```powershell
git refactor-deps -source feature/child -target feature/parent -combine
git refactor-deps -source old-name -target new-name -rename
git refactor-deps -source old-name -target new-name -remove
```

- `-combine` merges the source's dependencies into the target.
- `-rename` transfers the source's dependencies to the target, overwriting the target's own.
- `-remove` drops the source and ignores its old dependencies.

This only edits tracking. It does not merge changes or delete the source branch.

## Release candidates

```powershell
git rc rc/2026-11-17 -dependencyBranches feature/<a>,feature/<b>
git rebuild-rc rc/2026-11-17 -with feature/<c> -without feature/<a>
```

`git rc` does not change the current branch. By default it refuses out-of-date branches and branches with no dependencies; `-allowOutOfDate` and `-allowNoDependencies` relax those checks, and `-force` replaces an existing candidate. If dependencies conflict, create an integration branch first. A candidate is rebuilt, never edited in place.

## Release and clean up

```powershell
git release -source feature/<id>-short-title -target main [-dryRun]
git release -source rc/2026-11-17 -target main
git release -source <branch> -target main -cleanupOnly
```

`-preserve a,b` keeps branches that would otherwise be removed. `-cleanupOnly` cleans up after a merge done elsewhere, such as through a pull request. `-force` skips currency checks; investigate a failed check first.

## Housekeeping

```powershell
git tool-audit-prune [-dryRun]
git tool-audit-simplify [-dryRun]
```

Run the dry run first. Prune drops tracking for branches that no longer exist; simplify drops dependencies already covered by another one.
