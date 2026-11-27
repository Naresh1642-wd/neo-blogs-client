import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiMail, FiLock, FiEye, FiEyeOff, FiArrowRight } from 'react-icons/fi'

import { signIn } from '../../services/auth'
import { useAppDispatch } from '../../store/hooks'
import type { SignInFormData } from '../../types'

function SignIn({ redirectTo = '/posts' }: { redirectTo?: string }) {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [formData, setFormData] = useState<SignInFormData>({
    email: '',
    password: '',
  })

  const { email, password } = formData

  const handleOnChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleOnSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    dispatch(signIn(formData, navigate, redirectTo))
  }

  return (
    <form
      className='flex flex-col gap-4'
      autoComplete='on'
      onSubmit={handleOnSubmit}
    >
      <div className='space-y-1.5'>
        <label
          htmlFor='signin-email'
          className='block text-xs font-semibold text-slate-600 dark:text-zinc-300'
        >
          Email Address
        </label>
        <div className='relative'>
          <FiMail className='w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none' />
          <input
            id='signin-email'
            type='email'
            autoComplete='email'
            name='email'
            required
            value={email}
            onChange={handleOnChange}
            placeholder='you@example.com'
            className='w-full rounded-xl border border-slate-200 dark:border-zinc-700/80 bg-white/80 dark:bg-zinc-900/70 pl-10 pr-3.5 py-2.5 text-sm text-slate-800 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200'
          />
        </div>
      </div>

      <div className='space-y-1.5'>
        <div className='flex items-center justify-between'>
          <label
            htmlFor='signin-password'
            className='block text-xs font-semibold text-slate-600 dark:text-zinc-300'
          >
            Password
          </label>
          <Link
            to='/forgot-password'
            className='text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline'
          >
            Forgot password?
          </Link>
        </div>
        <div className='relative'>
          <FiLock className='w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none' />
          <input
            id='signin-password'
            type={showPassword ? 'text' : 'password'}
            autoComplete='current-password'
            name='password'
            required
            value={password}
            onChange={handleOnChange}
            placeholder='Enter your password'
            className='w-full rounded-xl border border-slate-200 dark:border-zinc-700/80 bg-white/80 dark:bg-zinc-900/70 pl-10 pr-10 py-2.5 text-sm text-slate-800 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all'
          />
          <button
            type='button'
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className='absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-300'
          >
            {showPassword ? (
              <FiEyeOff className='w-4 h-4' />
            ) : (
              <FiEye className='w-4 h-4' />
            )}
          </button>
        </div>
      </div>

      <button
        type='submit'
        className='btn-anim btn-sheen mt-2 w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-md shadow-indigo-500/20 hover:shadow-lg flex items-center justify-center gap-2'
      >
        <span>Sign In</span>
        <FiArrowRight className='w-4 h-4' />
      </button>
    </form>
  )
}

export default SignIn
