import type { ReactNode } from 'react'

interface AuthCardProps {
  icon: ReactNode
  title: string
  subtitle?: string
  children: ReactNode
}

/** Centered card used by single-purpose account pages (reset password, verify email...). */
function AuthCard({ icon, title, subtitle, children }: AuthCardProps) {
  return (
    <div className='max-w-md mx-auto py-4 sm:py-10'>
      <div className='animate-scale-in neo-surface rounded-3xl p-6 sm:p-8 shadow-card space-y-6'>
        <div className='text-center space-y-2'>
          <div className='animate-float w-12 h-12 mx-auto rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-cyan-500 text-white flex items-center justify-center shadow-md shadow-indigo-500/25'>
            {icon}
          </div>
          <h1 className='text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white'>
            {title}
          </h1>
          {subtitle && (
            <p className='text-sm text-slate-500 dark:text-zinc-400'>{subtitle}</p>
          )}
        </div>
        {children}
      </div>
    </div>
  )
}

export default AuthCard
