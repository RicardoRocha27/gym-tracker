export const progressKeys = {
  all: ['progress'] as const,
  trained: ['progress', 'trained'] as const,
  history: (exerciseId: string) => ['progress', 'history', exerciseId] as const,
}
