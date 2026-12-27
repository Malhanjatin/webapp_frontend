/** Small revenue chart for a website tile. */
import type { Client } from '@/features/clients'
import { PLANS } from '@/features/plans'
import { MONTHS, revenueByMonth } from '@/features/revenue'
import { Card } from '@/shared/components/Card'
import { ChartIcon } from '@/shared/components/Icons'
import { money } from '@/shared/utils/money'
import { total } from '@/shared/utils/total'

const FIRST = 7
const SELECTED = 9

/** Five months of the revenue chart, sized for a small tile, with one month's numbers beside it. */
export function MiniChart({ clients }: { clients: Client[] }) {
  const months = revenueByMonth(2026, clients)
  const shown = months.slice(FIRST)
  const highest = Math.max(...shown.map(total))
  const selected = months[SELECTED]!
  return (
    <>
      <Card title="Annual revenue history" icon={<ChartIcon />}>
        <div className="mini-bars">
          {shown.map((values, i) => (
            <div key={MONTHS[FIRST + i]} data-selected={FIRST + i === SELECTED ? '' : undefined}>
              <span style={{ height: `${(total(values) / highest) * 100}%` }}>
                {values.map((value, plan) => <i key={plan} style={{ flexGrow: value }} />).reverse()}
              </span>
              {MONTHS[FIRST + i]}
            </div>
          ))}
        </div>
      </Card>
      <dl className="white-note mini-tip">
        <dt>{MONTHS[SELECTED]} 2026</dt>
        <dd>{money(total(selected))}</dd>
        {PLANS.map((plan, i) => (
          <div key={plan.id}>
            <dt>{plan.name}</dt>
            <dd>{money(selected[i]!)}</dd>
          </div>
        ))}
      </dl>
    </>
  )
}
