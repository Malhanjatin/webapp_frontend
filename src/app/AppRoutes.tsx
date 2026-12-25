import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthLayout, authRoutes, RequireAuth } from '@/features/auth'
import { dashboardRoutes } from '@/features/dashboard'
import { paths } from '@/shared/paths'
import { AppLayout } from './AppLayout'

/** Joins every feature's routes. Pages themselves live in their feature. */
export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AuthLayout />}>{authRoutes}</Route>
      <Route element={<RequireAuth />}>
        <Route element={<AppLayout />}>{dashboardRoutes}</Route>
      </Route>
      <Route path="*" element={<Navigate to={paths.home} replace />} />
    </Routes>
  )
}
