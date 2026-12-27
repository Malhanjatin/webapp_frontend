/** Last section of the website. */
import '../styles/closing.css'
import { Link } from 'react-router-dom'
import { getStartedPath } from '@/config/screens'
import { site } from '@/config/site'
import { ArrowRightIcon } from '@/shared/components/Icons'

/** The last section, with one more "Get Started" button. */
export function Closing() {
  return (
    <section className="closing">
      <h2>
        Stop Losing Money to <em>Payments Nobody Chased.</em>
      </h2>
      <p>
        Get a clear view of your recurring revenue, stay ahead of every renewal, and grow with {site.brand}.
      </p>
      <Link className="outline-button" to={getStartedPath}>
        Get Started <ArrowRightIcon />
      </Link>
    </section>
  )
}
