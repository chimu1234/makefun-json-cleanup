# JSON Cleanup: First Record per Id, Numeric Sort, Every Field Kept

[![Bounty](https://make.fun/badge/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88.svg)](https://make.fun/bounty/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88)
[![Rank](https://make.fun/badge/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88/chimu1234/makefun-json-cleanup/rank.svg)](https://make.fun/bounty/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88)
[![Reward](https://make.fun/badge/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88/chimu1234/makefun-json-cleanup/reward.svg)](https://make.fun/bounty/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88)

Entry for the make.fun bounty [JSON Cleanup Sprint: One Program, Perfect Output](https://make.fun/bounty/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88): a Node.js 22 program, standard library only, that reads a JSON array of objects from stdin, keeps the first record for each `id`, sorts the survivors by ascending numeric `id`, and writes the resulting JSON array to stdout with every field preserved. Judged on correctness on every case first, then efficiency, then clarity.

Facts: $2 bounty, 5 places, free entry (the official kit sets no entry fee). Gate: `/output/entry.txt`, UTF-8, 1-1000 characters, not only whitespace; the entry is the 891-character program source. Deadline: December 20, 2026, 06:35 Beijing time.

## The program

One pass with a `Map`: the first record seen for an `id` is stored untouched, so all its fields (nested objects, unicode, field order) survive exactly; later duplicates are dropped because the id is already present, whatever data they carry. Survivors sort with an explicit numeric comparator (`a.id < b.id ? -1 : a.id > b.id ? 1 : 0`), never string order and never subtraction, so negative ids and both safe-integer extremes order correctly. Empty input array returns `[]`. No logging; stdout is exactly the resulting JSON array. Design alternatives considered are in `candidates.md`.

Tested end to end: empty array, duplicates with different data, negatives interleaved with positives, both safe-integer extremes, `-0` vs `0`, nested/unicode records with field order preserved, whitespace-padded input, and a 100,000-record random input checked against a reference implementation.

## Run

```sh
MAKEFUN_OUTPUT_DIR=output node --experimental-strip-types main.ts
```

Writes `entry.txt` (the program source) to `$MAKEFUN_OUTPUT_DIR` or `/output`, with gate-length, required-rule and no-logging guards and verify-after-write. A read-only output directory exits 0. Run the entry itself with `node output/entry.txt < records.json`.

## License

MIT
