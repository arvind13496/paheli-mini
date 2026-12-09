#!/usr/bin/env bash
# Used by .github/workflows/daily.yml. Reads the warnings file written by
# `node tools/check.mjs puzzles/ --warn 7 --warnings-file FILE`:
# non-empty opens (or comments on) one "Puzzles running low" issue; empty closes it.
set -euo pipefail
file="$1"
[ -f "$file" ] || { echo "No warnings file; the check did not run. Leaving the issue as it is."; exit 0; }
title="Puzzles running low"
repo="$GITHUB_REPOSITORY"
run_url="$GITHUB_SERVER_URL/$repo/actions/runs/$GITHUB_RUN_ID"
open=$(gh api "repos/$repo/issues?state=open&per_page=100" --jq "[.[] | select(.pull_request == null and .title == \"$title\")][0].number // empty")

if [ -s "$file" ]; then
  body="$(printf 'Fewer than 7 future days of puzzles are published. The daily check fails at fewer than 3, and then the app runs out.\n\n%s\n\nMerge the next weekly batch pull request. [Run](%s)' "$(sed 's/^/- /' "$file")" "$run_url")"
  if [ -n "$open" ]; then
    gh api "repos/$repo/issues/$open/comments" -f body="$body" --jq .html_url
  else
    gh api "repos/$repo/issues" -f title="$title" -f body="$body" -f "assignees[]=$OWNER" --jq .html_url
  fi
elif [ -n "$open" ]; then
  gh api "repos/$repo/issues/$open/comments" -f body="Back to 7 or more future days in every level. [Run]($run_url)" --jq .html_url
  gh api -X PATCH "repos/$repo/issues/$open" -f state=closed -f state_reason=completed --jq .state
else
  echo "Buffer OK; no open issue."
fi
