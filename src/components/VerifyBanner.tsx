import { useState } from 'react'
import { toast } from 'react-toastify'
import { FiAlertCircle, FiX } from 'react-icons/fi'

import * as api from '../api'
import { useAppSelector } from '../store/hooks'
import { getApiError } from '../utils/apiError'

const DISMISS_KEY = 'neo_blogs_verify_banner_dismissed'

/** Reminder shown to signed-in users who have not confirmed their email yet. */
function VerifyBanner() {
  const { user } = useAppSelector((state) => state.auth)
  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem(DISMISS_KEY) === '1'
    } catch {
      return false
    }
  })
  const [sending, setSending] = useState(false)

  if (!user || user.result.emailVerified !== false || dismissed) return null

  const resend = async () => {
    setSending(true)
    try {
      const { data } = await api.resendVerification()
      toast.success(data.message)
    } catch (error) {
      toast.error(getApiError(error, 'Could not send the verification email'))
    } finally {
      setSending(false)
    }
  }

  const dismiss = () => {
    setDismissed(true)
    try {
      sessionStorage.setItem(DISMISS_KEY, '1')
    } catch {
      // not persisted: the banner just returns on the next visit
    }
  }

  return (
    <div
      role='status'
      className='animate-fade-in border-b border-amber-200/70 dark:border-amber-500/20 bg-amber-50/90 dark:bg-amber-500/10 text-amber-900 dark:text-amber-200'
    >
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center gap-3 text-sm'>
        <FiAlertCircle className='w-4 h-4 shrink-0' />
        <p className='flex-1 min-w-0'>
          Please verify your email <strong className='break-all'>{user.result.email}</strong> to
          publish stories.{' '}
          <button
            type='button'
            onClick={resend}
            disabled={sending}
            className='font-semibold underline underline-offset-2 hover:no-underline disabled:opacity-60'
          >
            {sending ? 'Sending...' : 'Resend email'}
          </button>
        </p>
        <button
          type='button'
          onClick={dismiss}
          aria-label='Dismiss'
          className='p-1 rounded-md hover:bg-amber-100 dark:hover:bg-amber-500/20 transition-colors'
        >
          <FiX className='w-4 h-4' />
        </button>
      </div>
    </div>
  )
}

export default VerifyBanner
