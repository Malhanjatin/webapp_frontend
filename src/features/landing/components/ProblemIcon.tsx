/** Icons of the problem section. Larger and filled, unlike the shared line icons. */
import type { ReactNode } from 'react'

export type Problem = 'failed' | 'scattered' | 'unclear' | 'silent'

const SHAPES: Record<Problem, ReactNode> = {
  failed: (
    <>
      <rect x="4" y="10" width="38" height="27" rx="6" />
      <path className="cut" d="M4 18.5h38M10 30h9" />
    </>
  ),
  scattered: (
    <>
      <rect x="6" y="5" width="34" height="36" rx="8" />
      <path className="cut" d="M13.5 15h.01M19.5 15h13M13.5 23h.01M19.5 23h13M13.5 31h.01M19.5 31h6" />
    </>
  ),
  unclear: (
    <>
      <rect x="4" y="6" width="38" height="34" rx="6" />
      <path className="cut" d="M4 15.5h38M10 10.8h.01M15 10.8h.01" />
    </>
  ),
  silent: (
    <>
      <path d="M23 5c-8 0-13 6-13 13v8l-4 8h34l-4-8v-8c0-7-5-13-13-13Z" />
      <path d="M17 37a6 6 0 0 0 12 0Z" />
    </>
  ),
}

const BADGES: Record<Problem, string> = {
  failed: 'm33.5 33.5 5 5m0-5-5 5',
  scattered: 'M36 31.5v5M36 40.3v.01',
  unclear: 'M33.8 34a2.3 2.3 0 1 1 3.400 2c-.8.5-1.2 1-1.2 1.900M36 40.6v.01',
  silent: 'm33.5 33.5 5 5m0-5-5 5',
}

/** Blue shape with a white badge at its corner. */
export function ProblemIcon({ problem }: { problem: Problem }) {
  return (
    <span className="problem-icon" aria-hidden="true">
      <svg viewBox="0 0 48 48">
        {SHAPES[problem]}
        <circle className="badge" cx="36" cy="36" r="9.5" />
        <path className="badge-mark" d={BADGES[problem]} />
      </svg>
    </span>
  )
}
