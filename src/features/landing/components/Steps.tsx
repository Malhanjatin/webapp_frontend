/** "How it works" section of the website. */
import '../styles/steps.css'
import { SectionHeading } from './SectionHeading'

const STEPS = [
  { title: 'Create', text: 'Set up your plans and choose what each one costs.' },
  { title: 'Add', text: 'Add your clients and put each of them on a plan.' },
  { title: 'Connect', text: 'Point webhooks at your app so it hears about every payment.' },
  { title: 'Grow', text: 'Watch renewals come in and follow up on the ones that don’t.' },
]

/** Numbered steps from setting up plans to getting paid. */
export function Steps() {
  return (
    <section className="steps" id="how-it-works">
      <SectionHeading eyebrow="How it works" title="Get Your Billing" accent="Up and Running in Minutes" />
      <ol>
        {STEPS.map(({ title, text }, i) => (
          <li key={title}>
            <span className="step-number" aria-hidden="true">
              0{i + 1}
            </span>
            <div className="site-card">
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
