---
name: fresh-critique
description: Have a fresh subagent critique finished work like a picky expert, then take another full pass. Use before showing Arvind anything other people will see (UI, web pages, decks, social posts, newsletter editions, puzzles, brand assets), or when he says "second round", "critique it" or "review with fresh eyes".
---

# Fresh-subagent critique

Your first finished version is a draft. You are biased toward what you just made, so the review
comes from a subagent that has not seen your reasoning.

## 1. Prepare what the critic sees
- The brief in Arvind's words, and what the result will be judged on (the pass list, the brand
  rules, the repo's hard rules in CLAUDE.md).
- The work itself as he will see it, at the sizes it ships at: web 390, 768 and 1440px; iPhone
  and widget sizes; the print page; light and dark where both exist. Never code alone for
  visual work.
- His references (sketch, screenshot, Figma frame, brand book) if he gave any.
Do not pass your own notes on what you think is good about it.

## 2. Start the critic
Start a fresh subagent (Agent tool, general-purpose) with this prompt, filled in. Pick the
critic's role by what the work is: a senior brand and product designer for screens, pages and
decks; a picky X editor who knows design Twitter for posts; an Indian newspaper crossword editor,
with `docs/clue-style.md` and the panel rules, for puzzles. Where there is no Agent tool (a
claude.ai chat), reread the work as that critic would, from the screenshots, before showing it.

> You are a picky <role> reviewing work before a client sees it.
> Brief: <brief>. It will be judged on: <criteria>. Files and screenshots: <paths>.
> Look at the screenshots yourself. List every problem you find, worst first, each with where it
> is and the fix. Check: hierarchy (one title per page or slide, one focal point), spacing and
> alignment to the grid, anything crowded, clipped, floating or overlapping, type (only the
> given typefaces and weights, line length, sizes on a phone), colour and contrast (WCAG AA),
> copy (source copy kept, no em dashes, no repeated headings), brand fit against the references,
> and what in the references the work doesn't match. Say what a demanding expert would change
> before handing it over. Don't praise. Don't rewrite the work yourself.

## 3. Take another full pass
Fix everything the critic found that the brief supports. Re-render and look again. If the
critic's point conflicts with Arvind's brief or his rules, his rules win: note the conflict.

## 4. Stop
A round is one critique plus one fix. Two rounds max unless Arvind asks for more, and a
second-pass round counts as one. Show him the final version with one line on the biggest thing
the review changed and one line on what's still weak or couldn't be checked. Skip all of this
when he says "quick pass" or the work is internal.
