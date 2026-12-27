import { createContext } from 'react'

/** Element above the app frame. A page can fill it with createPortal; AppLayout provides it. */
export const HeroSlotContext = createContext<HTMLElement | null>(null)
