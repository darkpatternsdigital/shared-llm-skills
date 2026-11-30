# Advanced usage of the scalable git branching tools

Read this for release candidates, releasing, cleanup and restructuring the graph. The everyday commands (`git new`, `git add-deps`, `git pull-deps`, `git verify-updated`, `git show-deps`, `git show-dependants`) and the guardrails are in `SKILL.md`; installation and configuration are in `install.md`. Every command here pushes when there is a remote, unless it runs with `-dryRun`; run the dry run first.

## Release candidates

Build one only when two or more changes need testing together.

```powershell
git rc rc/<version> -dependencyBranches feature/<a>,feature/<b>
git rebuild-rc rc/<version> -with feature/<c> -without feature/<a>
```

`git rc` does not change the current branch. By default it refuses dependencies that are out of date or have no dependencies of their own; `-allowOutOfDate` and `-allowNoDependencies` relax those checks, and `-force` replaces an existing candidate. `git rebuild-rc` accepts the same `-allow*` flags. If the dependencies conflict, create an integration branch first. A candidate is rebuilt, never edited in place.

## Release and clean up

```powershell
git release feature/<ticket>-slug main
git release rc/<version> main
git release feature/<ticket>-slug main -cleanupOnly
```

The first argument is the source and the second is the target (`-source` and `-target` by name). `git release` checks that everything is current, merges the source into the target, then deletes the merged branches and updates the tracking.

- `-cleanupOnly` cleans up after a merge done elsewhere, such as through a pull request. Branches already deleted are skipped.
- `-preserve a,b` keeps branches that would otherwise be removed.
- `-force` skips the currency checks. Find out why a check failed first.

## Restructure the graph

When a feature merges into its parent feature instead of a service line, fold its dependencies into the parent:

```powershell
git refactor-deps -source feature/<child> -target feature/<parent> -combine
```

- `-combine` adds the source's dependencies to the target's.
- `-rename` replaces the target's dependencies with the source's.
- `-remove` drops the source and ignores its dependencies.

This only edits tracking. It does not merge changes or delete the source branch.

## Housekeeping

```powershell
git tool-audit-prune -dryRun
git tool-audit-simplify -dryRun
```

Prune drops tracking for branches that no longer exist. Simplify drops dependencies already covered by another dependency. Run the dry run first.
