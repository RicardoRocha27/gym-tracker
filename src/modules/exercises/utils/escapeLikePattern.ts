/**
 * `%` and `_` are wildcards in ilike, so a user typing "50%" would otherwise match far more
 * than they asked for. Backslash-escape them and the search means what it says.
 */
export function escapeLikePattern(term: string) {
  return term.replace(/[\\%_]/g, (character) => `\\${character}`)
}
