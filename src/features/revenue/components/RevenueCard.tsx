/** The dashboard's most important numbers. */
import '../styles/revenue-card.css'
import type { Client } from '@/features/clients'
import { planOf } from '@/features/plans'
import { Card } from '@/shared/components/Card'
import { CountUp } from '@/shared/components/CountUp'
import { AlertIcon, ArrowRightIcon, RepeatIcon } from '@/shared/components/Icons'
import { money } from '@/shared/utils/money'
import { total } from '@/shared/utils/total'
import { revenueByMonth } from '../utils/revenueByMonth'

/** This month's revenue, how it changed, key numbers, and a notice about a failed payment. */
export function RevenueCard({ clients }: { clients: Client[] }) {
  const months = revenueByMonth(2026, clients).map(total)
  const revenue = months[11]!
  const change = (revenue / months[10]! - 1) * 100
  const paying = clients.filter((client) => client.status !== 'trial')
  const overdue = clients.filter((client) => client.status === 'past_due')
  const average = revenue / paying.length

  return (
    <Card title="Monthly recurring revenue" icon={<RepeatIcon />}>
      <div className="kpis">
        <div>
          <p className="kpi-hero">
            <CountUp value={revenue} format={money} />
          </p>
          <p className="kpi-change">
            <span className={change >= 0 ? 'chip good' : 'chip bad'}>
              {change >= 0 ? '▲' : '▼'} {Math.abs(change).toFixed(1)}%
            </span>
            from last month
          </p>
        </div>
        <dl className="kpi-tiles">
          <div>
            <dt>Paying clients</dt>
            <dd>
              <CountUp value={paying.length} format={(n) => n.toFixed(0)} />
              <span className="chip info">All plans</span>
            </dd>
          </div>
          <div>
            <dt>Average per client</dt>
            <dd>
              <CountUp value={average} format={money} />
              <span className="chip good">Monthly</span>
            </dd>
          </div>
          <div>
            <dt>Failed payments</dt>
            <dd>
              {overdue.length}
              <span className={overdue.length ? 'chip bad' : 'chip good'}>
                {overdue.length ? money(total(overdue.map((client) => planOf(client.plan).price))) : 'All clear'}
              </span>
            </dd>
          </div>
        </dl>
      </div>
      {overdue[0] && (
        <a className="notice" href="#payments">
          <AlertIcon />
          <span>{overdue[0].name}’s December payment failed. Follow up to avoid an interruption.</span>
          <strong>
            Review <ArrowRightIcon />
          </strong>
        </a>
      )}
    </Card>
  )
}
