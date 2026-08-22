export type InitialGroup<T> = { initial: string; items: T[] }

/**
 * Groups an already-sorted list by first letter, bucketing anything non-alphabetic under
 * "#" (the catalogue has "3/4 Sit-Up" and "90/90 Hamstring").
 *
 * Only adjacent items are grouped, so it never reorders or merges runs that the sort
 * separated -- if the list is unsorted, the headers repeat rather than lie about the order.
 */
export function groupByInitial<T extends { name: string }>(items: T[]): InitialGroup<T>[] {
  const groups: InitialGroup<T>[] = []

  for (const item of items) {
    const first = item.name.charAt(0).toUpperCase()
    const initial = /^[A-Z]$/.test(first) ? first : '#'
    const current = groups.at(-1)

    if (current?.initial === initial) current.items.push(item)
    else groups.push({ initial, items: [item] })
  }

  return groups
}
