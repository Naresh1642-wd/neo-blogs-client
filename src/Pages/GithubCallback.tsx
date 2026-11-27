import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { FiLoader, FiXCircle } from 'react-icons/fi'
import { FaGithub } from 'react-icons/fa'

import AuthCard from '../components/Auth/AuthCard'
import { GITHUB_STATE_KEY, SOCIAL_REDIRECT_KEY } from '../components/Auth/SocialButtons'
import { socialSignIn } from '../services/auth'
import { useAppDispatch } from '../store/hooks'

/** Landing page GitHub redirects back to; swaps the one-time code for a Neo Blogs session. */
function GithubCallback() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const [failed, setFailed] = useState<string | null>(null)
  // The code is single-use, and StrictMode runs effects twice in development.
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return
    started.current = true

    const code = params.get('code')
    const state = params.get('state')
    let expected: string | null = null
    let redirectTo = '/posts'
    try {
      expected = sessionStorage.getItem(GITHUB_STATE_KEY)
      redirectTo = sessionStorage.getItem(SOCIAL_REDIRECT_KEY) || '/posts'
      sessionStorage.removeItem(GITHUB_STATE_KEY)
      sessionStorage.removeItem(SOCIAL_REDIRECT_KEY)
    } catch {
      // storage unavailable; the state check below will fail safely
    }

    if (params.get('error')) {
      setFailed('GitHub sign-in was cancelled.')
      return
    }
    // The state value proves this callback belongs to a sign-in that this browser started.
    if (!code || !state || !expected || state !== expected) {
      setFailed('This sign-in link is invalid or has expired. Please try again.')
      return
    }

    dispatch(socialSignIn('github', code, navigate, redirectTo.startsWith('/') ? redirectTo : '/posts')).then(
      (ok) => {
        if (!ok) setFailed('GitHub sign-in failed. Please try again.')
      }
    )
  }, [params, dispatch, navigate])

  return (
    <AuthCard
      icon={failed ? <FiXCircle className='w-6 h-6' /> : <FaGithub className='w-6 h-6' />}
      title={failed ? 'Sign-in failed' : 'Signing you in...'}
      subtitle={failed ?? 'Completing your GitHub sign-in.'}
    >
      <div role='status' aria-live='polite' className='text-center'>
        {failed ? (
          <Link
            to='/auth'
            className='btn-anim btn-sheen w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 flex items-center justify-center'
          >
            Back to sign in
          </Link>
        ) : (
          <FiLoader className='w-6 h-6 mx-auto animate-spin text-indigo-500' />
        )}
      </div>
    </AuthCard>
  )
}

export default GithubCallback
