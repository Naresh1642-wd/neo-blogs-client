import { Outlet, Navigate, useLocation } from 'react-router-dom'
import { useAppSelector } from './store/hooks'

/** Guards routes that only make sense when signed out (the sign-in page). */
function PrivateRoute() {
  const { user } = useAppSelector((state) => state.auth)
  // The real location, not the one AnimatedRoutes is still rendering while it fades out.
  const location = useLocation()

  if (!user) return <Outlet />

  // Signing in navigates away from /auth on its own (often back to the page the user
  // came from). While the old page fades out we must not redirect again and undo that.
  if (location.pathname !== '/auth') return <Outlet />

  return <Navigate to='/posts' replace />
}

export default PrivateRoute
