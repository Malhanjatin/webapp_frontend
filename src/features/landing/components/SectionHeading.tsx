interface SectionHeadingProps {
  eyebrow: string
  title: string
  /** Second line, in the gradient serif. */
  accent: string
  text?: string
  align?: 'center' | 'start'
}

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
