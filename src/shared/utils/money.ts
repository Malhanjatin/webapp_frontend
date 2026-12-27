/** Amounts as text, in US dollars. */

const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
const cents = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

/** $1,693 */
export const money = (amount: number) => dollars.format(amount)
/** $1,693.00 */
export const moneyExact = (amount: number) => cents.format(amount)
