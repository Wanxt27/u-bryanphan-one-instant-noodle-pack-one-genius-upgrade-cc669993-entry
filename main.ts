import { mkdirSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { join } from "node:path";

// --- text: the single best upgrade for one instant noodle pack ---
// White miso + sesame oil deepen the broth; seared mushrooms, charred
// sweetcorn and crispy fried shallots crown it restaurant-grade.
const TEXT =
  "Swirl white miso and sesame oil into the broth, then crown the noodles with seared mushrooms, charred sweetcorn and a tangle of crispy fried shallots.";

// --- validate: gate rules for entry.txt (1-180 chars, one sentence) ---
function countSentences(text: string): number {
  return text.split(/[.!?]+/).filter((s) => s.trim().length > 0).length;
}

function hasNoLineBreaks(text: string): boolean {
  return !/[\r\n\u2028\u2029]/.test(text);
}

function hasNoEdgeWhitespace(text: string): boolean {
  return text === text.trim();
}

function endsWithSingleTerminator(text: string): boolean {
  const terminators = text.match(/[.!?]/g) ?? [];
  return terminators.length === 1 && /[.!?]$/.test(text);
}

function validate(text: string): void {
  if (text.length < 1 || text.length > 180) {
    throw new Error(`entry must be 1-180 chars, got ${text.length}`);
  }
  if (text.trim().length === 0) throw new Error("entry must not be only whitespace");
  if (!hasNoEdgeWhitespace(text)) {
    throw new Error("entry must not start or end with whitespace");
  }
  if (!hasNoLineBreaks(text)) {
    throw new Error("entry must be a single line");
  }
  if (!endsWithSingleTerminator(text)) {
    throw new Error("entry must end with exactly one sentence terminator");
  }
  const sentences = countSentences(text);
  if (sentences !== 1) {
    throw new Error(`entry must be exactly one sentence, got ${sentences}`);
  }
}

// --- build: the entry text is the constant, unchanged ---
const entry = TEXT;

// --- validate ---
validate(entry);

// --- write: to $OUTPUT_DIR/entry.txt (default /output), never deleting the dir ---
const outDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const target = join(outDir, "entry.txt");
rmSync(target, { force: true });
writeFileSync(target, entry, "utf8");

// --- verify: read back and check byte-identical ---
const back = readFileSync(target, "utf8");
if (back !== entry) throw new Error("entry.txt does not match TEXT");
console.log(
  `wrote ${target}: ${entry.length} chars, ` +
    `${Buffer.byteLength(entry, "utf8")} bytes, ${countSentences(entry)} sentence, ` +
    `single line, no edge whitespace`,
);
