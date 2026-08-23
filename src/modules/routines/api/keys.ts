export const routineKeys = {
  all: ['routines'] as const,
  list: (includeArchived: boolean) => ['routines', 'list', { includeArchived }] as const,
  detail: (id: string) => ['routines', 'detail', id] as const,
}
