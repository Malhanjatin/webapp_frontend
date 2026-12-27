/** The blue light behind the focused control on the auth pages. */
import { createContext, type FocusEvent, type ReactNode, useCallback, useEffect, useRef, useState } from 'react'

export type GlowState = 'idle' | 'submitting' | 'error'

export const GlowContext = createContext<(state: GlowState) => void>(() => {})

/**
 * Wraps the form column with one glow that follows focus. Controls marked
 * data-glow are lit as a whole, for example an input together with its icon.
 */
export function GlowArea({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GlowState>('idle')
  const area = useRef<HTMLDivElement>(null)
  const glow = useRef<HTMLDivElement>(null)
  const target = useRef<HTMLElement | null>(null)

  const place = useCallback(() => {
    const element = target.current
    if (!glow.current || !element?.isConnected) return
    // offsetLeft/Top ignore transforms, so a row that is still rising measures correctly.
    let x = 0
    let y = 0
    let node: Element | null = element
    while (node instanceof HTMLElement && node !== area.current) {
      x += node.offsetLeft
      y += node.offsetTop
      node = node.offsetParent
    }
    const { style } = glow.current
    style.transform = `translate(${x}px, ${y}px)`
    style.width = `${element.offsetWidth}px`
    style.height = `${element.offsetHeight}px`
    style.opacity = '1'
  }, [])

  useEffect(() => {
    // Error messages push controls around without moving focus.
    const observer = new ResizeObserver(place)
    if (area.current) observer.observe(area.current)
    return () => observer.disconnect()
  }, [place])

  /** Moves the light to what has just received focus. */
  function handleFocus({ target: focused }: FocusEvent<HTMLElement>) {
    const lit = focused.closest<HTMLElement>('[data-glow]')
    // A focused heading means a new page: light its first control.
    const first = focused.matches('h1') ? area.current?.querySelector<HTMLElement>('[data-glow]') : null
    target.current = lit ?? first ?? focused
    place()
  }

  return (
    <GlowContext value={setState}>
      <div className="glow-area" ref={area} onFocus={handleFocus}>
        <div className="glow" ref={glow} data-state={state} aria-hidden="true">
          <div className="glow-light" />
        </div>
        {children}
      </div>
    </GlowContext>
  )
}
