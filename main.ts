import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const entry =
  'My smart fridge at 2 AM: "Third visit tonight. The cheese moved, the light bill noticed, and even the leftovers are pretending to sleep."';

if (entry.length > 140) {
  throw new Error(`Entry is ${entry.length} characters; limit is 140.`);
}
if (entry.includes("\n") || entry.includes("\r")) {
  throw new Error("Entry must be a single line with no newline.");
}
for (const char of entry) {
  const code = char.codePointAt(0) ?? 0;
  if (code < 32 || code > 126) {
    throw new Error(`Entry contains non-printable or non-ASCII character: ${JSON.stringify(char)}`);
  }
}

const entryBytes = Buffer.from(entry, "utf8");
if (entryBytes.length !== Buffer.byteLength(entry, "utf8")) {
  throw new Error("UTF-8 byte length mismatch for entry.");
}
if (entryBytes.length > 140) {
  throw new Error(`Entry is ${entryBytes.length} UTF-8 bytes; limit is 140.`);
}

const outputDir = process.env.OUTPUT_DIR || "/output";
mkdirSync(outputDir, { recursive: true });

const outputPath = join(outputDir, "entry.txt");
writeFileSync(outputPath, entryBytes);

const readBackBytes = readFileSync(outputPath);
if (!readBackBytes.equals(entryBytes)) {
  throw new Error("Verification failed: entry.txt bytes do not match the entry byte-for-byte.");
}
const readBack = readBackBytes.toString("utf8");
if (readBack !== entry) {
  throw new Error("Verification failed: entry.txt does not match the entry byte-for-byte.");
}

console.log(`Wrote ${entry.length} characters to ${outputPath}`);
console.log(entry);
