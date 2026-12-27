import { useNavigate } from 'react-router-dom'
import { paths } from '@/config/paths'
import { useAuth } from '../contexts/AuthProvider'

/** Opens the sign-up page with the email already filled in. It travels in memory, never in the URL. */
export function useSignUp() {
  const { startFlow } = useAuth()
  const navigate = useNavigate()
  return (email: string) => {
    startFlow({ email })
    navigate(paths.register)
  }
}
