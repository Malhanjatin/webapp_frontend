import '../styles/forms.css'
import { Outlet, useLocation } from 'react-router-dom'
import { GlowArea } from '@/shared/components/Glow'
import { ScenePanel } from './ScenePanel'

/** Stays mounted for every route, so the panel never restarts. */
export function AuthLayout() {
  const { pathname } = useLocation()
  return (
    <div className="shell">
      <ScenePanel />
      <main className="side">
        <GlowArea>
          {/* The key gives each route fresh state and replays the entrance. */}
          <div key={pathname}>
            <Outlet />
          </div>
        </GlowArea>
      </main>
    </div>
  )
}
