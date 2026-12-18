#!/bin/bash
# .claude/hooks/on-stop.sh: Stop hook for Claude Code sessions in this repo.
#
# A session can't finish while the unit tests or the published-puzzle check fail.
# Exit codes follow Claude Code's Stop hook rules:
#   0  checks pass (or we give up after 3 tries): the session may stop
#   2  a check failed: Claude reads stderr and goes back to fix it
# Never exit 1: Claude Code treats that as a broken hook and stops without retrying.
#
# It runs node directly rather than `npm test` / `npm run check`, so editing
# package.json can't change what the hook runs. Same commands as check.yml.

cd "${CLAUDE_PROJECT_DIR:-$(dirname "$0")/../..}" || exit 2

# One retry counter per session, so parallel sessions don't share a count.
input="$(cat 2>/dev/null)"
sid="$(printf '%s' "$input" | sed -n 's/.*"session_id"[[:space:]]*:[[:space:]]*"\([A-Za-z0-9_-]*\)".*/\1/p' | head -n 1)"
tries="${TMPDIR:-/tmp}/paheli-stop-${sid:-nosession}.tries"
log="${TMPDIR:-/tmp}/paheli-stop-${sid:-nosession}.log"

# Without Node 22+ the checks can't run here. Don't trap the session; say so.
major="$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null)"
if [ -z "$major" ] || [ "$major" -lt 22 ]; then
  echo '{"systemMessage": "Paheli stop check skipped: Node 22+ is not installed here, so tests and puzzle checks did not run."}'
  exit 0
fi

run_checks() {
  echo "== Unit tests (node --test tests/*.test.mjs) =="
  node --test tests/*.test.mjs || return 1
  echo "== Published puzzles (node tools/check.mjs puzzles/) =="
  node tools/check.mjs puzzles/ || return 1
}

# Checks pass, so Claude can stop.
if run_checks > "$log" 2>&1 < /dev/null; then
  rm -f "$tries" "$log"
  exit 0
fi

# Still failing after three tries, so let Claude stop, with a visible warning.
echo try >> "$tries"
if [ "$(wc -l < "$tries")" -gt 3 ]; then
  rm -f "$tries"
  echo '{"systemMessage": "Paheli tests or puzzle checks are still failing after three tries. Do not merge until they pass in CI."}'
  exit 0
fi

# Show Claude what failed, and send it back.
echo "Paheli checks failed (try $(wc -l < "$tries") of 3):" >&2
tail -n 80 "$log" | tail -c 8000 >&2
echo "Fix the code or the puzzle, not the checks. If a check is wrong or you can't reach something, don't work around it: say what's blocking you." >&2
echo "Checks failed"
exit 2
