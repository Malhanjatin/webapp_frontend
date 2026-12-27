/**
 * The outermost component. It exists to set up what every page needs: error handling, the signed-in
 * user and the router.
 */
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from '@/features/auth'
import { AppRoutes } from './AppRoutes'
import { ErrorBoundary } from './ErrorBoundary'
import { ScrollManager } from './ScrollManager'

/**
 * The whole app. Order matters: the error message covers everything, and routes need the signed-in
 * user.
 */
export function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <ScrollManager />
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  )
}
