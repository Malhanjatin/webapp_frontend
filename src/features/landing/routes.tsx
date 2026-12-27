/** Addresses of the website. */
import { Route } from 'react-router-dom'
import { paths, sectionPaths } from '@/config/paths'
import { LandingPage } from './pages/LandingPage'

// One page for all of these addresses, so moving between sections doesn't reload it.
export const landingRoutes = (
  <Route element={<LandingPage />}>
    {[paths.home, ...sectionPaths].map((path) => (
      <Route key={path} path={path} element={null} />
    ))}
  </Route>
)
