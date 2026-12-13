import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { toast } from 'react-toastify'
import { useEffect } from 'react'

import { AUTH_MESSAGES } from '../constants/messages'
import { ROUTES } from '../constants/routes'
import { checkUserToken } from '../services/checkUserToken'
import { logUserOut } from '../slices/authSlice'
import { useAppDispatch, useAppSelector } from '../store/hooks'

function RequireAuth() {
  const { user } = useAppSelector((state) => state.auth)
  const dispatch = useAppDispatch()
  const location = useLocation()
  const expired = Boolean(user) && !checkUserToken()

  useEffect(() => {
    if (expired) {
      toast.info(AUTH_MESSAGES.SESSION_EXPIRED)
      dispatch(logUserOut())
    }
  }, [expired, dispatch])

  if (!user || expired) {
    return (
      <Navigate
        to={ROUTES.AUTH}
        replace
        state={{ from: location.pathname + location.search }}
      />
    )
  }

  return <Outlet />
}

export default RequireAuth
