/** Heading used by every section of the website. */

interface SectionHeadingProps {
  eyebrow: string
  title: string
  /** Second line, in the gradient serif. */
  accent: string
  text?: string
  align?: 'center' | 'start'
}

/** Small label, two-part title and optional text above a section. */
export function SectionHeading({ eyebrow, title, accent, text, align = 'center' }: SectionHeadingProps) {
  return (
    <header className="section-heading" data-align={align}>
      <p className="section-eyebrow">{eyebrow}</p>
      <h2>
        {title} <em className="accent-text">{accent}</em>
      </h2>
      {text && <p className="section-text">{text}</p>}
    </header>
  )
}
