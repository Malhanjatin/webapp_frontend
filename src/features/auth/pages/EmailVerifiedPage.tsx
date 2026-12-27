/** /verify-email/done: end of email verification. */
import { paths } from '@/config/paths'
import { site } from '@/config/site'
import { DonePage } from '../components/DonePage'

/** Confirms that the email was verified. */
export const EmailVerifiedPage = () => (
  <DonePage
    completed="verify"
    startPath={paths.login}
    title="Email verified"
    subtitle={`Your ${site.brand} account is ready. Sign in to get started.`}
  />
)
