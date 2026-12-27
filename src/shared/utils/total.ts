/** Adding up. */

/** Adds up a list of numbers. 0 for an empty list. */
export const total = (values: number[]) => values.reduce((sum, value) => sum + value, 0)
