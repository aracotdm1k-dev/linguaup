import { useContext } from 'react'
import { AuthContext } from '../context/authContext'

// const { user, login, logout, available, sync } = useAuth()
export function useAuth() {
  return useContext(AuthContext)
}
