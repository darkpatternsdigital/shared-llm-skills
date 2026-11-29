---
name: quiz
description: >
  Quiz the user on a diff so they can explain the changes to colleagues before committing or
  opening a pull request. 5-7 questions, mostly multiple choice with two short-answer, one at a
  time, two attempts each, scored at the end. Questions draw on the code plus the repo's ADRs,
  glossary and ticket where available. Use when the user invokes the skill directly, or says "quiz me",
  "test my understanding", "make sure I understand this before I commit", "do I get these changes".
  Not a review: this checks the user's understanding, not the code's quality.
disable-model-invocation: true
metadata:
  opencode/autoinvoke: false
---

# Quiz me

Read the diff, then quiz the user on it. This is active recall, not explanation. The bar: could they explain these changes to a reviewer who has not seen them?

**Argument:** `/quiz-me [target]`. The target is optional.

## Step 1: Pick the diff

- **No argument** → the branch's own changes plus the working tree (`git diff HEAD`, untracked files). Use the branching strategy to determine the dependncies for the current branch (or use `origin/main` if no dependency is found), then compute the difference between the branch's own changes plus the working tree and those dependencies. If HEAD *is* the base, quiz the working tree only.
- **`last` / `last N`** → `git diff HEAD~N HEAD`
- **A SHA** → `git diff <sha>~1 <sha>`
- **A range (`a..b`)** → as given
- **A PR number** → `gh pr diff <n>`
- **A file path** → restrict to that path

Leave out generated files, lockfiles and mechanical churn. When a schema or source-of-truth file changed alongside its generated output, quiz the source, not the output.

Read the changed regions and enough surrounding code to understand *why* they are shaped that way. Do not quiz from memory of the conversation. If the diff is empty, say so and stop.

## Step 2: Gather context

Look for project docs and use what exists; do not invent it.

- **ADRs.** If the repo has an `adr/` directory or an ADR index, read the entries for the areas the diff touches, highest number first. A higher-numbered ADR wins over a lower one.
- **Glossary.** If the repo has a `GLOSSARY.md` or equivalent, use its terms in stems and options. Never use a term it lists under _Avoid_ except as a distractor.
- **Ticket.** If a tracker key can be read from the branch name and its MCP/CLI is connected, fetch the issue. If not, skip it. Ask at most one question about an acceptance criterion or a deliberate omission.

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
- When an ADR covers the area: how does this change follow it, or why does it depart from it?

**Multiple choice rules:** four options, one line each, similar length so the odd one out is not a tell. Distractors must be plausible: a common misconception, the rejected approach, the layer a newcomer would have chosen, a glossary near-miss. Letter them A-D.

## Step 4: Run it

One question at a time. Wait for the answer. No preamble, no praise, no restating the diff before asking.

**Multiple choice, wrong answer:** say why *that option* is wrong in one or two lines. Do not reveal the answer. Ask them to pick again. A second miss gets the answer and a one-line why, then move on.

**Short answer, wrong or vague:** ask one follow-up that exposes the gap instead of filling it. "It's cleaner" is not an answer; ask what specifically it avoids. A second miss gets a short correction, then move on. No lecture.

**Scoring:** one point per question. Short-answer gets half credit when the idea is right but a real nuance is missing. A correct second attempt counts in full; the goal is understanding, not speed. Track the score silently.

## Step 5: Score

After the last question:

- `X / Y`
- One observation: the gap pattern if there is one (layering, error paths, the why versus the what, domain terms). If they aced it, say so plainly.
- One line on which answer to rehearse before explaining the change to a reviewer.

No recap of the questions.

## Style

- Question stem at most three lines. Options one line each. Corrections one or two lines.
- If a question needs a paragraph of setup, it is the wrong question.
- Plain sentences. No praise, no filler, no emoji.
