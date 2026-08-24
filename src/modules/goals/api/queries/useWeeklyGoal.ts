import { useQuery } from '@tanstack/react-query'
import { fetchWeeklyGoal } from '../actions/fetchWeeklyGoal'
import { goalKeys } from '../keys'

export function useWeeklyGoal() {
  return useQuery({ queryKey: goalKeys.weekly, queryFn: fetchWeeklyGoal })
}
