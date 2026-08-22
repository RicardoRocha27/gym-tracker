import { useContext } from 'react'
import { AuthContext, type AuthState } from '../AuthProvider'

export function useAuth(): AuthState {
  const state = useContext(AuthContext)
  if (!state) throw new Error('useAuth must be used inside an AuthProvider')
  return state
}
