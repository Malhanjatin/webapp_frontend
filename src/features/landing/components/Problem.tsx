/** "The problem" section of the website. */
import '../styles/problem.css'
import { type Problem as ProblemName, ProblemIcon } from './ProblemIcon'
import { SectionHeading } from './SectionHeading'

const PROBLEMS: { icon: ProblemName; title: string; text: string }[] = [
  {
    icon: 'failed',
    title: 'Failed Payments',
    text: 'Cards expire and charges bounce. If nobody notices, that money is gone.',
  },
  {
    icon: 'scattered',
    title: 'Scattered Billing',
    text: 'Plans in one tool, clients in another, and a spreadsheet holding them together.',
  },
  {
    icon: 'unclear',
    title: 'No Clear Revenue',
    text: 'Without one view, it’s hard to say what you’ll earn next month, or why it changed.',
  },
  {
    icon: 'silent',
    title: 'Silent Webhooks',
    text: 'An endpoint stops answering, and you hear about it from a customer.',
  },
]

/** The problems the product solves, as a list of cards. */
export function Problem() {
  return (
    <section className="problem" id="product">
      <SectionHeading
        align="start"
        eyebrow="The problem"
        title="Recurring Revenue"
        accent="Shouldn’t Slip Away."
        text="Expired cards, missed renewals and broken integrations quietly take a share of what you’ve already earned."
      />
      <ul>
        {PROBLEMS.map(({ icon, title, text }) => (
          <li key={title} className="site-card">
            <ProblemIcon problem={icon} />
            <div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
