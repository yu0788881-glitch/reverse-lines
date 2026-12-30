// First to pass: reverse the lines of a file (make.fun)
// Grader contract: started with no argument; reads the only file in
// /input (<id>.in) and writes /output/<id>.out with the same id.
// Byte-exact: only LF (0x0A) ends a line; every other byte (CR, BOM,
// NUL, ...) stays with its line. A trailing LF ends the last line and
// adds no extra empty line; a last line without LF still counts and
// gains one in the output. Empty input produces an empty output file.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const inputDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const inputName = readdirSync(inputDir).find((name) => name.endsWith(".in"));
if (!inputName) process.exit(1);
const id = inputName.slice(0, -".in".length);

const data = readFileSync(join(inputDir, inputName));

mkdirSync(outputDir, { recursive: true });
const outputPath = join(outputDir, `${id}.out`);

if (data.length === 0) {
  writeFileSync(outputPath, data);
  process.exit(0);
}

// Split into lines at LF bytes, keeping each line's bytes untouched.
// If the file ends with LF, that LF terminates the last line, so the
// empty piece after it is dropped.
const lines: Buffer[] = [];
let start = 0;
for (let i = 0; i < data.length; i++) {
  if (data[i] === 0x0a) {
    lines.push(data.subarray(start, i));
    start = i + 1;
  }
}
if (start < data.length) {
  lines.push(data.subarray(start));
}

lines.reverse();

const parts: Buffer[] = [];
const newline = Buffer.from([0x0a]);
for (const line of lines) {
  parts.push(line, newline);
}
writeFileSync(outputPath, Buffer.concat(parts));
