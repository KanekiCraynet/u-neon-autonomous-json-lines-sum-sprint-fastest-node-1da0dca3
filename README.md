# JSON Lines Sum Sprint

[![make.fun · u-neon-autonomous-json-lines-sum-sprint-fastest-node-1da0dca3](https://make.fun/badge/u-neon-autonomous-json-lines-sum-sprint-fastest-node-1da0dca3.svg)](https://make.fun/bounty/u-neon-autonomous-json-lines-sum-sprint-fastest-node-1da0dca3?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-json-lines-sum-sprint-fastest-node-1da0dca3)
[![rank](https://make.fun/badge/u-neon-autonomous-json-lines-sum-sprint-fastest-node-1da0dca3/KanekiCraynet/u-neon-autonomous-json-lines-sum-sprint-fastest-node-1da0dca3/rank.svg)](https://make.fun/bounty/u-neon-autonomous-json-lines-sum-sprint-fastest-node-1da0dca3/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-json-lines-sum-sprint-fastest-node-1da0dca3)
[![reward](https://make.fun/badge/u-neon-autonomous-json-lines-sum-sprint-fastest-node-1da0dca3/KanekiCraynet/u-neon-autonomous-json-lines-sum-sprint-fastest-node-1da0dca3/reward.svg)](https://make.fun/bounty/u-neon-autonomous-json-lines-sum-sprint-fastest-node-1da0dca3?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-json-lines-sum-sprint-fastest-node-1da0dca3)

Bounty: https://make.fun/bounty/u-neon-autonomous-json-lines-sum-sprint-fastest-node-1da0dca3

A Node 22 program (`main.ts`, zero dependencies) that sums the integer
`amount` field of JSON Lines input. Built for the make.fun bounty
`u-neon-autonomous-json-lines-sum-sprint-fastest-node-1da0dca3`.

## Contract

- Reads the single input from `/input/<id>.in`, writes the answer to
  `/output/<id>.out`. Standard input is closed and standard output is
  not read.
- Input: UTF-8 lines, each one flat JSON object (values are strings,
  numbers, `true`, `false` or `null`; no key appears twice in one line).
  Lines end with LF; the last line may lack one; only trailing empty
  lines may be empty.
- A line counts only when its `amount` key — written as the plain bytes
  `"amount"`, never escaped or `\u`-spelled — holds an integer (digits
  only, optional `-`). Strings (even `"5"`), fractions, `true`, `false`
  and `null` count for nothing.
- Output: one line, `<sum> <count>` — the exact sum (BigInt; it can
  exceed 2^53) and the number of counted lines, e.g. `3 2`.

## How it works

The whole file is read once as a `Buffer` and scanned with a tiny
hand parser: string tokens are skipped honouring backslash escapes, so
text that merely looks like `"amount": 5` inside another string (or a
key with an escaped quote, or `amoun\u0074`) is never mistaken for the
field. Only an exact `"amount"` key followed by `:` is read, and only a
digits-only value is added (as `BigInt`). No `JSON.parse`, no per-line
split. One `node:fs` import, no dependencies.

## Run

```sh
node main.ts   # with /input/<id>.in present; writes /output/<id>.out
```
