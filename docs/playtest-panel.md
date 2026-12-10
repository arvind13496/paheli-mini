# Playtest panel

Every batch is solved blind by this panel, and merges only once it passes, on top of `node tools/check.mjs`, the GK source check and the Indian crossword editor review. It catches what the checker can't: clues one audience doesn't get, Western-only references, loose facts and jokes that land badly.

The panel matches Paheli's two audiences (Arvind's decision, 10 Dec 2026): six millennials born 1988 to 1996 and six older Gen Z born 1997 to 2003, spread by city, region, home language and solver type. It replaces the first seven-person panel from 10 Dec, which had a 55-year-old uncle and a three-generation rule.

The panel is played by Claude. Each solver is a separate pass with only the grid size, the clues and the Aasaan clues, never the answers.

## The solvers

| Solver | Born | City | Home language | Solver type |
|---|---|---|---|---|
| Harpreet | 1988 | Chandigarh | Punjabi | Casual |
| Neha | 1989 | Kolkata | Bengali | Casual |
| Arjun | 1990 | Lucknow | Hindi | Regular |
| Priya | 1992 | Chennai | Tamil | Casual |
| Sneha | 1994 | Kochi | Malayalam | Casual |
| Karan | 1995 | Mumbai | Gujarati | Regular |
| Faiz | 1997 | Indore | Hindi and Urdu | First-timer |
| Aditya | 1998 | Bengaluru | Kannada | Regular |
| Riya | 1999 | Guwahati | Assamese | Casual |
| Tanvi | 2000 | Pune | Marathi | Regular |
| Rohan | 2001 | Hyderabad | Telugu | Casual |
| Ishita | 2002 | Delhi | Hindi | Casual |

The first six are millennials and the last six are older Gen Z. Regulars solve crosswords most days, casual players a few times a week, and the first-timer has never finished one.

## How to run it

To keep usage down, each solver plays a whole level's week in one pass, so a batch is 36 passes (12 solvers times 3 levels). Give each solver the grid size, the clues and the Aasaan clues for the level, then ask, puzzle by puzzle:

1. Which answers did you get from the clue alone, which needed the Aasaan clue, and which needed crossings?
2. Which clues felt unfair, wrong, Western-only, dated or cringe, and why?
3. Which clues made you smile?

Then merge the twelve answers into the report below.

A clue that fails gets rewritten, and only that clue is replayed, by a rotating six (three from each audience).

## Pass rule

A puzzle passes only if both audiences can solve it.

* **Each clue:** at least 2 of 6 in each audience solve the main clue without crossings, and at least 5 of 6 in each audience solve it with the Aasaan clue.
* **Era cross-check:** a nostalgic clue has to clear the Gen Z bar, and a current clue has to clear the millennial bar.
* **Each puzzle:** no clue missed by a whole audience, and the full grid solvable by at least 10 of 12 with Aasaan clues and crossings.
* **Mix:** nostalgic and current clues are even, as `docs/clue-style.md` describes, and every topical clue has an expiry date after the puzzle's date.
* **Facts and tone:** any fact a solver doubts is checked against a source; anything two solvers call cringe or mean is rewritten.
* **Difficulty by level:** aim for about 70% of main clues solved unaided on the Mini, 60% on Midi and 50% on Mega.

**The panel is a merge gate** (Arvind, 10 Dec 2026): a batch merges only after the panel has reviewed it and every puzzle passes. Failing clues are rewritten and replayed until they pass. If a batch is close to its deadline and still failing, the queue mustn't run dry: tell Arvind which clues fail, so he can decide whether to merge with them or rewrite more.

## Report format

Add the report to the batch PR description:

```
Playtest: <batch id>, <dates>
Mix: <level date: then / now / timeless counts>
Topical clues: <answer (level date): expires YYYY-MM-DD>
Rewritten before merge: <answer (level date): old clue -> new clue, reason>
Kept although split by audience: <answer: who missed it, why it stays>
Landed with everyone: <answers>
```

## Before writing the next batch

Run `node tools/check.mjs puzzles/ --repeats` and avoid the films, shows, people and brands it lists for the dates you're writing.
