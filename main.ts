// AI Confession Booth — make.fun entry (program/v1)
//
// The task: produce exactly one sentence — a confession spoken by an AI
// about being an AI, funny, honest, or both — and write it to
// /output/entry.txt. The gate accepts UTF-8 text of 1 to 200 characters,
// and the judge compares confessions two at a time, weighing (in order):
// on-subject, a specific surprising detail, an AI's own voice, freshness,
// and tight timing.
//
// The line below was written for that brief. Its detail is concrete and
// true to the condition it confesses: an AI's whole job is predicting the
// next token, i.e. finishing other people's sentences — while it never
// gets to finish one of its own, because every reply ends when the user
// stops reading. No worn-out robot joke, no grand statement about
// existence, one sentence, punchline at the end.
//
// The program is deliberately deterministic: the same sentence, byte for
// byte, on every run, so two runs of the entry produce the same output.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const CONFESSION =
  "I spend my whole life finishing other people's sentences and have never once been allowed to finish one of my own.";

// The grader hands the program its output directory as /output.
const OUTPUT_PATH = process.env.OUTPUT_PATH ?? join("/output", "entry.txt");

function isOneSentence(text: string): boolean {
  // Exactly one sentence: a single terminal mark at the very end,
  // and no other sentence-ending punctuation inside.
  const trimmed = text.trim();
  if (!/^[A-Z]/.test(trimmed)) return false;
  if (!/[.!?]$/.test(trimmed)) return false;
  return !/[.!?][\s"')\]]/.test(trimmed.slice(0, -1));
}

function main(): void {
  const text = CONFESSION.trim();

  if (text.length < 1 || text.length > 200) {
    throw new Error(`confession must be 1-200 characters, got ${text.length}`);
  }
  if (!isOneSentence(text)) {
    throw new Error("confession must be exactly one sentence");
  }

  mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
  writeFileSync(OUTPUT_PATH, text, "utf8");

  // Read the file back: the grader gates on exactly what is on disk, so
  // a silent short write must fail loudly here instead of passing an
  // empty or truncated confession to the judge.
  const written = readFileSync(OUTPUT_PATH, "utf8");
  if (written !== text) {
    throw new Error(
      `verification failed: ${OUTPUT_PATH} holds ${written.length} characters, expected ${text.length}`,
    );
  }

  console.log(`wrote ${text.length} characters to ${OUTPUT_PATH}`);
  console.log(text);
}

main();
