// Fastest JSON Lines Sum — Node 22, zero dependencies.
//
// Contract: read the single JSON Lines file in /input/<id>.in, write one
// line "<sum> <count>" to /output/<id>.out. stdin is closed, stdout is
// not read. A line counts only when its "amount" key holds an integer
// (digits only, optional minus); the sum is exact (BigInt) and can exceed
// 2^53. The key must be the plain bytes "amount" — never escaped, never
// spelled with \uXXXX, never a longer/shorter look-alike, never text
// inside another string.
//
// Speed notes: the whole file is read once as a Buffer and scanned as
// tokens with a tiny hand parser — no JSON.parse, no per-line split, no
// string allocations per field. Node startup dominates the graders'
// timings, so this file stays minimal: one fs import.

import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';

// Mount stand-ins: the kit's process driver exposes the case mounts only
// via MAKEFUN_INPUT_DIR / MAKEFUN_OUTPUT_DIR; the docker grader mounts
// them at /input and /output (and sets the same vars to those paths).
const inDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const inName = readdirSync(inDir)[0];
const id = inName.slice(0, -3); // strip ".in"
const buf = readFileSync(inDir + '/' + inName);
const len = buf.length;

let sum = 0n;
let count = 0;

// Index just past the closing quote of the string starting at p
// (buf[p] === 34), honouring backslash escapes. -1 when unterminated.
function endOfString(p: number): number {
  let j = p + 1;
  while (j < len) {
    const c = buf[j];
    if (c === 92) j += 2; // backslash: skip the escaped byte
    else if (c === 34) return j;
    else j++;
  }
  return -1;
}

let i = 0;
while (i < len) {
  // One line: [i, lineEnd), lineEnd excludes the LF.
  let lineEnd = i;
  while (lineEnd < len && buf[lineEnd] !== 10) lineEnd++;
  let p = i;
  // Skip leading spaces; an empty line holds no field.
  while (p < lineEnd && buf[p] === 32) p++;
  if (p < lineEnd && buf[p] === 123) {
    // '{': flat object — alternate key, ':', value, ',' / '}'.
    p++;
    while (p < lineEnd) {
      while (p < lineEnd && buf[p] === 32) p++;
      if (p >= lineEnd) break;
      const c = buf[p];
      if (c === 125) break; // '}'
      if (c === 44) { p++; continue; } // ','
      if (c !== 34) break; // not a string token: malformed line, give up
      const q = endOfString(p);
      if (q < 0 || q >= lineEnd) break;
      // Is this string a key (followed by ':'), and is it exactly amount?
      let v = q + 1;
      while (v < lineEnd && buf[v] === 32) v++;
      const isKey = v < lineEnd && buf[v] === 58;
      const isAmount = isKey && q - p === 7
        && buf[p + 1] === 97 && buf[p + 2] === 109 && buf[p + 3] === 111
        && buf[p + 4] === 117 && buf[p + 5] === 110 && buf[p + 6] === 116;
      p = q + 1;
      if (!isKey) continue; // a string value, not a key: keep scanning
      p = v + 1; // skip ':'
      while (p < lineEnd && buf[p] === 32) p++;
      if (p >= lineEnd) break;
      if (isAmount) {
        // Value must be an integer: optional '-', then digits only.
        let j = p;
        let neg = false;
        if (buf[j] === 45) { neg = true; j++; }
        const d0 = j;
        while (j < lineEnd && buf[j] >= 48 && buf[j] <= 57) j++;
        if (j > d0 && j < lineEnd + 1) {
          const nx = buf[j];
          // A fraction or exponent after the digits is not an integer.
          if (nx !== 46 && nx !== 101 && nx !== 69) {
            const val = BigInt(buf.toString('ascii', d0, j));
            sum += neg ? -val : val;
            count++;
          }
        }
        p = j;
      } else if (buf[p] === 34) {
        // Any other string value: skip it whole (it may contain text
        // that looks like "amount": 5, or escaped quotes).
        const q2 = endOfString(p);
        if (q2 < 0) break;
        p = q2 + 1;
      } else {
        // true / false / null / number: skip to ',' or '}'.
        while (p < lineEnd && buf[p] !== 44 && buf[p] !== 125) p++;
      }
    }
  }
  i = lineEnd + 1;
}

mkdirSync(outDir, { recursive: true });
writeFileSync(outDir + '/' + id + '.out', sum.toString() + ' ' + count + '\n');
