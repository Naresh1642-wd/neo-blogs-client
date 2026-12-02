import { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { toast } from 'react-toastify'
import { FiLoader } from 'react-icons/fi'

import * as api from '../api'
import { logUserOut } from '../slices/authSlice'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import type { AdminMe } from '../types'
import { isUnauthorized } from '../services/auth'

type State = 'checking' | 'ok' | 'denied'

/**
 * Guards the admin area. The role stored in the browser is only a hint (anyone can edit
 * it), so every visit is confirmed with the server, which checks the database.
 */
function RequireAdmin() {
  const dispatch = useAppDispatch()
  const { user } = useAppSelector((state) => state.auth)
  const userId = user?.result._id
  const [state, setState] = useState<State>(userId ? 'checking' : 'denied')
  const [me, setMe] = useState<AdminMe | null>(null)

  useEffect(() => {
    if (!userId) {
      setState('denied')
      return
    }
    let active = true
    setState('checking')
    api
      .getAdminMe()
      .then(({ data }) => {
        if (!active) return
        setMe(data)
        setState('ok')
      })
      .catch((error) => {
        if (!active) return
        if (isUnauthorized(error)) {
          toast.info('Session Expired!')
          dispatch(logUserOut())
        } else {
          toast.error('You do not have admin access')
        }
        setState('denied')
      })
    return () => {
      active = false
    }
  }, [userId, dispatch])

  if (state === 'checking') {
    return (
      <div role='status' className='flex items-center justify-center gap-2.5 py-24 text-sm font-medium text-slate-500 dark:text-zinc-400'>
        <FiLoader className='w-4 h-4 animate-spin' />
        <span>Checking admin access...</span>
      </div>
    )
  }

  if (state === 'denied' || !me) return <Navigate to='/admin/login' replace />

  // Child pages read the verified admin with useOutletContext<AdminMe>().
  return <Outlet context={me} />
}

export default RequireAdmin
