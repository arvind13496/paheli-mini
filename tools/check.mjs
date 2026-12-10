#!/usr/bin/env node
// Paheli checker. Batch mode: node tools/check.mjs batches/<id>.json
// Published mode: node tools/check.mjs puzzles/ [--buffer 3] [--warn 7 [--warnings-file low.txt]] [--used] [--repeats]
// --repeats lists films, shows, names and quoted titles that come back within 14 days across levels (a report, never an error).
// --warn N prints a warning (not an error) for each level with fewer than N future days;
// --warnings-file writes those warnings there, one per line (an empty file when there are none).
// Feed layout: Mini lives at puzzles/<date>.json with manifest { launch, dates }. Midi and Mega live at
// puzzles/<level>/<date>.json with manifest.levels.<level> = { launch, dates }.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildPuzzle, validateShape } from "../lib/grid.js";
import { readPuzzleFile } from "../lib/codec.js";
import { todayIST, addDays } from "../lib/dates.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const REPEAT_WINDOW_DAYS = 14;
const TAGS = new Set(["R", "GK", "N"]);
// Levels: Mini is the daily 5x5 (no `level` field). Midi and Mega are bigger; Mega may use cryptic clues (tag C).
export const LEVEL_SIZE = { mini: 5, midi: 7, mega: 9 };
export const EXTRA_LEVELS = ["midi", "mega"];
/** { launch, dates } for one level, from the manifest. Mini is the manifest's own top-level fields. */
export function levelManifest(manifest, level = "mini") {
  const m = !manifest ? null : level === "mini" ? manifest : manifest.levels && manifest.levels[level];
  return { launch: (m && m.launch) || null, dates: m && Array.isArray(m.dates) ? m.dates : [] };
}
const label = (e) => (e.level && e.level !== "mini" ? `${e.level} ${e.date}` : e.date);
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
// The easier ("Aasaan") clue is required for every puzzle dated from this day on. (The 12 Nov 2026 puzzle went out without one.)
export const EASY_FROM = "2026-11-13";

// Repeat rules added 10 Dec 2026 after the seven-reviewer playtest. Each rule applies when the later
// puzzle of a pair is dated on or after its start date, so the archive and already-built weeks stay valid.
export const CLUE_RULES_FROM = "2026-12-12"; // no reused clue text; no near-repeat clue for the same answer
export const NEAR_REPEAT_DAYS = 60;
export const NEAR_REPEAT_SIMILARITY = 0.5;
// First dates not yet built in each level when the rule was added, so built weeks keep their grids.
export const ANSWER_RULES_FROM = { mini: "2026-12-24", midi: "2026-12-30", mega: "2026-12-30" };
export const DESI_REPEAT_DAYS = 14; // a desi answer (tools/fill/desi.txt) in any level
export const LONG_ANSWER_MIN = 5, LONG_REPEAT_DAYS = 7; // a 5+ letter answer in another level
export const REFERENCE_DAYS = 14;

const isStr = (o, k) => Object.prototype.hasOwnProperty.call(o, k) && typeof o[k] === "string" && o[k].trim() !== "";
const wordRe = (w) => new RegExp(`(^|[^A-Za-z])${w}([^A-Za-z]|$)`, "i");

function loadMisspellings() {
  const file = path.join(ROOT, "data", "misspellings.txt");
  const map = new Map();
  if (!fs.existsSync(file)) return map;
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    const m = /^\s*([A-Z]+)\s*=\s*([A-Z]+)\s*$/.exec(line);
    if (m) map.set(m[1], m[2]);
  }
  return map;
}

let desiWords = null;
/** Desi and proper-noun answers (the filler's bonus list): these must not come back across levels within two weeks. */
export function loadDesiWords() {
  if (desiWords) return desiWords;
  const file = path.join(ROOT, "tools", "fill", "desi.txt");
  desiWords = new Set(fs.existsSync(file) ? fs.readFileSync(file, "utf8").split(/\s+/).filter(Boolean) : []);
  return desiWords;
}

const STOP = new Set("a an the of or and to in on for at by with as is it its be like your you what who where when which that this from one not are was has have do does how all but his her their our out up".split(" "));
/** Lower-case clue text with punctuation and blanks removed, for comparing clues. */
export function normClue(s) {
  return String(s || "").toLowerCase().replace(/[\u2018\u2019'`]/g, "").replace(/_+/g, " ").replace(/[^a-z0-9]+/g, " ").trim();
}
function contentWords(s) {
  return new Set(normClue(s).split(" ").filter((w) => w.length > 2 && !STOP.has(w)));
}
/** Share of content words two clues have in common (Jaccard), 0 to 1. */
export function clueSimilarity(a, b) {
  const A = contentWords(a), B = contentWords(b);
  let both = 0;
  for (const w of A) if (B.has(w)) both++;
  const union = A.size + B.size - both;
  return union ? both / union : 0;
}

/** Shape, content and answer-leak rules for one record. Returns { errors, warnings, answers }. */
function checkRecord(rec, misspellings = new Map(), { published = false, date = rec && rec.date } = {}) {
  const errors = [], warnings = [];
  if (!rec || typeof rec !== "object") return { errors: ["Record is not an object"], warnings, answers: [] };
  if (!isStr(rec, "title")) errors.push("Missing title");
  if (!isStr(rec, "constructor")) errors.push("Missing constructor");
  const level = rec.level || "mini";
  if (!LEVEL_SIZE[level]) return { errors: [...errors, `Unknown level "${rec.level}" (use midi or mega, or leave it out for a Mini)`], warnings, answers: [] };
  const shape = validateShape(rec.grid, [LEVEL_SIZE[level]]);
  const tags = level === "mega" ? new Set([...TAGS, "C"]) : TAGS;
  if (shape.length) return { errors: [...errors, ...shape], warnings, answers: [] };

  const clues = rec.clues && typeof rec.clues === "object" ? rec.clues : {};
  const { slots } = buildPuzzle(rec.grid, clues);
  const answers = slots.map((s) => s.answer);
  const ids = new Set(slots.map((s) => s.id));
  for (const id of Object.keys(clues)) if (!ids.has(id)) errors.push(`Clue ${id} has no matching slot in the grid`);

  const seen = new Set();
  for (const a of answers) {
    if (seen.has(a)) errors.push(`${a} appears twice in the same grid`);
    seen.add(a);
  }

  const tagCount = {};
  for (const s of slots) {
    const c = clues[s.id];
    if (!c) { errors.push(`${s.id} (${s.answer}) has no clue`); continue; }
    if (!tags.has(c.tag)) errors.push(`${s.id} has an invalid tag "${c.tag}" (use ${[...tags].join(", ")})`);
    const needEasy = !published || !(typeof date === "string" && date < EASY_FROM);
    for (const f of needEasy ? ["clue", "easy", "why"] : ["clue", "why"]) if (!isStr(c, f)) errors.push(`${s.id} (${s.answer}) is missing "${f}"`);
    if (!published && c.tag === "GK" && !isStr(c, "source")) errors.push(`${s.id} (${s.answer}) is a GK clue with no source`);
    for (const f of ["clue", "easy"]) {
      if (isStr(c, f) && wordRe(s.answer).test(c[f])) errors.push(`${s.id}: answer ${s.answer} appears in its own ${f === "easy" ? "easier clue" : "clue"}`);
    }
    if (isStr(rec, "title") && wordRe(s.answer).test(rec.title)) errors.push(`Title "${rec.title}" contains the answer ${s.answer}`);
    if (misspellings.has(s.answer)) warnings.push(`${s.answer} looks like a misspelling of ${misspellings.get(s.answer)}`);
    tagCount[c.tag] = (tagCount[c.tag] || 0) + 1;
  }
  for (const [tag, n] of Object.entries(tagCount)) {
    if (n > slots.length / 2) warnings.push(`Clue mix is lopsided: ${n} of ${slots.length} clues are ${tag}`);
  }
  const clueList = slots.filter((s) => clues[s.id] && isStr(clues[s.id], "clue")).map((s) => ({ id: s.id, answer: s.answer, clue: clues[s.id].clue }));
  return { errors, warnings, answers, clues: clueList };
}

function daysApart(a, b) {
  return Math.abs((Date.parse(a) - Date.parse(b)) / 86400000);
}

/** Repeat rule between entries with different dates. entries: [{date, answers}] */
// Repeat rule. Within a level: no answer again within 14 days. Across levels (someone may play
// all three on one day): no answer of 4 or more letters in two levels on the same date.
export const CROSS_LEVEL_MIN = 4;
function repeatErrors(entry, others) {
  const errs = [];
  const lv = entry.level || "mini";
  const strict = entry.date >= ANSWER_RULES_FROM[lv];
  for (const o of others) {
    if (o === entry) continue;
    if ((o.level || "mini") === lv) {
      if (o.date === entry.date || daysApart(o.date, entry.date) > REPEAT_WINDOW_DAYS) continue;
      for (const a of entry.answers) {
        if (o.answers.includes(a)) errs.push(`${a} was also used on ${o.date} (within ${REPEAT_WINDOW_DAYS} days)`);
      }
    } else {
      const gap = daysApart(o.date, entry.date);
      for (const a of entry.answers) {
        if (!o.answers.includes(a)) continue;
        if (o.date === entry.date && a.length >= CROSS_LEVEL_MIN) errs.push(`${a} is also in the ${o.level || "mini"} puzzle on the same day`);
        else if (strict && loadDesiWords().has(a) && gap <= DESI_REPEAT_DAYS) errs.push(`${a} is also in the ${o.level || "mini"} puzzle on ${o.date} (a desi answer can't come back in any level within ${DESI_REPEAT_DAYS} days)`);
        else if (strict && a.length >= LONG_ANSWER_MIN && gap <= LONG_REPEAT_DAYS) errs.push(`${a} is also in the ${o.level || "mini"} puzzle on ${o.date} (a ${LONG_ANSWER_MIN}+ letter answer can't come back in another level within ${LONG_REPEAT_DAYS} days)`);
      }
    }
  }
  return errs;
}

const entryKey = (e) => `${e.date} ${e.level || "mini"}`;
/** Clue-text repeats, reported on the later clue of each pair. entries: [{date, level, clues: [{id, answer, clue}]}] */
function clueRepeatErrors(entry, others) {
  const errs = [];
  if (!entry.clues || entry.date < CLUE_RULES_FROM) return errs;
  for (const o of others) {
    if (o === entry || !o.clues) continue;
    if (entryKey(o) > entryKey(entry)) continue; // the later puzzle reports the pair
    const same = o === entry || entryKey(o) === entryKey(entry);
    const where = `${o.level || "mini"} ${o.date}`;
    for (const c of entry.clues) {
      for (const d of o.clues) {
        if (same && d.id >= c.id) continue;
        if (normClue(c.clue) === normClue(d.clue)) errs.push(`${c.id} (${c.answer}) reuses the clue of ${where} ${d.id} (${d.answer}) word for word: "${c.clue}"`);
        else if (c.answer === d.answer && daysApart(o.date, entry.date) <= NEAR_REPEAT_DAYS && clueSimilarity(c.clue, d.clue) >= NEAR_REPEAT_SIMILARITY) errs.push(`${c.id} (${c.answer}) is too close to the clue on ${where}: "${c.clue}" / "${d.clue}"`);
      }
    }
  }
  return errs;
}

const COMMON_NAMES_MIN = 12; // a name in this many clues or more (Mumbai, Bollywood) is background, not a reference
/** Titles and names in a clue: quoted text, and runs of capitalised words after the first word.
 * `plain` is the set of words seen in lower case anywhere, which marks a capitalised word as ordinary English. */
export function references(text, plain = new Set()) {
  const out = new Set();
  const t = String(text || "");
  for (const m of t.matchAll(/(?:^|[\s(])['"\u2018\u201C]([^'"\u2019\u201D]{3,60})['"\u2019\u201D]/g)) {
    const q = m[1].replace(/_+/g, " ").replace(/\s+/g, " ").trim();
    if (q.length >= 4 && q.split(" ").some((w) => /^[A-Z]/.test(w) && !plain.has(w.toLowerCase()))) out.add(q.toLowerCase());
  }
  const words = t.replace(/['"\u2018\u2019\u201C\u201D:;,.!?()]/g, " ").split(/\s+/).filter(Boolean);
  for (let i = 1; i < words.length; i++) {
    if (!/^[A-Z][A-Za-z]+$/.test(words[i])) continue;
    let j = i;
    while (j + 1 < words.length && /^[A-Z][A-Za-z.]*$/.test(words[j + 1])) j++;
    const run = words.slice(i, j + 1);
    if (run.some((w) => !plain.has(w.toLowerCase()) && (w.length >= 4 || /^[A-Z]{2,}$/.test(w)))) out.add(run.join(" ").toLowerCase());
    i = j;
  }
  return out;
}

/** Report: the same title or name in two puzzles within REFERENCE_DAYS of each other, for puzzles from `from` on. */
export function referenceRepeats(entries, from) {
  const raw = [];
  for (const e of entries) {
    const { slots } = buildPuzzle(e.record.grid, e.record.clues);
    for (const s of slots) if (s.clue) raw.push({ date: e.date, level: e.level || "mini", id: s.id, answer: s.answer, texts: [s.clue, s.easy || ""] });
  }
  const plain = new Set("monday tuesday wednesday thursday friday saturday sunday january february march april may june july august september october november december".split(" "));
  for (const r of raw) for (const t of r.texts) for (const w of t.split(/[^A-Za-z]+/).slice(1)) if (/^[a-z]+$/.test(w)) plain.add(w);
  const items = raw.map((r) => ({ ...r, refs: new Set(r.texts.flatMap((t) => [...references(t, plain)])) }));
  const count = new Map();
  for (const it of items) for (const r of it.refs) count.set(r, (count.get(r) || 0) + 1);
  const lines = [];
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      const a = items[i], b = items[j];
      if (a.date === b.date && a.level === b.level) continue;
      if ((a.date <= from && b.date <= from) || daysApart(a.date, b.date) > REFERENCE_DAYS) continue;
      const shared = [...a.refs].filter((r) => b.refs.has(r) && count.get(r) < COMMON_NAMES_MIN);
      if (shared.length) lines.push(`${shared.join(", ")}: ${a.level} ${a.date} ${a.id} (${a.answer}) and ${b.level} ${b.date} ${b.id} (${b.answer})`);
    }
  }
  return lines;
}

/** Loads published puzzles from a folder, all levels. Returns { manifest, entries: [{date, level?, record}], errors }. */
export function loadPublished(dir) {
  const errors = [];
  const manifestPath = path.join(dir, "manifest.json");
  if (!fs.existsSync(manifestPath)) return { manifest: null, entries: [], errors: ["No manifest.json found"] };
  let manifest;
  try { manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8")); } catch (e) { return { manifest: null, entries: [], errors: ["manifest.json is not valid JSON"] }; }
  const entries = [];
  for (const level of ["mini", ...EXTRA_LEVELS]) {
    const sub = level === "mini" ? dir : path.join(dir, level);
    if (!fs.existsSync(sub)) continue;
    for (const name of fs.readdirSync(sub).filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort()) {
      const date = name.slice(0, 10), shown = level === "mini" ? name : `${level}/${name}`;
      try {
        const file = JSON.parse(fs.readFileSync(path.join(sub, name), "utf8"));
        if (file.date !== date) errors.push(`${shown}: date inside the file is ${file.date}`);
        const record = readPuzzleFile(file);
        if (level === "mini") { delete record.level; entries.push({ date, record }); }
        else entries.push({ date, level, record: { ...record, level } });
      } catch (e) {
        errors.push(`${shown}: could not be read (${e.message})`);
      }
    }
  }
  return { manifest, entries, errors };
}

/** Batch mode. records: plaintext batch records; published: [{date, record}]; today: "YYYY-MM-DD". */
export function checkBatch(records, published, today, misspellings = loadMisspellings(), manifestDates = null, manifest = null) {
  const errors = [], warnings = {}, skipped = [];
  const lvOf = (x) => x.level || (x.record && x.record.level) || "mini";
  const publishedKeys = new Set(published.filter((p) => !(manifestDates && lvOf(p) === "mini")).map((p) => `${lvOf(p)} ${p.date}`));
  for (const d of manifestDates || []) publishedKeys.add(`mini ${d}`);
  for (const lv of EXTRA_LEVELS) for (const d of levelManifest(manifest, lv).dates) publishedKeys.add(`${lv} ${d}`);
  const pubEntries = published.map((p) => {
    const { slots } = buildPuzzle(p.record.grid, p.record.clues || {});
    return { date: p.date, level: lvOf(p), answers: slots.map((s) => s.answer), clues: slots.filter((s) => s.clue).map((s) => ({ id: s.id, answer: s.answer, clue: s.clue })) };
  });
  const batchDates = new Set();
  const checked = [];
  for (const rec of records) {
    const date = rec && rec.date;
    if (publishedKeys.has(`${(rec && rec.level) || "mini"} ${date}`)) { skipped.push(label({ level: rec.level, date })); continue; }
    const tag = date ? label({ level: rec.level, date }) : "(no date)";
    if (typeof date !== "string" || !DATE_RE.test(date)) errors.push(`${tag}: date must be YYYY-MM-DD`);
    else {
      if (date <= today) errors.push(`${tag}: date must be after today (${today})`);
      const key = (rec.level || "mini") + " " + date;
      if (batchDates.has(key)) errors.push(`${tag}: date appears twice in the batch`);
      batchDates.add(key);
    }
    const r = checkRecord(rec, misspellings);
    r.errors.forEach((e) => errors.push(`${tag}: ${e}`));
    warnings[tag] = r.warnings;
    checked.push({ date, level: rec.level, answers: r.answers, clues: r.clues });
  }
  const all = [...pubEntries, ...checked];
  for (const c of checked) repeatErrors(c, all).forEach((e) => errors.push(`${label(c)}: ${e}`));
  for (const c of checked) clueRepeatErrors(c, all).forEach((e) => errors.push(`${label(c)}: ${e}`));
  return { errors, warnings, skipped };
}

/** Published mode. */
export function checkPublished(dir, { today = todayIST(), buffer = 0, warn = 0 } = {}) {
  const { manifest, entries, errors } = loadPublished(dir);
  const warnings = [];
  if (!manifest) return { errors, warnings };
  for (const k of Object.keys(manifest.levels || {})) if (!EXTRA_LEVELS.includes(k)) errors.push(`manifest has an unknown level "${k}"`);
  // Every level is checked on its own, so one level running short never hides another's problems.
  for (const level of ["mini", ...EXTRA_LEVELS]) {
    const mini = level === "mini", pre = mini ? "" : `${level}: `, dirName = mini ? "puzzles" : `puzzles/${level}`;
    const listed = mini || !!(manifest.levels && manifest.levels[level]);
    const { launch, dates } = levelManifest(manifest, level);
    const fileDates = entries.filter((e) => (e.level || "mini") === level).map((e) => e.date);
    const mSet = new Set(dates), fSet = new Set(fileDates);
    for (const d of dates) if (!fSet.has(d)) errors.push(`${pre}manifest lists ${d} but ${dirName}/${d}.json is missing or unreadable`);
    // A level taken out of the manifest (paused) may keep its files.
    if (listed) for (const d of fileDates) if (!mSet.has(d)) errors.push(`${dirName}/${d}.json is not in the manifest`);
    if (dates.length && launch !== [...dates].sort()[0]) errors.push(`${pre}manifest launch (${launch}) is not the earliest date`);
    if ((buffer || warn) && listed) {
      const future = dates.filter((d) => d > today).length;
      const last = [...dates].sort().pop();
      if (warn && future < warn) warnings.push(`${pre}Only ${future} future day(s) published (through ${last || "none"}), under ${warn}: merge the next batch soon`);
    }
    if (buffer && listed) {
      const future = dates.filter((d) => d > today).length;
      if (launch && today >= launch && !mSet.has(today)) errors.push(`${pre}No puzzle published for today (${today})`);
      if (future < buffer) errors.push(`${pre}Only ${future} future day(s) published; the minimum is ${buffer}`);
    }
  }
  const misspellings = loadMisspellings();
  const checked = [];
  for (const e of entries) {
    const r = checkRecord(e.record, misspellings, { published: true, date: e.date });
    r.errors.forEach((x) => errors.push(`${label(e)}: ${x}`));
    checked.push({ date: e.date, level: e.level, answers: r.answers, clues: r.clues });
  }
  for (const c of checked) repeatErrors(c, checked).forEach((x) => errors.push(`${label(c)}: ${x}`));
  for (const c of checked) clueRepeatErrors(c, checked).forEach((x) => errors.push(`${label(c)}: ${x}`));
  return { errors, warnings };
}

/** Answers used within the repeat window either side of today. */
export function usedAnswers(dir, today = todayIST()) {
  const { entries } = loadPublished(dir);
  const from = addDays(today, -REPEAT_WINDOW_DAYS), to = addDays(today, REPEAT_WINDOW_DAYS);
  const out = new Set();
  for (const e of entries) if (e.date >= from && e.date <= to) buildPuzzle(e.record.grid).slots.forEach((s) => out.add(s.answer));
  return [...out].sort();
}

function main(argv) {
  const args = argv.slice(2);
  const valued = new Set(["--buffer", "--warn", "--warnings-file"]);
  const target = args.find((a, i) => !a.startsWith("--") && !valued.has(args[i - 1])) || path.join(ROOT, "puzzles");
  const bi = args.indexOf("--buffer");
  const buffer = bi >= 0 ? Number(args[bi + 1]) : 0;
  const wi = args.indexOf("--warn");
  const warn = wi >= 0 ? Number(args[wi + 1]) : 0;
  const fi = args.indexOf("--warnings-file");
  const warningsFile = fi >= 0 ? args[fi + 1] : null;
  const today = todayIST();
  const puzzlesDir = path.join(ROOT, "puzzles");

  if (args.includes("--repeats")) {
    const dir = fs.existsSync(target) && fs.statSync(target).isDirectory() ? target : puzzlesDir;
    const lines = referenceRepeats(loadPublished(dir).entries, today);
    lines.forEach((l) => console.log(l));
    console.log(lines.length ? `\n${lines.length} reference(s) used twice within ${REFERENCE_DAYS} days. Not errors: check each by eye.` : "No repeated references.");
    return 0;
  }

  if (args.includes("--used")) {
    console.log(usedAnswers(fs.existsSync(target) && fs.statSync(target).isDirectory() ? target : puzzlesDir, today).join(", "));
    return 0;
  }

  if (target.endsWith(".json")) {
    const batch = JSON.parse(fs.readFileSync(target, "utf8"));
    if (!Array.isArray(batch.records)) { console.error("Not a batch file: expected a \"records\" array"); return 1; }
    const loaded = fs.existsSync(path.join(puzzlesDir, "manifest.json")) ? loadPublished(puzzlesDir) : { entries: [], manifest: null };
    const { errors, warnings, skipped } = checkBatch(batch.records, loaded.entries, today, loadMisspellings(), loaded.manifest && loaded.manifest.dates, loaded.manifest);
    for (const rec of batch.records) { const w = warnings[label(rec)]; if (w) rec.warnings = w; }
    fs.writeFileSync(target, JSON.stringify(batch, null, 2) + "\n");
    skipped.forEach((d) => console.log(`${d}: already published, skipped`));
    Object.entries(warnings).forEach(([d, ws]) => ws.forEach((w) => console.log(`warning ${d}: ${w}`)));
    errors.forEach((e) => console.error(`error ${e}`));
    console.log(errors.length ? `\n${errors.length} error(s).` : `\nBatch OK (${batch.records.length - skipped.length} checked).`);
    return errors.length ? 1 : 0;
  }

  const { errors, warnings } = checkPublished(target, { today, buffer, warn });
  warnings.forEach((w) => console.log(`warning ${w}`));
  if (warningsFile) fs.writeFileSync(warningsFile, warnings.map((w) => w + "\n").join(""));
  errors.forEach((e) => console.error(`error ${e}`));
  console.log(errors.length ? `\n${errors.length} error(s).` : "Published puzzles OK.");
  return errors.length ? 1 : 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exit(main(process.argv));
}
