import { paths } from '@/config/paths'
import { DonePage } from '../components/DonePage'

export const PasswordChangedPage = () => (
  <DonePage
    completed="reset"
    startPath={paths.forgotPassword}
    title="Password changed"
    subtitle="You can now sign in with your new password."
  />
)
