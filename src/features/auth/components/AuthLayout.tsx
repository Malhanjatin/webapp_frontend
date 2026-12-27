/** Frame of all sign-in and account pages. */
import '../styles/forms.css'
import { Outlet, useLocation } from 'react-router-dom'
import { GlowArea } from '@/shared/components/Glow'
import { ScenePanel } from './ScenePanel'

/**
 * The animated panel on the left and the page's form on the right. Stays mounted for every auth route,
 * so the panel never restarts.
 */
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
