export type WeeklyGoal = {
  id: string
  target: number
  /** Set while the goal is on hold. The target is kept, so it can be resumed as it was. */
  pausedAt: string | null
}
