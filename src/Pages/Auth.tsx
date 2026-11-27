import { useState } from 'react'
import { useLocation } from 'react-router-dom'

import SignIn from '../components/Auth/SignIn'
import SignUp from '../components/Auth/SignUp'
import SocialButtons from '../components/Auth/SocialButtons'
import { useDocumentMeta } from '../hooks/useDocumentMeta'

function Auth() {
  const [isSignUp, setIsSignUp] = useState(false)
  const location = useLocation()
  useDocumentMeta({ title: isSignUp ? 'Create account' : 'Sign in' })

  // Send people back to what they were doing (e.g. the story they wanted to like).
  const from = (location.state as { from?: string } | null)?.from
  const redirectTo = from && from.startsWith('/') ? from : '/posts'

  return (
    <div className='max-w-md mx-auto py-4 sm:py-10'>
      <div className='animate-scale-in neo-surface rounded-3xl p-6 sm:p-8 shadow-card space-y-6'>
        {/* Brand Header */}
        <div className='text-center space-y-2'>
          <div className='animate-float w-12 h-12 mx-auto rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-cyan-500 flex items-center justify-center shadow-md shadow-indigo-500/25'>
            <svg
              viewBox='0 0 24 24'
              fill='none'
              className='w-6 h-6 text-white'
              stroke='currentColor'
              strokeWidth='2.2'
              strokeLinecap='round'
              strokeLinejoin='round'
            >
              <path d='M5 19V5l14 14V5' />
            </svg>
          </div>
          <h1
            key={`title-${isSignUp}`}
            className='animate-fade-in text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white'
          >
            {!isSignUp ? 'Welcome back' : 'Create your account'}
          </h1>
          <p
            key={`sub-${isSignUp}`}
            className='animate-fade-in text-sm text-slate-500 dark:text-zinc-400'
          >
            {!isSignUp
              ? 'Sign in to continue publishing on Neo Blogs'
              : 'Join Neo Blogs to share your stories with the world'}
          </p>
        </div>

        {/* Segmented Mode Switcher */}
        <div className='relative grid grid-cols-2 p-1 rounded-xl bg-slate-100 dark:bg-zinc-900 border border-slate-200/70 dark:border-zinc-800'>
          {/* Sliding active pill */}
          <span
            aria-hidden='true'
            className={`absolute top-1 bottom-1 left-1 w-[calc(50%-0.25rem)] rounded-lg bg-white dark:bg-zinc-800 shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isSignUp ? 'translate-x-full' : 'translate-x-0'
            }`}
          />
          <button
            type='button'
            onClick={() => setIsSignUp(false)}
            className={`relative py-2 text-sm font-semibold rounded-lg transition-colors duration-300 ${
              !isSignUp
                ? 'text-slate-900 dark:text-white'
                : 'text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200'
            }`}
          >
            Sign In
          </button>
          <button
            type='button'
            onClick={() => setIsSignUp(true)}
            className={`relative py-2 text-sm font-semibold rounded-lg transition-colors duration-300 ${
              isSignUp
                ? 'text-slate-900 dark:text-white'
                : 'text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200'
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* Form */}
        <div key={isSignUp ? 'signup' : 'signin'} className='animate-fade-up'>
          {!isSignUp ? (
            <SignIn redirectTo={redirectTo} />
          ) : (
            <SignUp redirectTo={redirectTo} />
          )}
        </div>

        <SocialButtons redirectTo={redirectTo} />

        {/* Toggle Footer */}
        <p className='text-center text-sm text-slate-500 dark:text-zinc-400'>
          {!isSignUp ? "Don't have an account? " : 'Already have an account? '}
          <button
            type='button'
            onClick={() => setIsSignUp((prev) => !prev)}
            className='font-semibold text-indigo-600 dark:text-indigo-400 hover:underline'
          >
            {!isSignUp ? 'Sign Up' : 'Sign In'}
          </button>
        </p>
      </div>
    </div>
  )
}

export default Auth
