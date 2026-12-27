export const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

export function shake(element: Element) {
  if (reducedMotion.matches) return
  element.animate(
    [0, -7, 6, -4, 3, 0].map((x) => ({ transform: `translateX(${x}px)` })),
    { duration: 380, easing: 'ease-out' },
  )
}
