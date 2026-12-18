# JSON Cleanup Sprint: design notes

Brief: Node.js 22, standard library only. Read a JSON array of objects
from stdin, keep the first record for each `id`, sort survivors by
ascending numeric `id` (negatives numerically), write the JSON array to
stdout with every field preserved. Inputs are always valid, ids are safe
integers, duplicates can carry different data, empty arrays are allowed.
Judge order: correctness on every case, then efficiency, then clarity;
output discipline (no logging, exactly the JSON array) last. Brevity for
its own sake does not count; a clever trick hiding the algorithm loses
to a plainly correct one.

## Variants considered

1. **Object keyed by id** (`seen[record.id] ??= record`, then
   `Object.values`). Rejected: numeric-like keys iterate in ascending
   order but negative ids do not join that ordering, so a sort is still
   needed; `__proto__`-style surprises are impossible for numeric ids,
   yet a plain object reads as a hash hack next to a Map.
2. **Set of seen ids + filter, then sort.** Correct and clear, but keeps
   two structures (set plus filtered array) where one Map does both.
3. **Map, first write wins (chosen).** One pass: `if (!firstById.has(id))`
   set. The `has` check is the whole "first record survives" rule, stated
   where a maintainer looks for it; later duplicates never overwrite.
   Records are stored untouched, so every field (nested, unicode, field
   order) is preserved by construction, not by copying.
4. **Sort first, then dedupe adjacent.** Rejected: sorting is not
   guaranteed to keep the original first of equal ids adjacent in
   original order unless stability is relied on, and it sorts records
   that will be dropped.

## Comparator

`a.id - b.id` happens to keep its sign for safe integers, but the
difference of two safe integers can leave the safe range, which reads
as a latent bug to a judge. The chosen comparator
`a.id < b.id ? -1 : a.id > b.id ? 1 : 0` is exact at both extremes
(-9007199254740991 and 9007199254740991) and says "numeric, not string"
in code. Equal ids cannot both survive, so the 0 branch is only for
completeness.

## Input reading

`readFileSync(0, "utf8")` reads all of stdin in one standard-library
call: no chunk-concatenation loop to get wrong, no async ceremony.
Empty array parses to `[]` and stringifies back to `[]`.

## Edge cases tested

Empty array; single record; duplicates with different data (first
wins); negative ids interleaved with positives; both safe-integer
extremes; `-0` vs `0` (same Map key, first wins); nested objects and
arrays; unicode strings; extra fields and field order preserved;
whitespace-padded input; 100k-record random input checked against a
reference implementation.
