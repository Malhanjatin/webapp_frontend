/** Frame of the signed-in pages. It exists so those pages contain only their own content. */
import './styles/layout.css'
import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { HeroSlotContext } from '@/shared/contexts/heroSlot'
import { SearchContext } from '@/shared/contexts/search'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'

/** Frame for every signed-in page: sidebar, top bar, and the page itself. */
export function AppLayout() {
  const [search, setSearch] = useState('')
  const [heroSlot, setHeroSlot] = useState<HTMLElement | null>(null)

  return (
    <div className="app" id="top">
      <div ref={setHeroSlot} />
      <div className="app-frame">
        <Sidebar />
        <div className="app-main">
          <TopBar search={search} onSearch={setSearch} />
          <SearchContext value={search}>
            <HeroSlotContext value={heroSlot}>
              <Outlet />
            </HeroSlotContext>
          </SearchContext>
        </div>
      </div>
    </div>
  )
}
