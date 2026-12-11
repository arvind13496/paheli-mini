#!/usr/bin/env node
// Rewrites clues in already-published puzzles without touching their grids.
//   node tools/reclue.mjs edits.json [--allow-today]
// edits.json: [{ "level": "mini"|"midi"|"mega", "date": "YYYY-MM-DD", "id": "1A",
//               "clue"?: "...", "easy"?: "...", "why"?: "...", "tag"?: "R"|"GK"|"N"|"C" }]
// Only future puzzles (after today, IST) can be changed, so nobody's solved or in-progress puzzle
// changes under them. The grid, title and answers stay as they are, so saved progress keeps working.
// Run `node tools/check.mjs puzzles/` afterwards; this tool does not commit.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { encode, readPuzzleFile } from "../lib/codec.js";
import { buildPuzzle } from "../lib/grid.js";
import { todayIST } from "../lib/dates.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FIELDS = ["tag", "clue", "easy", "why"];

/** Applies edits to puzzle files under puzzlesDir. Returns { changed: [label], errors: [msg] }. */
export function applyEdits(edits, { puzzlesDir = path.join(ROOT, "puzzles"), today = todayIST(), allowToday = false } = {}) {
  const errors = [], changed = [];
  const byFile = new Map();
  for (const e of edits) {
    const level = e.level || "mini";
    const lbl = `${level} ${e.date} ${e.id}`;
    if (!["mini", "midi", "mega"].includes(level)) { errors.push(`${lbl}: unknown level`); continue; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(e.date || "")) { errors.push(`${lbl}: date must be YYYY-MM-DD`); continue; }
    if (e.date < today || (e.date === today && !allowToday)) { errors.push(`${lbl}: only future puzzles can be changed (today is ${today})`); continue; }
    const file = path.join(puzzlesDir, level === "mini" ? "" : level, `${e.date}.json`);
    if (!fs.existsSync(file)) { errors.push(`${lbl}: ${path.relative(puzzlesDir, file)} not found`); continue; }
    if (!byFile.has(file)) byFile.set(file, []);
    byFile.get(file).push({ ...e, level, lbl });
  }
  for (const [file, list] of byFile) {
    const raw = JSON.parse(fs.readFileSync(file, "utf8"));
    const rec = readPuzzleFile(raw);
    const ids = new Set(buildPuzzle(rec.grid).slots.map((s) => s.id));
    let touched = false;
    for (const e of list) {
      if (!ids.has(e.id) || !rec.clues[e.id]) { errors.push(`${e.lbl}: no such clue in the grid`); continue; }
      const c = rec.clues[e.id];
      for (const f of FIELDS) if (typeof e[f] === "string" && e[f].trim() !== "") c[f] = e[f].trim();
      changed.push(e.lbl);
      touched = true;
    }
    if (touched) fs.writeFileSync(file, JSON.stringify({ ...raw, data: encode(rec) }) + "\n");
  }
  return { changed, errors };
}

function main(argv) {
  const args = argv.slice(2);
  const file = args.find((a) => !a.startsWith("--"));
  if (!file) { console.error("Usage: node tools/reclue.mjs edits.json [--allow-today]"); return 1; }
  const edits = JSON.parse(fs.readFileSync(file, "utf8"));
  if (!Array.isArray(edits)) { console.error("edits.json must be an array"); return 1; }
  const { changed, errors } = applyEdits(edits, { allowToday: args.includes("--allow-today") });
  changed.forEach((c) => console.log(`changed ${c}`));
  errors.forEach((e) => console.error(`error ${e}`));
  console.log(`\n${changed.length} clue(s) changed, ${errors.length} error(s). Now run: node tools/check.mjs puzzles/`);
  return errors.length ? 1 : 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exit(main(process.argv));
}
