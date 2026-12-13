import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import { FiKey, FiLoader, FiMail, FiArrowLeft, FiCheckCircle } from 'react-icons/fi'

import * as api from '../api'
import AuthCard from '../components/Auth/AuthCard'
import Field from '../components/Form/Field'
import { AUTH_MESSAGES } from '../constants/messages'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { getApiError } from '../utils/apiError'

function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)

  useDocumentMeta({ title: 'Forgot password' })

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    try {
      await api.forgotPassword(email.trim())
      setSent(true)
    } catch (error) {
      toast.error(getApiError(error, AUTH_MESSAGES.RESET_EMAIL_FAILED))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthCard
      icon={<FiKey className='w-6 h-6' />}
      title='Forgot your password?'
      subtitle={sent ? undefined : 'Enter your email and we will send you a reset link.'}
    >
      {sent ? (
        <div role='status' className='space-y-4 text-center'>
          <FiCheckCircle className='w-10 h-10 mx-auto text-emerald-500' />
          <p className='text-sm text-slate-600 dark:text-zinc-300'>
            If an account exists for <strong>{email}</strong>, a reset link is on its way. It
            is valid for one hour. Check your spam folder if you do not see it.
          </p>
          <button
            type='button'
            onClick={() => setSent(false)}
            className='text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline'
          >
            Use a different email
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className='flex flex-col gap-4'>
          <Field
            label='Email Address'
            type='email'
            name='email'
            required
            autoComplete='email'
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder='you@example.com'
            icon={<FiMail className='w-4 h-4' />}
          />
          <button
            type='submit'
            disabled={busy}
            className='btn-anim btn-sheen w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-md shadow-indigo-500/20 flex items-center justify-center gap-2 disabled:opacity-60'
          >
            {busy && <FiLoader className='w-4 h-4 animate-spin' />}
            <span>{busy ? 'Sending...' : 'Send reset link'}</span>
          </button>
        </form>
      )}

      <Link
        to='/auth'
        className='flex items-center justify-center gap-1.5 text-sm font-semibold text-slate-500 dark:text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors'
      >
        <FiArrowLeft className='w-4 h-4' />
        <span>Back to sign in</span>
      </Link>
    </AuthCard>
  )
}

export default ForgotPassword
