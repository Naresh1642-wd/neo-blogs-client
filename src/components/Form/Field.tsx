import { useId, type InputHTMLAttributes, type ReactNode } from 'react'

interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  label: string
  icon?: ReactNode
  hint?: string
  /** Rendered inside the input on the right (e.g. show/hide password). */
  trailing?: ReactNode
}

export const inputClass =
  'w-full rounded-xl border border-slate-200 dark:border-zinc-700/80 bg-white/80 dark:bg-zinc-900/70 py-2.5 text-sm text-slate-800 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 focus:bg-white dark:focus:bg-zinc-900 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed'

/** Labelled text input with optional leading icon, trailing control and hint. */
function Field({ label, icon, hint, trailing, className, ...inputProps }: FieldProps) {
  const id = useId()
  const hintId = `${id}-hint`

  return (
    <div className='space-y-1.5'>
      <label htmlFor={id} className='block text-xs font-semibold text-slate-600 dark:text-zinc-300'>
        {label}
      </label>
      <div className='relative'>
        {icon && (
          <span
            aria-hidden='true'
            className='absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-500 pointer-events-none flex'
          >
            {icon}
          </span>
        )}
        <input
          id={id}
          aria-describedby={hint ? hintId : undefined}
          className={`${inputClass} ${icon ? 'pl-10' : 'pl-3.5'} ${trailing ? 'pr-10' : 'pr-3.5'} ${
            className ?? ''
          }`}
          {...inputProps}
        />
        {trailing && <span className='absolute right-3 top-1/2 -translate-y-1/2 flex'>{trailing}</span>}
      </div>
      {hint && (
        <p id={hintId} className='text-[11px] text-slate-400 dark:text-zinc-500'>
          {hint}
        </p>
      )}
    </div>
  )
}

export default Field
