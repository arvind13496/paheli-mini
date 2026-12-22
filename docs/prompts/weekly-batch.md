# Weekly batch task prompt

This is the prompt for the scheduled task `paheli-weekly-batch` (Claude Desktop, Sundays
10:00 IST). The live copy is `~/.claude/scheduled-tasks/paheli-weekly-batch/SKILL.md` on
Arvind's Mac; keep the two the same. It follows the Opus 5.6 guide: the whole job at once,
what the batch is judged on, how to check it, and how much testing to run.

---

Write next week's Paheli puzzles and get them ready to go live. You are working in
arvind13496/paheli-mini. Nobody will answer questions while you run.

## The job
1. Read `AGENTS.md` and `docs/STATUS.md` first. If STATUS records a hold on new puzzles,
   build the batch and open its pull request, but don't merge it. Say so in the PR.
2. For each level (Mini, Midi, Mega) with fewer than 10 future days published, write the next
   7 days. Skip a level that already has 10 or more, and say so.
3. Fill grids with `tools/fill/`, write clues to `docs/clue-style.md`, use and update
   `data/desi-references.md`.
4. Put it all on one branch `weekly-YYYY-MM-DD` and open one pull request against `main`.

## Judged on (the pull request description reports each one)
- `node tools/check.mjs puzzles/` passes, with `--buffer 3`, and `npm test` passes.
- The 12-person panel in `docs/playtest-panel.md` passes every puzzle: both audiences can
  solve it. A panel failure blocks the merge.
- The then/now mix is 50/50 in every puzzle. Tally it clue by clue in a table; don't estimate.
- Every GK clue's fact is matched to a page you opened, linked in the PR.
- Every topical clue has an expiry date inside the 90-day rule.
- `--repeats` output is listed and judged.

## How to check your own work
- Run the checker and tests once after the batch is built, and once more only if you changed
  puzzles after that. Don't re-run passing checks.
- Then treat the batch as a first draft: have a fresh subagent play the Indian newspaper
  crossword editor and critique every clue (fairness, facts, freshness, tone), rewrite what it
  flags, and replay only the rewritten clues with a rotating six from the panel. Two rounds max.
- Don't trust the panel's or the editor's summary on its own: check their verdicts against
  the clues before you write "passes".

## When something blocks you
- If `gh` can't open the pull request (sandbox, TLS, or auto mode refusing it), push the
  branch, write the PR description to `docs/reviews/<branch>.md` on the branch, and end with
  one line: the branch name and that the PR needs opening. Don't try other ways around it.
- Merge only when STATUS has no hold, the checks on the PR are green and the panel passed.
- At the end, give a short update: levels written, dates covered, the merge-by date, and
  anything left for Arvind.
- The repo is public. Never name an unpublished answer, a failed clue or a rejected grid word in the
  PR, commits, `docs/STATUS.md` or `docs/reviews/`. Give counts and dates only, and leave out source
  links that give an answer away. Put the detail in `batches/<id>-notes.md` (gitignored). Search for
  every answer before you push.
- The local clone is `/Users/arvind/Happy/Projects/paheli-mini`. Work in a fresh worktree, never in
  the clone itself. If `git worktree add` fails, clone the repo into your scratch folder instead.
