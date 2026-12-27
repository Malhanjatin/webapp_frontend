/** Lets public pages adapt to a signed-in visitor. */
import { useAuth } from '../contexts/AuthProvider'

/** Whether someone is known to be signed in. For public pages: false right after a reload, until a signed-in page checks. */
export const useSignedIn = () => Boolean(useAuth().user)
