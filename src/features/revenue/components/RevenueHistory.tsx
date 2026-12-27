/** Revenue through the year. */
import '../styles/revenue-history.css'
import { type CSSProperties, useState } from 'react'
import type { Client } from '@/features/clients'
import { PLANS } from '@/features/plans'
import { Card } from '@/shared/components/Card'
import { ChartIcon } from '@/shared/components/Icons'
import { money } from '@/shared/utils/money'
import { total } from '@/shared/utils/total'
import { type Year, YEARS } from '../api'
import { MONTHS, revenueByMonth } from '../utils/revenueByMonth'

/** Stacked bars by plan with a tooltip and a year filter. "Show table" gives the same numbers as text. */
export function RevenueHistory({ clients }: { clients: Client[] }) {
  const [year, setYear] = useState<Year>(2026)
  const [pointed, setPointed] = useState<number>()
  const [asTable, setAsTable] = useState(false)

  const months = revenueByMonth(year, clients)
  const highest = Math.max(...months.map(total))
  // With nothing pointed at, the latest month is highlighted.
  const selected = pointed ?? months.length - 1

  return (
    <Card
      title="Annual revenue history"
      icon={<ChartIcon />}
      actions={
        <div className="card-actions">
          <button type="button" className="text-button" onClick={() => setAsTable(!asTable)}>
            {asTable ? 'Show chart' : 'Show table'}
          </button>
          <select
            className="select"
            aria-label="Year"
            value={year}
            onChange={(event) => setYear(Number(event.target.value) as Year)}
          >
            {YEARS.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </div>
      }
    >
      {asTable ? (
        <div className="table-scroll history-table">
          <table>
            <thead>
              <tr>
                <th scope="col">{year}</th>
                {PLANS.map((plan) => (
                  <th key={plan.id} scope="col" className="number">
                    {plan.name}
                  </th>
                ))}
                <th scope="col" className="number">
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              {months.map((values, i) => (
                <tr key={MONTHS[i]}>
                  <th scope="row">{MONTHS[i]}</th>
                  {values.map((value, plan) => (
                    <td key={plan} className="number">
                      {money(value)}
                    </td>
                  ))}
                  <td className="number">{money(total(values))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <>
          {/* The key replays the bars growing when the year changes. */}
          <div className="bars" key={year} onPointerLeave={() => setPointed(undefined)}>
            {months.map((values, i) => (
              <button
                key={MONTHS[i]}
                type="button"
                className="bar"
                data-selected={i === selected ? '' : undefined}
                style={{ '--i': i } as CSSProperties}
                onPointerEnter={() => setPointed(i)}
                onFocus={() => setPointed(i)}
                onBlur={() => setPointed(undefined)}
                onClick={() => setPointed(i)}
                aria-label={`${MONTHS[i]} ${year}: ${money(total(values))}. ${PLANS.map(
                  (plan, p) => `${plan.name} ${money(values[p]!)}`,
                ).join(', ')}`}
              >
                <span className="bar-plot">
                  <span className="bar-stack" style={{ height: `${(total(values) / highest) * 100}%` }}>
                    {PLANS.map((plan, p) =>
                      values[p] ? <span key={plan.id} data-plan={plan.id} style={{ flexGrow: values[p] }} /> : null,
                    ).reverse()}
                  </span>
                </span>
                {MONTHS[i]}
              </button>
            ))}
            <div
              className="bar-tip"
              data-side={selected > 5 ? 'left' : 'right'}
              style={{ '--at': selected } as CSSProperties}
              aria-hidden="true"
            >
              <p>
                {MONTHS[selected]} {year}
              </p>
              <dl>
                <div>
                  <dt>Total</dt>
                  <dd>{money(total(months[selected]!))}</dd>
                </div>
                {PLANS.map((plan, p) => (
                  <div key={plan.id}>
                    <dt data-plan={plan.id}>{plan.name}</dt>
                    <dd>{money(months[selected]![p]!)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
          <div className="legend">
            <span>Monthly revenue by plan</span>
            {PLANS.map((plan) => (
              <span key={plan.id} data-plan={plan.id}>
                {plan.name}
              </span>
            ))}
          </div>
        </>
      )}
    </Card>
  )
}
