/**
 * How an exercise's rests read as one line.
 *
 * Rest lives on each set now, so a summary has to say whether they agree. "Rest 90s between
 * sets" when they all match, and that they differ when they do -- printing three numbers in a
 * list row would be more detail than a glance can use.
 *
 * The last set is left out of the comparison. A routine typically plans nothing after the final
 * set, and letting that count as disagreement would make every exercise read as varying.
 */
export function describeRest(sets: { rest_seconds: number | null }[]) {
  const considered = sets.length > 1 ? sets.slice(0, -1) : sets
  const values = considered.map((set) => set.rest_seconds)

  if (values.length === 0) return { kind: 'none' as const }
  if (values.every((value) => value === null)) return { kind: 'none' as const }

  const first = values[0]
  return values.every((value) => value === first)
    ? { kind: 'same' as const, seconds: first as number }
    : { kind: 'varies' as const }
}
