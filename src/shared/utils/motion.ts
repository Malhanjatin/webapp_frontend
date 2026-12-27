/** Movement that respects the "reduce motion" setting. */

export const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

/** Shakes an element sideways once. Does nothing for people who prefer reduced motion. */
export function shake(element: Element) {
  if (reducedMotion.matches) return
  element.animate(
    [0, -7, 6, -4, 3, 0].map((x) => ({ transform: `translateX(${x}px)` })),
    { duration: 380, easing: 'ease-out' },
  )
}
