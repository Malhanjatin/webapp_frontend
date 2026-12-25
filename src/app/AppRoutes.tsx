import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthLayout, authRoutes, RequireAuth } from '@/features/auth'
import { dashboardRoutes } from '@/features/dashboard'
import { paths } from '@/shared/paths'

/** Joins every feature's routes. Pages themselves live in their feature. */
export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        {authRoutes}
        {/* The placeholder borrows the auth layout. Give the real dashboard its own; see the README. */}
        <Route element={<RequireAuth />}>{dashboardRoutes}</Route>
      </Route>
      <Route path="*" element={<Navigate to={paths.home} replace />} />
    </Routes>
  )
}
