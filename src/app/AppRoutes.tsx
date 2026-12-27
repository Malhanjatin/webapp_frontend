import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthLayout, authRoutes, RequireAuth } from '@/features/auth'
import { dashboardRoutes } from '@/features/dashboard'
import { landingRoutes } from '@/features/landing'
import { paths } from '@/config/paths'
import { AppLayout } from './layout/AppLayout'
import { EntryLayout } from './layout/EntryLayout'

/** Joins every feature's routes. Pages themselves live in their feature. */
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
