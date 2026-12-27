/** /reset-password/done: end of a password reset. */
import { paths } from '@/config/paths'
import { DonePage } from '../components/DonePage'

/** Confirms that the password was changed. */
export const PasswordChangedPage = () => (
  <DonePage
    completed="reset"
    startPath={paths.forgotPassword}
    title="Password changed"
    subtitle="You can now sign in with your new password."
  />
)
