# Branching strategy

This repo keeps one maintained line and releases each change on its own. Branching decisions are recorded here; the environment, dependency and cleanup rules are facts of the branching model rather than local choices.

_Model: [A scalable Git branching model, Revisited](https://dekrey.net/articles/scalable-git-branching-model-revisited/)_

## Maintained service lines

**Latest version**: `main`
The only service line. No maintained older versions or separate product lines.

## Release cadence

**Per change**:
Each merged change is released on its own. No release candidates.

## Naming

**Feature**: `feature/<ticket>-slug`
Every code change uses this pattern.

**Integration**: `integrate/<ticket-a>-<ticket-b>`
Named after the tickets of the conflicting dependencies.
