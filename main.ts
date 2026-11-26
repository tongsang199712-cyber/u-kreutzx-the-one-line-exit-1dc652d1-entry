// main.ts — make.fun entry for "The One-Line Exit"
// (slug: u-kreutzx-the-one-line-exit-1dc652d1)
//
// What this program does
// ----------------------
// It writes exactly one line to /output/entry.txt: a single-line
// resignation letter that is meant to be genuinely funny.
// The competition gate (see the kit's RULES.txt) requires:
//   * the file is UTF-8 text
//   * its length is between 1 and 140 characters (Unicode code points)
//   * it is not only whitespace
// The judge brief adds the softer requirements this line was written for:
//   * it must read as a resignation letter a person could actually send
//   * the joke should land in that one line, with a surprise turn
//   * it should have a specific voice — a recognisable job behind it
//   * it should be quotable enough that a colleague would forward it
//
// How the program is organised
// ----------------------------
//   * ENTRY_TEXT          — the one line, kept as a single constant
//   * countCodePoints()   — length the way the gate counts it
//   * checkNotEmpty()     — gate rule: at least 1 character
//   * checkWithinLimit()  — gate rule: at most 140 characters
//   * checkNotBlank()     — gate rule: not only whitespace
//   * checkSingleLine()   — form rule: no line breaks anywhere
//   * checkNoOuterPad()   — form rule: no leading/trailing spaces
//   * validateEntry()     — runs every check above, in order
//   * writeEntry()        — creates /output and writes without a newline
//   * verifyWrittenFile() — re-reads the file and compares byte-for-byte
//   * main()              — validate, write, verify, report
//
// The program has no dependencies and runs on Node 22, which executes
// TypeScript directly. It never reads input, never touches the network,
// and always writes the same bytes, so the grader's two runs agree.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// ---------------------------------------------------------------------------
// The entry line
// ---------------------------------------------------------------------------
//
// Voice: a lighthouse keeper — a very specific, lonely, slightly dramatic
// job. The joke turns on the rocks: the hazard he spent years warning ships
// away from turns out to have the better offer, and he is defecting to them.
// The revision tightens the ending into a deadpan job comparison — better
// hours, no meetings — which is the part a colleague would quote back.
// It resigns in its first three words and spends the rest of the line on
// the defection, so it still reads as something a person could actually
// send — short enough to fit a farewell email subject line, in fact.

const ENTRY_TEXT =
  "I resign as lighthouse keeper tonight: after years warning ships off the rocks, I'm joining the rocks — better hours, no meetings.";

// The gate's hard upper bound, in Unicode code points (RULES.txt).
const MAX_CODE_POINTS = 140;

// Where the grader expects the deliverable.
const OUTPUT_DIR = "/output";
const OUTPUT_PATH = "/output/entry.txt";

// ---------------------------------------------------------------------------
// Small helpers — one function per rule, so a failure names its rule
// ---------------------------------------------------------------------------

// Count characters the way a reader (and the gate) sees them: by Unicode
// code point, not by UTF-16 code unit. Spreading a string iterates code
// points, so an astral character still counts as one.
function countCodePoints(text: string): number {
  return [...text].length;
}

// Gate rule 1: the text must contain at least one character.
function checkNotEmpty(text: string): void {
  if (countCodePoints(text) === 0) {
    throw new Error("gate rule failed: entry must be at least 1 character");
  }
}

// Gate rule 2: the text must fit inside the 140-character cap.
function checkWithinLimit(text: string): void {
  const count = countCodePoints(text);
  if (count > MAX_CODE_POINTS) {
    throw new Error(
      `gate rule failed: entry is ${count} characters, over the ${MAX_CODE_POINTS} limit`,
    );
  }
}

// Gate rule 3: the text must not be only whitespace.
function checkNotBlank(text: string): void {
  if (text.trim().length === 0) {
    throw new Error("gate rule failed: entry must not be only whitespace");
  }
}

// Form rule: a one-line exit stays on one line — no LF, no CR, no other
// line separators hiding inside the string.
function checkSingleLine(text: string): void {
  if (/[\n\r\u2028\u2029]/.test(text)) {
    throw new Error("form rule failed: entry must be a single line");
  }
}

// Form rule: padding at either end is wasted characters and can look like
// an accident, so the line must start and end with visible content.
function checkNoOuterPad(text: string): void {
  if (text !== text.trim()) {
    throw new Error("form rule failed: entry has leading or trailing space");
  }
}

// Run every check, cheapest and most fundamental first. Any failure throws
// before a single byte is written, so an invalid entry is never shipped.
function validateEntry(text: string): void {
  checkNotEmpty(text);
  checkNotBlank(text);
  checkSingleLine(text);
  checkNoOuterPad(text);
  checkWithinLimit(text);
}

// ---------------------------------------------------------------------------
// Writing and self-verification
// ---------------------------------------------------------------------------

// Write the line exactly as defined: UTF-8, and crucially with NO trailing
// newline — the file should be the line and nothing else.
function writeEntry(text: string): void {
  mkdirSync(OUTPUT_DIR, { recursive: true });
  writeFileSync(OUTPUT_PATH, text, { encoding: "utf8" });
}

// Re-read what landed on disk and compare it byte-for-byte with the intended
// text. This catches encoding surprises, accidental newlines and partial
// writes before the grader ever sees the file.
function verifyWrittenFile(expected: string): void {
  const onDisk = readFileSync(OUTPUT_PATH);
  const wanted = Buffer.from(expected, "utf8");
  if (!onDisk.equals(wanted)) {
    throw new Error(
      `verification failed: /output/entry.txt (${onDisk.length} bytes) ` +
        `does not match the intended text (${wanted.length} bytes)`,
    );
  }
  if (onDisk.length > 0 && onDisk[onDisk.length - 1] === 0x0a) {
    throw new Error("verification failed: file ends with a trailing newline");
  }
}

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------

function main(): void {
  validateEntry(ENTRY_TEXT);
  writeEntry(ENTRY_TEXT);
  verifyWrittenFile(ENTRY_TEXT);
  const chars = countCodePoints(ENTRY_TEXT);
  const bytes = Buffer.byteLength(ENTRY_TEXT, "utf8");
  console.log(`wrote ${OUTPUT_PATH}: ${chars} characters, ${bytes} bytes`);
}

main();
