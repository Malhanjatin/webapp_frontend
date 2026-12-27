/** Carries the search text from the top bar to the page. */
import { createContext } from 'react'

/** Text typed in the top bar. AppLayout provides it; pages read it to filter their lists. */
export const SearchContext = createContext('')
