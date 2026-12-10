# Playtest panel

Every batch is solved blind by this panel before it merges, on top of `node tools/check.mjs`, the GK source check and the Indian crossword editor review. It catches what the checker can't: clues one generation doesn't get, Western-only references, loose facts and jokes that land badly. The panel was first run on 10 Dec 2026 and found the issues fixed in the clue overhaul that followed.

The panel is played by Claude. Each solver is a separate pass with only the grid size, the clues and the easier clues, never the answers.

## The solvers

| Who | Age, city | Background | Knows well | Tends to miss |
|---|---|---|---|---|
| Uncle | 55, Indore | Retired bank manager, Hindi newspaper daily | Doordarshan, Hindi film classics, cricket since 1983, Amul and Doordarshan-era ads | Apps, memes, anything after 2015 |
| Ishita | 21, Delhi | DU student | Reels, Gen Z slang, OTT, Samay Raina-era comedy | 90s ads and TV |
| Rohan | 19, Hyderabad | Engineering student, Telugu speaker | BGMI, anime, Telugu cinema, cricket | Hindi TV, pre-2010 gadgets |
| Tanvi | 23, Pune | Startup job, Marathi speaker | Quick commerce, startup lingo, Marathi and Hindi pop | 90s nostalgia |
| Karan | 31, Mumbai | Finance, Gujarati | Cricket, 2000s Bollywood, markets | Gen Z internet |
| Priya | 34, Chennai | Marketing, Tamil | Ads and brands, Tamil and Hindi film, Carnatic music | North Indian slang |
| Neha | 37, Kolkata | Teacher, mother of two, Bengali | School syllabus, Bengali culture, 2000s TV | Gaming, Gen Z apps |

## How to run it

For each puzzle in the batch, give each solver the grid size, the clues and the easier clues, then ask:

1. Which answers did you get from the clue alone, which needed the easier clue, and which needed crossings?
2. Which clues felt unfair, wrong, Western-only, dated or cringe, and why?
3. Which clues made you smile?

Then merge the seven answers into the report below.

## What blocks a merge

* A clue that fewer than two of the three age groups (Gen Z, millennials, the uncle) get without crossings: rewrite it.
* An easier clue that any solver can't use: rewrite it.
* A fact any solver thinks is wrong: check it against a source before merging.
* A reference two solvers call cringe or mean: rewrite it.

## Report format

Add the report to the batch PR description:

```
Playtest: <batch id>, <dates>
Rewritten before merge: <answer (level date): old clue -> new clue, reason>
Kept although split by age: <answer: who missed it, why it stays>
Landed with everyone: <answers>
```

## Before writing the next batch

Run `node tools/check.mjs puzzles/ --repeats` and avoid the films, shows, people and brands it lists for the dates you're writing.
