# Contributing

Read [SCOPE.md](./SCOPE.md) first. A skill belongs here only if it works without knowledge of one particular codebase.

## Adding a skill

1. Copy `templates/skill/` to `skills/<kebab-case-name>/`.
2. Write `SKILL.md`. The `name` frontmatter must match the directory name; `description` must say both what the skill does and when to use it. Keep the body under about 500 lines and move long material into `references/`.
3. Keep it agent-neutral:
   - Use only `name` and `description` unless you deliberately want Claude-only behaviour.
   - For a user-invoked skill add both `disable-model-invocation: true` and `metadata.opencode/autoinvoke: false`.
   - Avoid Claude-only dynamic context (`!` commands, `@` file references, `${CLAUDE_PROJECT_DIR}`) in shared skills.
4. Add the folder to the `skills` array in `.claude-plugin/plugin.json` so Claude plugin users get it.
5. Run `npm run check`. Add a Changeset with `npx changeset` describing the change.

## Bundled resources

| Folder | Use |
|---|---|
| `references/` | Long docs the agent reads only when the skill directs it to. Add a table of contents over ~300 lines. |
| `scripts/` | Deterministic helpers the agent executes without loading their source into context. |
| `assets/` | Templates and other files used in the output. |
| `evals/` | Optional test cases: one folder per case with `prompt.md`, `case.yaml`, `graders/` and optional `files/`. |

## Reviews

A change to a skill is a behaviour change. Include a real example of the failure it fixes, or a test case that demonstrates the new behaviour. Keep changes small and composable.
