import { Outlet, Navigate } from 'react-router-dom'
import { useAppSelector } from './store/hooks'

function PrivateRoute() {
  const { user } = useAppSelector((state) => state.auth)

  return !user ? <Outlet /> : <Navigate to='/posts' replace />
}

export default PrivateRoute
