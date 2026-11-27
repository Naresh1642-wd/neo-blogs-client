import { Fragment, type ReactNode } from 'react'
import { Listbox, Transition } from '@headlessui/react'
import { FiCheck, FiChevronDown } from 'react-icons/fi'

export interface SelectOption<T extends string> {
  value: T
  label: string
  icon?: ReactNode
}

interface SelectProps<T extends string> {
  value: T
  onChange: (value: T) => void
  options: SelectOption<T>[]
  /** Accessible name; also shown as a small caption when `showLabel` is set. */
  label: string
  showLabel?: boolean
  /** Width of the closed button, e.g. 'w-44'. */
  className?: string
  /** Align the open menu to the right edge instead of the left. */
  alignRight?: boolean
}

/**
 * Styled dropdown built on Headless UI's Listbox (the Tailwind UI pattern):
 * full keyboard support (arrows, type-ahead, Esc), screen-reader roles, and a
 * rounded animated panel with a check on the selected option.
 */
function Select<T extends string>({
  value,
  onChange,
  options,
  label,
  showLabel,
  className = 'w-44',
  alignRight,
}: SelectProps<T>) {
  const selected = options.find((o) => o.value === value) ?? options[0]

  return (
    <Listbox value={value} onChange={onChange}>
      {({ open }) => (
        <div className={`relative ${className}`}>
          <Listbox.Label
            className={
              showLabel
                ? 'block mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400'
                : 'sr-only'
            }
          >
            {label}
          </Listbox.Label>

          <Listbox.Button
            className={`group relative w-full cursor-pointer rounded-xl border bg-white/80 dark:bg-zinc-900/70 py-2 pl-3 pr-9 text-left text-sm font-semibold text-slate-700 dark:text-zinc-200 shadow-sm transition-all duration-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/20 hover:border-indigo-300 dark:hover:border-indigo-500/40 ${
              open
                ? 'border-indigo-500 ring-4 ring-indigo-500/20'
                : 'border-slate-200 dark:border-zinc-700/80'
            }`}
          >
            <span className='flex items-center gap-2 truncate'>
              {selected.icon && (
                <span className='text-indigo-500 dark:text-indigo-400 shrink-0'>
                  {selected.icon}
                </span>
              )}
              <span className='truncate'>{selected.label}</span>
            </span>
            <span className='pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3'>
              <FiChevronDown
                aria-hidden='true'
                className={`h-4 w-4 text-slate-400 dark:text-zinc-500 transition-transform duration-200 ${
                  open ? 'rotate-180 text-indigo-500' : ''
                }`}
              />
            </span>
          </Listbox.Button>

          <Transition
            as={Fragment}
            enter='transition ease-out duration-150'
            enterFrom='opacity-0 -translate-y-1 scale-95'
            enterTo='opacity-100 translate-y-0 scale-100'
            leave='transition ease-in duration-100'
            leaveFrom='opacity-100 translate-y-0 scale-100'
            leaveTo='opacity-0 -translate-y-1 scale-95'
          >
            <Listbox.Options
              className={`absolute z-30 mt-2 max-h-72 min-w-full w-max overflow-auto rounded-2xl border border-slate-200/80 dark:border-zinc-700/70 bg-white dark:bg-zinc-900 p-1.5 text-sm shadow-card-hover ring-1 ring-black/5 focus:outline-none ${
                alignRight ? 'right-0 origin-top-right' : 'left-0 origin-top-left'
              }`}
            >
              {options.map((option) => (
                <Listbox.Option key={option.value} value={option.value} as={Fragment}>
                  {({ active, selected: isSelected }) => (
                    <li
                      className={`relative flex cursor-pointer select-none items-center gap-2.5 rounded-lg py-2 pl-3 pr-9 transition-colors ${
                        active
                          ? 'bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-200'
                          : 'text-slate-700 dark:text-zinc-200'
                      }`}
                    >
                      {option.icon && (
                        <span
                          className={`shrink-0 ${
                            active ? 'text-indigo-500' : 'text-slate-400 dark:text-zinc-500'
                          }`}
                        >
                          {option.icon}
                        </span>
                      )}
                      <span className={`truncate ${isSelected ? 'font-semibold' : 'font-medium'}`}>
                        {option.label}
                      </span>
                      {isSelected && (
                        <span className='absolute inset-y-0 right-0 flex items-center pr-3 text-indigo-600 dark:text-indigo-400'>
                          <FiCheck aria-hidden='true' className='h-4 w-4' />
                        </span>
                      )}
                    </li>
                  )}
                </Listbox.Option>
              ))}
            </Listbox.Options>
          </Transition>
        </div>
      )}
    </Listbox>
  )
}

export default Select
