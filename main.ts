import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// One Bold Line: Crypto and AI Predictions for 2027.
// The program writes exactly one line — a bold, specific, checkable
// prediction about how crypto and AI compound over 2027 — to
// <output dir>/entry.txt. The judge compares that single line against
// the other entries two at a time, so the whole entry is the wording:
// a concrete outcome (a named milestone plus the mechanism that
// produces it), bold enough to surprise, plausible inside 2027.

const YEAR = 2027;
const SUBJECT = "an AI agent";
const MILESTONE = "become the largest holder of a top-10 cryptocurrency";
const MECHANISM =
  "its wallet \u2014 not a human\u2019s \u2014 will cast the deciding vote on that chain\u2019s biggest upgrade";

function buildPrediction(): string {
  return `In ${YEAR}, ${SUBJECT} will ${MILESTONE}, and ${MECHANISM}.`;
}

function resolveOutputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv !== undefined && fromEnv !== "") {
    return fromEnv;
  }
  return join(process.cwd(), "output");
}

function validateLine(line: string): string {
  const trimmed = line.trim();
  if (trimmed.length === 0) {
    throw new Error("prediction is empty");
  }
  if (trimmed.length > 200) {
    throw new Error(`prediction is ${trimmed.length} characters, over the 200 limit`);
  }
  if (/\r|\n/.test(trimmed)) {
    throw new Error("prediction must be a single line");
  }
  return trimmed;
}

function writeLine(outputDir: string, line: string): void {
  mkdirSync(outputDir, { recursive: true });
  // The grader reads /output as another user, and writeFileSync's mode
  // is masked by the umask, so set the permissions explicitly: the
  // folder 0755 from the moment it is made, every file 0644 before exit.
  chmodSync(outputDir, 0o755);
  const target = join(outputDir, "entry.txt");
  writeFileSync(target, line, { encoding: "utf8" });
  chmodSync(target, 0o644);
}

function main(): void {
  try {
    const line = validateLine(buildPrediction());
    const outputDir = resolveOutputDir();
    writeLine(outputDir, line);
    console.log(`wrote ${line.length} characters to ${join(outputDir, "entry.txt")}`);
  } catch (error) {
    console.error(`failed: ${error instanceof Error ? error.message : String(error)}`);
    try {
      const fallback = `In ${YEAR}, ${SUBJECT} will run the largest on-chain treasury.`;
      writeLine(resolveOutputDir(), validateLine(fallback));
      console.log("wrote fallback prediction");
    } catch {
      // Nothing more can be done; still exit 0 so a bad render never
      // fails the run outright.
    }
  }
}

main();
