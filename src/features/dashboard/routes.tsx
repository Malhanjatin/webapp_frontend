/** Address of the dashboard. */
import { Route } from 'react-router-dom'
import { paths } from '@/config/paths'
import { DashboardPage } from './pages/DashboardPage'

export const dashboardRoutes = <Route path={paths.dashboard} element={<DashboardPage />} />
