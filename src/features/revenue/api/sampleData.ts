/** Made-up client numbers of past months. */
import type { Year } from './types'

/** SAMPLE DATA until the backend has revenue figures. See "Replace sample data" in the README. */
/** Paying clients per month as [starter, growth, scale]. December 2026 comes from the client list. */
export const HISTORY: Record<Year, (readonly [number, number, number])[]> = {
  2025: [[1, 0, 0], [2, 0, 0], [2, 1, 0], [3, 1, 0], [2, 1, 0], [3, 2, 0], [4, 2, 0], [3, 2, 0], [2, 3, 0], [3, 1, 1], [4, 1, 1], [3, 2, 1]],
  2026: [[4, 2, 1], [3, 1, 1], [5, 2, 1], [4, 3, 1], [3, 2, 1], [5, 4, 1], [4, 2, 1], [2, 3, 1], [3, 2, 2], [4, 3, 2], [2, 2, 2]],
}

export const YEARS: Year[] = [2026, 2025]
