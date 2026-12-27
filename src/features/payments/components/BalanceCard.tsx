/** Money available for payout. */
import '../styles/balance.css'
import { useState } from 'react'
import { Card } from '@/shared/components/Card'
import { CountUp } from '@/shared/components/CountUp'
import { CalendarIcon, ClockIcon, EyeIcon, PlusIcon, WalletIcon, WebhookIcon } from '@/shared/components/Icons'
import { moneyExact } from '@/shared/utils/money'
import { BALANCE } from '../api'

/**
 * Balance with a button to hide it, the next payout, and two shortcuts.
 *
 * @param props.onCreateClient - Called by "Create client".
 */
export function BalanceCard({ onCreateClient }: { onCreateClient: () => void }) {
  const [hidden, setHidden] = useState(false)
  return (
    <Card title="Available balance" icon={<WalletIcon />} className="balance">
      <div className="balance-row">
        <p className="balance-amount">
          {hidden ? (
            <span aria-label="Balance hidden">$ ••••••</span>
          ) : (
            <CountUp value={BALANCE.available} format={moneyExact} />
          )}
        </p>
        <button
          type="button"
          className="icon-button"
          onClick={() => setHidden(!hidden)}
          aria-label={hidden ? 'Show balance' : 'Hide balance'}
        >
          <EyeIcon crossed={hidden} />
        </button>
        <p className="balance-next">
          <CalendarIcon />
          <strong>{BALANCE.nextPayout}</strong> payout
        </p>
      </div>
      <p className="balance-pill">
        <ClockIcon />
        Payouts arrive every Friday.
      </p>
      <div className="balance-actions">
        <button type="button" className="pill-button primary" onClick={onCreateClient}>
          <PlusIcon />
          Create client
        </button>
        <a className="pill-button" href="#webhooks">
          <WebhookIcon />
          Webhooks
        </a>
      </div>
    </Card>
  )
}
