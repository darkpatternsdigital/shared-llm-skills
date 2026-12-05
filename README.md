# Shared LLM Skills

Portable agent skills, maintained in one place and published three ways: as a **Claude Code plugin**, as an **npm/pnpm package**, and through **skills.sh** for OpenCode and other agents.

No paid Claude plan is required for any of those routes. A paid claude.ai plan is only needed if you later want a listing in Anthropic's own directory, which is not part of this setup.

## Skills

| Skill | What it does | Invocation |
|---|---|---|
| [`asd-ste100`](./skills/asd-ste100/SKILL.md) | Rewrites text so an agent cannot misread it: error messages, tool descriptions, prompts, status reports. Includes a linter and writing rules. | Model-invoked |
| [`branching`](./skills/branching/SKILL.md) | Establishes a strategy in `BRANCHING.md` when none exists, then creates, stacks, updates and releases dependent branches. | Model-invoked |
| [`quiz`](./skills/quiz/SKILL.md) | Quizzes you on a diff so you can explain it to a reviewer before committing. | `/quiz` only |

Every skill is a folder with a `SKILL.md` and optional `references/`, `scripts/`, `assets/` and `evals/`. The folder name, the `name` frontmatter and the plugin manifest must agree.

## Install

**Pick one route per project.** Installing the plugin and linking the same skills from npm gives you every skill twice.

### Claude Code plugin (managed, auto-updates)

From a Claude Code session:

```text
/plugin marketplace add darkpatternsdigital/shared-llm-skills
/plugin install shared-llm-skills@darkpatternsdigital-skills
```

Or from a shell:

```bash
claude plugin marketplace add darkpatternsdigital/shared-llm-skills
claude plugin install shared-llm-skills@darkpatternsdigital-skills
```

The marketplace catalogue lives at `.claude-plugin/marketplace.json`; the plugin manifest at `.claude-plugin/plugin.json`. Publishing is just pushing the repo — there is no submission form and no subscription requirement.

### npm or pnpm (editable links in a project)

```bash
npm install -D @darkpatternsdigital/shared-llm-skills
npx dpd-llm-skills add
```

```bash
pnpm add -D @darkpatternsdigital/shared-llm-skills
pnpm exec dpd-llm-skills add
```

You can also run it without installing:

```bash
npx @darkpatternsdigital/shared-llm-skills add branching quiz
```

By default the CLI creates links in `.claude/skills/` and `.agents/skills/`. Options:

```text
--target <dir>        Project root (default: current directory)
--agents <a,b>        Skill directories to write (default: .claude/skills,.agents/skills)
--copy                Copy files instead of symlinking
--force               Replace existing directories or foreign links
```

Re-run `add` after upgrading the package to refresh links. `remove` deletes links that point into this package; `list` prints the bundled skills.

### OpenCode

OpenCode reads `.claude/skills` and `.agents/skills` directly, so the npm CLI above is enough. Alternatively, point OpenCode at the package folder in `opencode.jsonc`:

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "skills": ["./node_modules/@darkpatternsdigital/shared-llm-skills/skills"]
}
```

Relative `skills` paths resolve from the working directory, not the config file.

### skills.sh (any other agent, editable copies)

skills.sh is a Vercel-run directory — not Anthropic's — and indexes public GitHub repositories. No Claude account is needed.

```bash
npx skills@latest add darkpatternsdigital/shared-llm-skills -a opencode
```

Omit `-a` to choose the agent interactively. To update: `npx skills@latest update`, then re-run `add` to pick up newly published skills. Installed files are yours to edit; they do not auto-update.

## Companion skills

Matt Pocock's [stable skills](https://github.com/mattpocock/skills) are installed separately through skills.sh. They are **not** vendored here or published in this package. Install only the stable trees — `engineering` and `productivity` — for OpenCode:

```bash
npx skills@latest add https://github.com/mattpocock/skills/tree/main/skills/engineering -a opencode -g -y
npx skills@latest add https://github.com/mattpocock/skills/tree/main/skills/productivity -a opencode -g -y
```

That installs 27 skills into `~/.agents/skills/`, including `grilling`. The `in-progress` and `misc` trees are deliberately excluded. The `skills` CLI needs Node 22.20+. On an older default Node, replace `npx skills@latest add` with `npx -p node@24 -p skills@latest skills add`.

Five engineering skills (`setup-matt-pocock-skills`, `to-spec`, `to-tickets`, `triage`, `wayfinder`) need a configured issue tracker for native-mode work; installation itself needs no credentials. Run `/setup-matt-pocock-skills` once per repo before using them.

Installed files are copies you may edit; they do not auto-update. Run `npx skills@latest update` to refresh them.

## Working in this repo

This repo dogfoods both skill sets. `opencode.json` points OpenCode at `./skills`, so the canonical folder is loaded without links or copies. `.claude/settings.json` enables this repo's plugin and Matt Pocock's stable plugin for Claude Code. Restart OpenCode after changing its config; run `/reload-plugins` in Claude Code after changing plugin settings.

Claude project settings enable plugins but do not put their files on disk. On a fresh clone, accept the workspace trust prompt, then run:

```bash
claude plugin marketplace add darkpatternsdigital/shared-llm-skills --scope project
claude plugin install shared-llm-skills@darkpatternsdigital-skills --scope project
claude plugin install mattpocock-skills@claude-plugins-official --scope project
```

OpenCode picks up Matt Pocock's skills from the global `~/.agents/skills` install in [Companion skills](#companion-skills). Claude plugin skills are namespaced (`/shared-llm-skills:branching`); OpenCode uses `@branching`.

## Development

```bash
npm ci
npm run check        # frontmatter, kebab-case names, plugin manifest sync
npm run skills:list  # list bundled skills
```

To release: add a Changeset with `npx changeset`, merge the version PR created by CI, and the Release workflow publishes to npm with `changeset publish`. That creates the `vX.Y.Z` tag and GitHub Release, then moves the floating `vX.Y` and `vX` tags to it (`update-version-tags.yml`). `npm run version` copies `package.json`'s version into `plugin.json`.

Merge pull requests with a merge commit, not squash or rebase. After a merge, `release-cleanup.yml` runs the [scalable git branching](https://github.com/darkpatternsdigital/scalable-git-branching-actions) `release-cleanup` action, which deletes the merged branch and updates the `$dependencies` tracking branch. Its check that `main` contains the merged branch fails for squash and rebase merges.

Publishing uses **npm Trusted Publishing** (OIDC), not an `NPM_TOKEN`. The workflow has `id-token: write` and uses Node 24, which ships npm 11; npm requires 11.5.1+ for trusted publishing. One-time setup on npmjs.com, under the package's **Settings → Trusted publishing**:

| Field | Value |
|---|---|
| Publisher | GitHub Actions |
| Organization or user | `darkpatternsdigital` |
| Repository | `shared-llm-skills` |
| Workflow filename | `release.yml` |
| Allowed actions | **Allow npm publish** (new configurations default to stage-only) |

Use a GitHub-hosted runner and a public repository to get automatic provenance. The first publish must happen within two days of creating the trusted publisher or the configuration expires. Once it works, set **Settings → Publishing access → Require two-factor authentication and disallow tokens** to block token-based publishing entirely.

See [CONTRIBUTING.md](./CONTRIBUTING.md) for the rules on adding a skill and [SCOPE.md](./SCOPE.md) for what belongs here.

## Licence

MIT, except `skills/asd-ste100`, which carries its own MIT licence and copyright notice. ASD-STE100 itself is not redistributed; see that skill's README for the reason.
