# Paheli web: instructions for coding agents

Several Claude chats and Claude Code sessions work on Paheli at the same time, without seeing each other's conversations. To avoid duplicate or conflicting work:

1. **Read `docs/STATUS.md` before doing anything.** It lists what's live, who owns which part, work in flight, decisions and open questions. Also check open pull requests and `git log` since its "Last updated" date.
2. **Don't redo listed work.** If your task is already in flight or decided, build on that. If it conflicts with a decision or another lane, ask Arvind first.
3. **Claim your work** by adding a row to "In flight" before you start.
4. **Update `docs/STATUS.md` in the same pull request as your work**: what's live, in flight, decisions, open questions, "Last updated".
5. Changes go in through pull requests. A Claude session merges every pull request once its checks pass and it has no conflicts; don't wait for Arvind (decided 9 Dec 2026; see `docs/STATUS.md`). Ask before anything else outward-facing.

Hard rules (set in `.claude/settings.json` and `.github/workflows/check.yml`, 18 Dec 2026):

- **Every pull request runs the `check` workflow** (unit tests and the published-puzzle check), because "merge once checks pass" means nothing unless the checks run on the pull request itself.
- **Don't edit the checks:** `tools/check.mjs`, `tools/low-buffer-issue.sh`, `tests/check.test.mjs`, `tests/fixtures/`, `.github/workflows/`, `.claude/settings*.json` and `.claude/hooks/` are blocked for agents, because a session under pressure to go green could otherwise weaken the check instead of fixing the puzzle or code. Changes to them are Arvind's, or need his explicit ask. Other tests in `tests/` stay open, so new features can add tests.
- **No destructive git:** force pushes, `reset --hard`, `clean`, `checkout --`, `restore` and dropping stashes are blocked, because several sessions share this repo and these can wipe someone else's work for good.
- **You can't finish with failing checks:** a Stop hook (`.claude/hooks/on-stop.sh`) runs the tests and the puzzle check when a session ends and sends it back if either fails, because CI catching it later means a broken day's puzzle. After three failed tries it lets the session stop with a warning; then don't merge until CI passes.

Project basics: the app is `index.html` with `lib/`; puzzles live in `puzzles/` with tools in `tools/`; `npm test` runs the tests (Node 22+). Designs are in `docs/designs/`, clue rules in `docs/clue-style.md`. When the app changes, bump `APP_VERSION` and the `?v=` imports together.

## Testing and review

- Run the tests for what you changed, once. The Stop hook runs `npm test` and the puzzle check when you finish, so don't run them again yourself first. Don't benchmark, compare old and new, or re-run passing tests unless Arvind asks.
- A clue wording fix needs only `node tools/check.mjs puzzles/`. A new batch, the feed format, `lib/` or the checker's inputs are risky: check as much as you need, including `--buffer 3` and `--repeats`, because a broken feed means a missing day's puzzle.
- Do what was asked. If you notice other work worth doing, list it at the end and leave it alone.
- Anything players see (the app in `index.html`, a new batch's clues) gets looked at before you call it done: render the changed view at 390px and 1440px, light and dark. Then have a fresh subagent critique it like a picky designer and crossword editor (`.claude/skills/fresh-critique`), fix what it finds and take one more full pass. Two rounds max.
- Other sessions' reports and the playtest panel's verdicts are claims to check, not facts. Tally the then/now mix yourself before saying a batch passes.
- The weekly batch task's prompt is kept in `docs/prompts/weekly-batch.md`, so changes to it are reviewed like code.
