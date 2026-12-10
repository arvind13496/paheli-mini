# Paheli Mini: Clue Style Guide

Claude reads this guide before writing every batch, and Arvind can refer to it during review.

## Audience and voice

* Two audiences, equally: Indian millennials (born 1988 to 1996) and older Gen Z (born 1997 to 2003). Every puzzle has to work for both.
* The voice is a witty friend, not a quiz master. Clues should make people smile or groan, and every answer should feel fair once revealed.
* Write in English, with Hinglish where it's natural ("bas ek aur episode"). Answers use Roman letters only.

## Clue mix (per puzzle)

About 4 riddles (R), 3 desi GK (GK) and 3 nostalgia or internet clues (N) for a 10-clue puzzle. Keep the same proportions for other clue counts. The checker warns if more than half the clues share one tag.

* **R (Riddle):** a twist or double meaning, with one clean definition. *"Bread that got a tan, or a glass raised at the sangeet"* = TOAST.
* **GK (Desi GK):** Indian facts with a hook. Every GK clue needs a `source` link that Arvind can check. *"Kiran ___, director of Laapataa Ladies"* = RAO.
* **N (Pop, nostalgia and internet):** pop culture first. *"Yellow booth where you watched the meter tick on an STD call"* = PCO.

## The N clues: more pop, less family cliché

Updated 12 Nov after player feedback. Jokes about what uncle does at a shaadi felt cringe. Pop references land better.

Reach for:
* Bollywood and regional cinema: films, famous dialogues, characters, actors' roles (Phir Hera Pheri, Gangs of Wasseypur, Baahubali).
* TV and OTT: Shaktimaan, CID, KBC, Roadies, Panchayat, Kota Factory, Scam 1992.
* Music: Indipop, Coke Studio, indie artists, film soundtracks, antakshari. Use song and album titles, never lyrics.
* Cricket and sport: IPL, famous matches and moments, commentary lines.
* Ads, brands and logos: Hutch's pug, Amul's girl, Fevicol, Cadbury's cricket-field dance.
* Internet and memes: Orkut, Binod, "Rasode mein kaun tha", YouTube and creators, BGMI, UPI, reels.
* Mix the eras half and half: see "Nostalgia and today: the 50/50 mix" below.

Ease off:
* Relatives as the punchline (uncle, aunty, Mummy, Dadi) and wedding or sangeet jokes. At most one family clue per puzzle, and never the uncle-at-the-shaadi joke.
* Generic "desi household" observations with no specific reference behind them. A clue should point at a real show, film, ad, brand, song or meme whenever it can.

## Who has to get it: both audiences

Since 10 Dec 2026 every clue is written for two audiences at once (Arvind's decision):

* **Millennials, born 1988 to 1996:** grew up on Doordarshan and cable, Cartoon Network, Hutch and Airtel ads, Nokia, Orkut, the 2003 and 2011 World Cups, early IPL. Now in jobs, EMIs, office life.
* **Older Gen Z, born 1997 to 2003:** grew up on Pogo, Tazos, Shaktimaan reruns and Chhota Bheem, then Instagram, reels, BGMI, quick commerce, OTT. Now in college or first jobs.

They live all over India and speak different home languages, so the panel spreads them by city, region, home language and solver type (see `docs/playtest-panel.md`).

* **Main clue:** solvable by both audiences. A nostalgic clue has to work for Gen Z, and a current clue has to work for millennials.
* **Easier clue:** almost everyone in both audiences should get it. If the main clue leans on one era (the Hutch pug, Snapchat, a 2026 ad), the easier clue must be plain and era-free.
* **Regional slang** (TAPRI, BINDAAS, ADDA): say where it's from, or give a plain definition alongside it.
* **If only one audience would get it, rewrite it.** A reference only one side knows belongs in the `why` line, not the clue.

## Nostalgia and today: the 50/50 mix

Every puzzle aims for an even mix of nostalgic and current clues. No lean days.

* **Then:** the years both audiences grew up in. The shared sweet spot is about 2000 to 2012: Pogo, Cartoon Network, Hutch, Tazos, Nokia Snake, Orkut, early IPL. Pre-2000 references only when Gen Z knows them too, like Shaktimaan.
* **Now:** roughly the last 12 months, from what both audiences share today: cricket, OTT, big releases, music, quick commerce, UPI, office life. Niche internet slang only if a 35-year-old would know it.
* **Timeless:** riddles and plain definitions with no reference, like "Break with a crack, like a fresh papad". Riddles count toward the mix (Arvind, 10 Dec 2026): a riddle counts toward the side its subject belongs to, so a riddle about a tiffin dabba from school days is nostalgic and one about UPI is current. A riddle tied to no era may fill either half. The checker has no era field yet, so the batch author tallies the mix by hand in the batch PR.
* In each puzzle, then and now clues should be equal, one either way when the count is odd. A bridge clue that links both eras (Doordarshan to OTT, Hutch to Jio) counts on either side; one per puzzle is welcome.

**Topical clues expire.** Every "now" clue has an expiry date: 90 days after the event by default, sooner for live events (a match or a contest that ends on a known day). Never queue a topical clue for a date after its expiry. Until the puzzle format gets an `expires` field, list each topical clue and its expiry in the batch PR.

## India first: no Western-only references

The playtest's biggest misses were references that only work if you grew up on American TV: ELM through *A Nightmare on Elm Street*, TAR as "Jack, a sailor", "out of WHACK". Reach for the Indian hook first.

* Bad: "Street of Freddy Krueger's nightmares" (ELM). Better: a plain "Broad-leaved shade tree", with the horror film moved to the `why` line.
* A global reference is fine when India knows it too: Inside Out, Mario, One Direction, Twilight, Ctrl+Z, WhatsApp. Ask whether a millennial in Kochi and a Gen Z solver in Guwahati who don't watch Hollywood would both know it.
* Crosswordese with no life in India (ESNE, OLIO, MESA "to a Spaniard") gets a plain definition at least. Better still, keep it out of the grid.

## Repeats: what daily players notice

Someone who plays all three levels every day sees about 45 clues a day. They notice:

* **The same clue twice.** Never reuse a clue's wording, in any level, ever. If an answer comes back, find a new angle. The checker fails a word-for-word repeat and a near-repeat (same answer, mostly the same words) within 60 days.
* **The same answer in two levels in one week.** GOA on 3, 6 and 14 Dec read as a rerun. The checker fails a desi or proper-noun answer (anything in `tools/fill/desi.txt`) that appears in any level within 14 days, and any answer of 5 or more letters that appears in another level within 7 days. Both rules apply to the first weeks not yet built when they were added: Mini from 24 Dec 2026, Midi and Mega from 30 Dec 2026.
* **The same reference.** Kal Ho Naa Ho on 4 and 18 Dec, Indiana Jones on 7 and 23 Dec, Dil Chahta Hai's Goa trip on 21 Nov and 12 Dec. Use a film, show, ad, person or meme at most once in 14 days across all levels. `node tools/check.mjs puzzles/ --repeats` lists shared titles and names close together; read it before writing a batch.
* **The same joke shape.** "Like a topper after results", "at every desi wedding". Vary the setting.

## Weak clue patterns to fix on sight

From the 10 Dec playtest, with the rewrites that worked:

| Pattern | Before | After |
|---|---|---|
| Borrowed line from another culture | ITS: "'___ not you, ___ me': the oldest breakup line" | "Belonging to it, like a phone and ___ charger" |
| One-era reference with no fallback | SNAP: "Insta's yellow, ghost-logo rival" | "Break with a crack, like a fresh papad" (Snapchat moves to the easier clue) |
| Niche ad or artist | GYM: a 2026 Boldfit ad line | "Where leg day happens, and gets skipped" |
| Wrong or loose fact | TREK: "Hampta Pass, for one" (it's a pass) | "What people go to Himachal's Hampta Pass for" |
| Awkward image that needs re-reading | TEND: "...as Mumbai weather does to humidity" | "Look after, like a mali does his garden" |
| Dictionary-only riddle | SEES: "What a seer does" | "Spots, like a TTE does a ticketless passenger" |

Other signs of a weak clue: it is only a dictionary definition when a desi hook was easy ("Plead"), it explains the joke inside the clue, it needs the `why` line to make sense, or it uses a relative as the punchline.

## Playtest each batch before it merges

Every batch gets a blind playtest by a 12-person panel, six millennials and six older Gen Z, on top of the checker, the GK source check and the editor review. `docs/playtest-panel.md` has the panel, the pass rule, the prompt and the report format. A puzzle passes only if both audiences can solve it, and a batch merges only once every puzzle passes.

## Every clue needs three texts

* `clue`: the main clue.
* `easy`: the easier clue, shown when the player taps "Aasaan clue". Make it plainer and more direct, but never the answer itself. Back since 13 Nov. It must point to one word: if a synonym of the same length also fits (CARE for TEND, AVOID for EVADE, LARGE for GIANT), add a second hook, such as a common phrase with a blank, an opposite or a rhyme. A bare one-word synonym failed more panel clues than anything else in the first run (10 Dec).
* `why`: one line shown after solving that explains the answer. This is where trivia lives, and it may use the answer.

## Hard rules (the checker enforces these)

* An answer never appears as a whole word in its own clue, its easier clue or the puzzle title.
* Titles never contain any answer from the grid.
* No answer repeats within 14 days either side of its date in the same level, and no word appears twice in one grid.
* No 4+ letter answer appears in two levels on the same day.
* No clue text is ever reused, and no clue repeats most of the words of an earlier clue for the same answer within 60 days (puzzles from 12 Dec 2026 on).
* From 24 Dec 2026 (Mini) and 30 Dec 2026 (Midi, Mega): no answer from `tools/fill/desi.txt` in any level within 14 days, and no 5+ letter answer in another level within 7 days.
* Grids are 5x5. Every white square belongs to both an Across and a Down answer, and every answer has at least 3 letters.
* Before writing, get the used-answer list with `node tools/check.mjs --used` and avoid those answers.

## Avoid

* Party politics, religion and caste. Light civic GK, like capitals or national symbols, is fine.
* Anything mean about a group of people.
* Facts that can't be sourced, and dates or awards you aren't sure of.
* Obscure fill. If an answer is a crossword staple that nobody uses in real life, change the grid.

## Spelling

Use the common spellings: CHAI, ACCHA, MAGGI, DOSA, SAMOSA, JALEBI, YAAR. Known wrong spellings are in `data/misspellings.txt`.

## Batch file

Write `batches/<id>.json` in the format given in the design doc, §1. Constructor is "Arvind Lakhani". Titles are 1 to 3 words.
