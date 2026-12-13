import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import { FiLock, FiLoader, FiShield, FiEye, FiEyeOff } from 'react-icons/fi'

import * as api from '../api'
import AuthCard from '../components/Auth/AuthCard'
import Field from '../components/Form/Field'
import { MIN_PASSWORD_LENGTH } from '../constants/limits'
import { AUTH_MESSAGES } from '../constants/messages'
import { ROUTES } from '../constants/routes'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { getApiError } from '../utils/apiError'

function ResetPassword() {
  const { token = '' } = useParams<{ token: string }>()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [invalid, setInvalid] = useState(false)

  useDocumentMeta({ title: 'Reset password' })

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (busy) return
    if (password !== confirm) {
      toast.error(AUTH_MESSAGES.PASSWORDS_MISMATCH)
      return
    }
    setBusy(true)
    try {
      await api.resetPassword(token, password, confirm)
      toast.success(AUTH_MESSAGES.PASSWORD_UPDATED_SIGNIN)
      navigate(ROUTES.AUTH, { replace: true })
    } catch (error) {
      const message = getApiError(error, 'Could not reset your password')
      toast.error(message)
      if (/invalid or has expired/i.test(message)) setInvalid(true)
    } finally {
      setBusy(false)
    }
  }

  if (invalid) {
    return (
      <AuthCard
        icon={<FiShield className='w-6 h-6' />}
        title='Link expired'
        subtitle='This reset link is invalid or has already been used.'
      >
        <Link
          to={ROUTES.FORGOT_PASSWORD}
          className='btn-anim btn-sheen w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 flex items-center justify-center'
        >
          Request a new link
        </Link>
      </AuthCard>
    )
  }

  const toggle = (
    <button
      type='button'
      onClick={() => setShow((prev) => !prev)}
      aria-label={show ? 'Hide passwords' : 'Show passwords'}
      className='text-slate-400 hover:text-slate-600 dark:hover:text-zinc-300'
    >
      {show ? <FiEyeOff className='w-4 h-4' /> : <FiEye className='w-4 h-4' />}
    </button>
  )

  return (
    <AuthCard
      icon={<FiShield className='w-6 h-6' />}
      title='Choose a new password'
      subtitle='Pick something you have not used elsewhere.'
    >
      <form onSubmit={handleSubmit} className='flex flex-col gap-4'>
        <Field
          label='New password'
          type={show ? 'text' : 'password'}
          required
          minLength={MIN_PASSWORD_LENGTH}
          autoComplete='new-password'
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
          icon={<FiLock className='w-4 h-4' />}
          trailing={toggle}
        />
        <Field
          label='Confirm new password'
          type={show ? 'text' : 'password'}
          required
          minLength={MIN_PASSWORD_LENGTH}
          autoComplete='new-password'
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          placeholder='Repeat the password'
          icon={<FiLock className='w-4 h-4' />}
        />
        <button
          type='submit'
          disabled={busy}
          className='btn-anim btn-sheen w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-md shadow-indigo-500/20 flex items-center justify-center gap-2 disabled:opacity-60'
        >
          {busy && <FiLoader className='w-4 h-4 animate-spin' />}
          <span>{busy ? 'Updating...' : 'Update password'}</span>
        </button>
      </form>
    </AuthCard>
  )
}

export default ResetPassword
