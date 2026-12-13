import { Outlet, Navigate, useLocation } from 'react-router-dom'
import { ROUTES } from './constants/routes'
import { useAppSelector } from './store/hooks'

function PrivateRoute() {
  const { user } = useAppSelector((state) => state.auth)
  const location = useLocation()

  if (!user) return <Outlet />

  if (location.pathname !== ROUTES.AUTH) return <Outlet />

  return <Navigate to={ROUTES.POSTS} replace />
}

export default PrivateRoute
