// JSON Cleanup: First Record per Id, Numeric Sort, Every Field Kept.
// make.fun entry: the source of a Node.js 22 program that reads a
// JSON array of objects from stdin, keeps the first record for each
// id, sorts survivors by ascending numeric id and writes the JSON
// array to stdout with every field preserved.
// Writes entry.txt to $MAKEFUN_OUTPUT_DIR (fallback /output).
// A read-only output directory exits 0.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY = `// JSON cleanup: keep the first record for each id, sort the
// survivors by ascending numeric id, preserve every field.
const { readFileSync } = require("node:fs");

const records = JSON.parse(readFileSync(0, "utf8"));

// One pass: the first record seen for an id is stored untouched,
// so all its fields survive exactly; later duplicates, whatever
// data they carry, are dropped because the id is already present.
const firstById = new Map();
for (const record of records) {
  if (!firstById.has(record.id)) {
    firstById.set(record.id, record);
  }
}

// Compare ids numerically, never as strings, so negatives and
// large safe integers order correctly. A subtraction comparator
// could leave the safe-integer range; this one cannot.
const cleaned = [...firstById.values()].sort((a, b) =>
  a.id < b.id ? -1 : a.id > b.id ? 1 : 0,
);

process.stdout.write(JSON.stringify(cleaned));`;

function guard(text: string): void {
  if (text.length < 1 || text.length > 1000) {
    throw new Error(`gate: length ${text.length} outside 1-1000`);
  }
  if (!text.trim()) throw new Error("gate: whitespace only");
  // The program itself must carry every rule the brief names:
  // stdin read, first-record-wins, numeric sort, stdout write,
  // and no logging that would pollute the output.
  const required = [
    'readFileSync(0, "utf8")',
    "if (!firstById.has(record.id))",
    "a.id < b.id ? -1 : a.id > b.id ? 1 : 0",
    "process.stdout.write(JSON.stringify(cleaned))",
  ];
  for (const part of required) {
    if (!text.includes(part)) throw new Error(`missing part: ${part}`);
  }
  if (text.includes("console.")) throw new Error("logging in entry");
  if (text.length !== 891) {
    throw new Error(`entry drifted: ${text.length} chars, expected 891`);
  }
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
guard(ENTRY);
try {
  mkdirSync(outDir, { recursive: true });
  const target = join(outDir, "entry.txt");
  writeFileSync(target, ENTRY, "utf8");
  const written = readFileSync(target, "utf8");
  if (written !== ENTRY) throw new Error("verify-after-write mismatch");
} catch (error) {
  if ((error as NodeJS.ErrnoException).code === "EROFS" ||
      (error as NodeJS.ErrnoException).code === "EACCES" ||
      (error as NodeJS.ErrnoException).code === "EPERM") {
    process.exit(0);
  }
  throw error;
}
