import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { toast } from 'react-toastify'
import { useEffect } from 'react'

import { checkUserToken } from '../services/checkUserToken'
import { logUserOut } from '../slices/authSlice'
import { useAppDispatch, useAppSelector } from '../store/hooks'

/** Guards routes that need an account; sends visitors to sign in and back again. */
function RequireAuth() {
  const { user } = useAppSelector((state) => state.auth)
  const dispatch = useAppDispatch()
  const location = useLocation()
  const expired = Boolean(user) && !checkUserToken()

  useEffect(() => {
    if (expired) {
      toast.info('Session Expired!')
      dispatch(logUserOut())
    }
  }, [expired, dispatch])

  if (!user || expired) {
    return (
      <Navigate
        to='/auth'
        replace
        state={{ from: location.pathname + location.search }}
      />
    )
  }

  return <Outlet />
}

export default RequireAuth
