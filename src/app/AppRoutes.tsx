/** Which page opens at which address. The only place that decides which pages need a signed-in user. */
import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthLayout, authRoutes, RequireAuth } from '@/features/auth'
import { dashboardRoutes } from '@/features/dashboard'
import { landingRoutes } from '@/features/landing'
import { paths } from '@/config/paths'
import { AppLayout } from './layout/AppLayout'
import { EntryLayout } from './layout/EntryLayout'

/**
 * Joins every feature's routes. Signed-in pages go inside RequireAuth; an unknown address opens the
 * website.
 */
export function AppRoutes() {
  return (
    <Routes>
      {landingRoutes}
      <Route element={<EntryLayout />}>
        <Route element={<AuthLayout />}>{authRoutes}</Route>
      </Route>
      <Route element={<RequireAuth />}>
        <Route element={<AppLayout />}>{dashboardRoutes}</Route>
      </Route>
      <Route path="*" element={<Navigate to={paths.home} replace />} />
    </Routes>
  )
}
