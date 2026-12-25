import { Route } from 'react-router-dom'
import { paths } from '@/shared/paths'
import { DashboardPage } from './pages/DashboardPage'

export const dashboardRoutes = <Route path={paths.home} element={<DashboardPage />} />
