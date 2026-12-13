import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { FiArrowLeft, FiEye, FiEyeOff, FiLoader, FiLock, FiShield, FiUser } from 'react-icons/fi'

import * as api from '../api'
import AuthCard from '../components/Auth/AuthCard'
import Field from '../components/Form/Field'
import { APP_NAME } from '../constants/app'
import { USER_ROLE } from '../constants/domain'
import { ROUTES } from '../constants/routes'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { setUser } from '../slices/authSlice'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { getApiError } from '../utils/apiError'

function AdminLogin() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { user } = useAppSelector((state) => state.auth)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)

  useDocumentMeta({ title: 'Admin login' })

  if (user && (user.result.role === USER_ROLE.ADMIN || user.result.role === USER_ROLE.SUPERADMIN)) {
    return <Navigate to={ROUTES.ADMIN} replace />
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    try {
      const { data } = await api.adminLogin(username.trim(), password)
      dispatch(setUser(data))
      toast.success(`Welcome, ${data.result.name}`)
      navigate(ROUTES.ADMIN, { replace: true })
    } catch (error) {
      toast.error(getApiError(error, 'Could not sign in'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthCard
      icon={<FiShield className='w-6 h-6' />}
      title='Admin sign in'
      subtitle={`For ${APP_NAME} administrators only.`}
    >
      <form onSubmit={handleSubmit} className='flex flex-col gap-4' autoComplete='on'>
        <Field
          label='Username'
          name='username'
          required
          autoComplete='username'
          autoCapitalize='none'
          spellCheck={false}
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder='Enter your admin username'
          icon={<FiUser className='w-4 h-4' />}
        />
        <Field
          label='Password'
          name='password'
          type={show ? 'text' : 'password'}
          required
          autoComplete='current-password'
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder='Enter your password'
          icon={<FiLock className='w-4 h-4' />}
          trailing={
            <button
              type='button'
              onClick={() => setShow((prev) => !prev)}
              aria-label={show ? 'Hide password' : 'Show password'}
              className='text-slate-400 hover:text-slate-600 dark:hover:text-zinc-300'
            >
              {show ? <FiEyeOff className='w-4 h-4' /> : <FiEye className='w-4 h-4' />}
            </button>
          }
        />
        <button
          type='submit'
          disabled={busy}
          className='btn-anim btn-sheen mt-1 w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-md shadow-indigo-500/20 flex items-center justify-center gap-2 disabled:opacity-60'
        >
          {busy ? <FiLoader className='w-4 h-4 animate-spin' /> : <FiShield className='w-4 h-4' />}
          <span>{busy ? 'Signing in...' : 'Sign in to admin'}</span>
        </button>
      </form>

      <Link
        to={ROUTES.LANDING}
        className='flex items-center justify-center gap-1.5 text-sm font-semibold text-slate-500 dark:text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors'
      >
        <FiArrowLeft className='w-4 h-4' />
        <span>Back to {APP_NAME}</span>
      </Link>
    </AuthCard>
  )
}

export default AdminLogin
