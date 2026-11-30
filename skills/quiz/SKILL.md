---
name: quiz
description: >
  Quiz the user on a diff so they can explain the changes to colleagues before committing or
  opening a pull request. 5-7 questions, mostly multiple choice with two short-answer, one at a
  time, two attempts each, scored at the end. Questions draw on the code plus the repo's ADRs,
  glossary and ticket where available. Not a review: this checks the user's understanding, not
  the code's quality.
disable-model-invocation: true
metadata:
  opencode/autoinvoke: false
---

# Quiz

Read the diff, then quiz the user on it. This is active recall, not explanation. The bar: could they explain these changes to a reviewer who has not seen them?

**Argument:** `/quiz [target]`. The target is optional.

## Step 1: Pick the diff

- **No argument** → the branch's own changes, plus staged, unstaged and untracked files. Find the branch's dependencies, using the first source that has them:
  1. The repo's own record, if it tracks branch dependencies (for example the `branching` skill's tools, or a stacking tool).
  2. The base branch of the branch's open pull request (for example `gh pr view --json baseRefName`).
  3. The default branch (`origin/HEAD`).

  Do not use the upstream tracking branch. The branch's own changes are the commits in none of the dependencies: `git log -p --no-merges HEAD --not <dependency>…`. If there are none, quiz the uncommitted changes only.
- **`last` / `last N`** → `git diff HEAD~N HEAD`, where `last` means one commit.
- **A SHA** → `git show <sha>`
- **A range (`a..b`)** → as given
- **A pull request number** → the host's CLI, for example `gh pr diff <n>`
- **A file path** → restrict any of the above to that path

Leave out generated files, lockfiles and mechanical churn; project instructions often name them. When a schema or other source-of-truth file changed alongside its generated output, quiz the source, not the output.

Read the changed regions and enough surrounding code to understand *why* they are shaped that way. Do not quiz from memory of the conversation. If the diff is empty, say so and stop.

## Step 2: Gather context

Look for project docs and use what exists; do not invent it.

- **Project instructions.** `AGENTS.md`, `CLAUDE.md` or similar name the repo's layers, conventions and generated paths. Use the real layer and component names in questions and options.
- **ADRs.** Find them through an ADR summary in the project instructions, an ADR index or an `adr/` directory. Read the entries for the areas the diff touches, highest number first. A higher-numbered ADR wins over a lower one.
- **Glossary.** If the repo has a `GLOSSARY.md` or equivalent, use its terms in stems and options. Never use a term it lists under _Avoid_ except as a distractor.
- **Ticket.** If a tracker key can be read from the branch name and the tracker's MCP server or CLI is connected, fetch the issue. Otherwise skip it.

## Step 3: Write 5-7 questions

Scale to the diff. A two-line fix gets five questions (or fewer; say so). A feature branch gets seven.

**Mix:** mostly multiple choice, with two short-answer questions. Put short-answer on the questions where the *why* matters most: the approach chosen or the tradeoff taken. Multiple choice covers the rest.

**Altitude:** architectural and pattern level. Where responsibility lives, what talks to what, why this approach over the obvious alternative, what breaks if a piece is removed, what else in the system this touches. Only go into the weeds for a pattern the user will see again.

**Every question must need thinking.** If it can be answered by scanning the diff for a line, cut it. Good shapes:

- Why was X done this way rather than [plausible alternative]?
- What breaks if [block] is removed?
- What happens on null / empty / error for [path]?
- Which layer owns [concern] now, and why there?
- A reviewer asks "[likely question]": what's the answer?
- Where does a change like this start: the source-of-truth file, or the code generated from it?
- Which glossary term is correct here, when two look alike?

**Use the context from Step 2:**

- When the diff touches an area an ADR covers, ask at least one question on how the change follows the ADR, or why it departs from it.
- When the ticket is available, ask at most one question on which acceptance criterion the change meets, or what it leaves out on purpose.

**Multiple choice rules:** four options, one line each, similar length so the odd one out is not a tell. Distractors must be plausible: a common misconception, the rejected approach, the layer a newcomer would have chosen, a glossary near-miss. Letter them A-D.

## Step 4: Run it

One question at a time. Wait for the answer. No preamble, no praise, no restating the diff before asking.

**Multiple choice, wrong answer:** say why *that option* is wrong in one or two lines. Do not reveal the answer. Ask them to pick again. A second miss gets the answer and a one-line why, then move on.

**Short answer, wrong or vague:** ask one follow-up that exposes the gap instead of filling it. "It's cleaner" is not an answer; ask what specifically it avoids. A second miss gets a short correction, then move on. No lecture.

**Scoring:** one point per question. Short-answer gets half credit when the idea is right but a real nuance is missing. A correct second attempt counts in full; the goal is understanding, not speed. Track the score silently; do not announce running totals.

## Step 5: Score

After the last question:

- `X / Y`
- One observation: the gap pattern if there is one (layering, error paths, the why versus the what, domain terms). If they aced it, say so plainly.
- If any answer was weak, one line on which to rehearse before explaining the change to a reviewer.

No recap of the questions.

## Style

- Question stem at most three lines. Options one line each. Corrections one or two lines.
- If a question needs a paragraph of setup, it is the wrong question.
- Plain sentences. No praise, no filler, no emoji.
