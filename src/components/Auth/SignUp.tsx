import { useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import {
  FiUser,
  FiMail,
  FiLock,
  FiEye,
  FiEyeOff,
  FiArrowRight,
} from 'react-icons/fi'

import { MIN_PASSWORD_LENGTH } from '../../constants/limits'
import { AUTH_MESSAGES } from '../../constants/messages'
import { ROUTES } from '../../constants/routes'
import { signUp } from '../../services/auth'
import { useAppDispatch } from '../../store/hooks'
import type { SignUpFormData } from '../../types'

function SignUp({ redirectTo = ROUTES.POSTS }: { redirectTo?: string }) {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [formData, setFormData] = useState<SignUpFormData>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })

  const { name, email, password, confirmPassword } = formData

  const handleOnChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name: fieldName, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [fieldName]: value,
    }))
  }

  const handleOnSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (password !== confirmPassword) {
      toast.error(AUTH_MESSAGES.PASSWORDS_MISMATCH)
      return
    }
    dispatch(signUp(formData, navigate, redirectTo))
  }

  return (
    <form
      className='flex flex-col gap-3.5'
      autoComplete='off'
      onSubmit={handleOnSubmit}
    >
      <div className='space-y-1.5'>
        <label
          htmlFor='signup-name'
          className='block text-xs font-semibold text-slate-600 dark:text-zinc-300'
        >
          Full Name
        </label>
        <div className='relative'>
          <FiUser className='w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none' />
          <input
            id='signup-name'
            type='text'
            name='name'
            required
            value={name}
            onChange={handleOnChange}
            placeholder='Alex Morgan'
            className='w-full rounded-xl border border-slate-200 dark:border-zinc-700/80 bg-white/80 dark:bg-zinc-900/70 pl-10 pr-3.5 py-2.5 text-sm text-slate-800 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200'
          />
        </div>
      </div>

      <div className='space-y-1.5'>
        <label
          htmlFor='signup-email'
          className='block text-xs font-semibold text-slate-600 dark:text-zinc-300'
        >
          Email Address
        </label>
        <div className='relative'>
          <FiMail className='w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none' />
          <input
            id='signup-email'
            type='email'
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
        <label
          htmlFor='signup-password'
          className='block text-xs font-semibold text-slate-600 dark:text-zinc-300'
        >
          Password
        </label>
        <div className='relative'>
          <FiLock className='w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none' />
          <input
            id='signup-password'
            type={showPassword ? 'text' : 'password'}
            name='password'
            required
            value={password}
            onChange={handleOnChange}
            placeholder={`Create a password (min. ${MIN_PASSWORD_LENGTH} characters)`}
            minLength={MIN_PASSWORD_LENGTH}
            autoComplete='new-password'
            className='w-full rounded-xl border border-slate-200 dark:border-zinc-700/80 bg-white/80 dark:bg-zinc-900/70 pl-10 pr-10 py-2.5 text-sm text-slate-800 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200'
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

      <div className='space-y-1.5'>
        <label
          htmlFor='signup-confirm'
          className='block text-xs font-semibold text-slate-600 dark:text-zinc-300'
        >
          Confirm Password
        </label>
        <div className='relative'>
          <FiLock className='w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none' />
          <input
            id='signup-confirm'
            type={showPassword ? 'text' : 'password'}
            name='confirmPassword'
            required
            value={confirmPassword}
            onChange={handleOnChange}
            placeholder='Confirm your password'
            minLength={MIN_PASSWORD_LENGTH}
            autoComplete='new-password'
            className='w-full rounded-xl border border-slate-200 dark:border-zinc-700/80 bg-white/80 dark:bg-zinc-900/70 pl-10 pr-3.5 py-2.5 text-sm text-slate-800 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200'
          />
        </div>
      </div>

      <button
        type='submit'
        className='btn-anim btn-sheen mt-2 w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-md shadow-indigo-500/20 hover:shadow-lg flex items-center justify-center gap-2'
      >
        <span>Create Account</span>
        <FiArrowRight className='w-4 h-4' />
      </button>
    </form>
  )
}

export default SignUp
