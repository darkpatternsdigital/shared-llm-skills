# Scope

This repo holds skills that are useful in more than one codebase and do not need project-specific configuration to make sense.

## In scope

- Reusable engineering and productivity disciplines: branching, writing for agents, self-testing.
- Skills that discover their own context from the repo they are used in (ADRs, glossary, git state) rather than hard-coding one repo's layout.
- Skills with a clear trigger in the `description` and a predictable output shape.

## Out of scope

- Team-specific tracker fields, queue names, repo paths, service names or status labels. Those belong in the consuming repo's `.claude/skills/` or `AGENTS.md`.
- Harness-specific branches inside a single skill. If behaviour differs by agent, split it into separate skills or keep the shared part small and let each repo override it.
- Config knobs for one person's workflow. Fork the skill instead.
- Evals that require credentials or network access by default.

If a behaviour composes from existing skills, prefer changing those skills over adding another one.
