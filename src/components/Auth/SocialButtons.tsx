import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { FaGithub } from 'react-icons/fa'
import { toast } from 'react-toastify'

import { GITHUB_OAUTH_AUTHORIZE_URL, GOOGLE_GSI_SCRIPT_URL } from '../../constants/app'
import {
  GOOGLE_BUTTON_MAX_WIDTH,
  GOOGLE_BUTTON_MIN_WIDTH,
  OAUTH_STATE_BYTES,
} from '../../constants/limits'
import { AUTH_MESSAGES } from '../../constants/messages'
import { ROUTES } from '../../constants/routes'
import { STORAGE_KEYS } from '../../constants/storage'
import { socialSignIn } from '../../services/auth'
import { useAppDispatch } from '../../store/hooks'

const GOOGLE_CLIENT_ID = (process.env.REACT_APP_GOOGLE_CLIENT_ID || '').trim()
const GITHUB_CLIENT_ID = (process.env.REACT_APP_GITHUB_CLIENT_ID || '').trim()

export const GITHUB_STATE_KEY = STORAGE_KEYS.GITHUB_STATE
export const SOCIAL_REDIRECT_KEY = STORAGE_KEYS.SOCIAL_REDIRECT

interface GoogleCredentialResponse {
  credential?: string
}

interface GoogleIdApi {
  initialize: (config: {
    client_id: string
    callback: (response: GoogleCredentialResponse) => void
  }) => void
  renderButton: (parent: HTMLElement, options: Record<string, unknown>) => void
}

declare global {
  interface Window {
    google?: { accounts: { id: GoogleIdApi } }
  }
}

let googleScript: Promise<void> | null = null

function loadGoogleScript(): Promise<void> {
  if (window.google?.accounts?.id) return Promise.resolve()
  if (!googleScript) {
    googleScript = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = GOOGLE_GSI_SCRIPT_URL
      script.async = true
      script.defer = true
      script.onload = () => resolve()
      script.onerror = () => {
        googleScript = null
        reject(new Error('Google script failed to load'))
      }
      document.head.appendChild(script)
    })
  }
  return googleScript
}

function randomState(): string {
  const bytes = new Uint8Array(OAUTH_STATE_BYTES)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
}

export const socialLoginEnabled = Boolean(GOOGLE_CLIENT_ID || GITHUB_CLIENT_ID)

function SocialButtons({ redirectTo = ROUTES.POSTS }: { redirectTo?: string }) {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const googleRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || !googleRef.current) return
    let cancelled = false

    loadGoogleScript()
      .then(() => {
        const api = window.google?.accounts.id
        const el = googleRef.current
        if (cancelled || !api || !el) return
        api.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: (response) => {
            if (response.credential) {
              dispatch(socialSignIn('google', response.credential, navigate, redirectTo))
            }
          },
        })
        el.innerHTML = ''
        api.renderButton(el, {
          type: 'standard',
          theme: document.documentElement.classList.contains('dark')
            ? 'filled_black'
            : 'outline',
          size: 'large',
          text: 'continue_with',
          shape: 'pill',
          width: Math.min(el.clientWidth || GOOGLE_BUTTON_MIN_WIDTH, GOOGLE_BUTTON_MAX_WIDTH),
        })
      })
      .catch(() => {
        if (!cancelled) toast.error(AUTH_MESSAGES.GOOGLE_LOAD_FAILED)
      })

    return () => {
      cancelled = true
    }
  }, [dispatch, navigate, redirectTo])

  const handleGithub = () => {
    const state = randomState()
    try {
      sessionStorage.setItem(GITHUB_STATE_KEY, state)
      sessionStorage.setItem(SOCIAL_REDIRECT_KEY, redirectTo)
    } catch {
      toast.error(AUTH_MESSAGES.GITHUB_STORAGE_REQUIRED)
      return
    }
    const params = new URLSearchParams({
      client_id: GITHUB_CLIENT_ID,
      redirect_uri: `${window.location.origin}${ROUTES.GITHUB_CALLBACK}`,
      scope: 'read:user user:email',
      state,
    })
    window.location.assign(`${GITHUB_OAUTH_AUTHORIZE_URL}?${params}`)
  }

  if (!socialLoginEnabled) return null

  return (
    <div className='space-y-3'>
      <div className='flex items-center gap-3 text-xs font-medium text-slate-400 dark:text-zinc-500'>
        <span className='h-px flex-1 bg-slate-200 dark:bg-zinc-800' />
        <span>or continue with</span>
        <span className='h-px flex-1 bg-slate-200 dark:bg-zinc-800' />
      </div>

      {GOOGLE_CLIENT_ID && <div ref={googleRef} className='flex justify-center min-h-[44px]' />}

      {GITHUB_CLIENT_ID && (
        <button
          type='button'
          onClick={handleGithub}
          className='btn-anim w-full inline-flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-full text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white shadow-sm'
        >
          <FaGithub className='w-4 h-4' />
          <span>Continue with GitHub</span>
        </button>
      )}
    </div>
  )
}

export default SocialButtons
