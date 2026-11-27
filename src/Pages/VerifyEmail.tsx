import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { FiCheckCircle, FiLoader, FiMail, FiXCircle } from 'react-icons/fi'

import * as api from '../api'
import AuthCard from '../components/Auth/AuthCard'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { updateUser } from '../slices/authSlice'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { getApiError } from '../utils/apiError'

type State = 'working' | 'done' | 'failed'

function VerifyEmail() {
  const { token = '' } = useParams<{ token: string }>()
  const dispatch = useAppDispatch()
  const { user } = useAppSelector((state) => state.auth)
  const [state, setState] = useState<State>('working')
  const [message, setMessage] = useState('')
  // The link is single-use, and React StrictMode runs effects twice in development.
  const started = useRef(false)

  useDocumentMeta({ title: 'Verify email' })

  useEffect(() => {
    if (started.current) return
    started.current = true
    api
      .verifyEmail(token)
      .then(({ data }) => {
        // Only touch the stored profile if the verified account is the signed-in one.
        if (user && user.result._id === data.result._id) {
          dispatch(updateUser({ emailVerified: true }))
        }
        setState('done')
      })
      .catch((error) => {
        setMessage(getApiError(error, 'This verification link is invalid or has expired'))
        setState('failed')
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  return (
    <AuthCard
      icon={
        state === 'working' ? (
          <FiLoader className='w-6 h-6 animate-spin' />
        ) : state === 'done' ? (
          <FiCheckCircle className='w-6 h-6' />
        ) : (
          <FiXCircle className='w-6 h-6' />
        )
      }
      title={
        state === 'working'
          ? 'Verifying your email...'
          : state === 'done'
          ? 'Email verified'
          : 'Verification failed'
      }
      subtitle={
        state === 'done'
          ? 'Thanks! You can now publish stories on Neo Blogs.'
          : state === 'failed'
          ? message
          : undefined
      }
    >
      <div role='status' aria-live='polite'>
        {state === 'done' && (
          <Link
            to={user ? '/posts' : '/auth'}
            className='btn-anim btn-sheen w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 flex items-center justify-center'
          >
            {user ? 'Continue to stories' : 'Sign in'}
          </Link>
        )}
        {state === 'failed' && (
          <div className='space-y-3 text-center'>
            <p className='text-sm text-slate-500 dark:text-zinc-400 inline-flex items-center gap-2'>
              <FiMail className='w-4 h-4' />
              <span>
                {user
                  ? 'Request a fresh link from Settings.'
                  : 'Sign in, then request a fresh link from Settings.'}
              </span>
            </p>
            <Link
              to={user ? '/settings' : '/auth'}
              className='btn-anim w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-500/15 flex items-center justify-center'
            >
              {user ? 'Open settings' : 'Sign in'}
            </Link>
          </div>
        )}
      </div>
    </AuthCard>
  )
}

export default VerifyEmail
