import { Fragment, useEffect, useState, type ReactNode } from 'react'
import { Dialog, Transition } from '@headlessui/react'
import { FiAlertTriangle, FiLoader } from 'react-icons/fi'

import { inputClass } from '../Form/Field'

export interface ActionDialogProps {
  open: boolean
  title: string
  description?: ReactNode
  confirmLabel: string
  /** Red styling for destructive actions. */
  danger?: boolean
  /** Ask for a reason; `required` blocks confirming without one. */
  reason?: 'optional' | 'required'
  /** Extra fields (e.g. a new password) rendered above the reason box. */
  children?: ReactNode
  /** Disable confirm until the caller's own fields are valid. */
  canConfirm?: boolean
  /** lg = wider panel for forms such as the permission matrix. */
  size?: 'md' | 'lg'
  onConfirm: (reason: string) => Promise<void> | void
  onClose: () => void
}

/** Accessible confirmation modal (focus trap, Esc to close) built on Headless UI. */
function ActionDialog({
  open,
  title,
  description,
  confirmLabel,
  danger,
  reason,
  children,
  canConfirm = true,
  size = 'md',
  onConfirm,
  onClose,
}: ActionDialogProps) {
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (open) {
      setText('')
      setBusy(false)
    }
  }, [open])

  const blocked = !canConfirm || busy || (reason === 'required' && !text.trim())

  const handleConfirm = async () => {
    if (blocked) return
    setBusy(true)
    try {
      await onConfirm(text.trim())
    } finally {
      setBusy(false)
    }
  }

  return (
    <Transition appear show={open} as={Fragment}>
      <Dialog as='div' className='relative z-[70]' onClose={() => !busy && onClose()}>
        <Transition.Child
          as={Fragment}
          enter='ease-out duration-200'
          enterFrom='opacity-0'
          enterTo='opacity-100'
          leave='ease-in duration-150'
          leaveFrom='opacity-100'
          leaveTo='opacity-0'
        >
          <div className='fixed inset-0 bg-slate-900/50 backdrop-blur-sm' />
        </Transition.Child>

        <div className='fixed inset-0 overflow-y-auto'>
          <div className='flex min-h-full items-center justify-center p-4'>
            <Transition.Child
              as={Fragment}
              enter='ease-out duration-200'
              enterFrom='opacity-0 scale-95 translate-y-2'
              enterTo='opacity-100 scale-100 translate-y-0'
              leave='ease-in duration-150'
              leaveFrom='opacity-100 scale-100'
              leaveTo='opacity-0 scale-95'
            >
              <Dialog.Panel className={`w-full ${size === 'lg' ? 'max-w-2xl' : 'max-w-md'} rounded-3xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-700/70 p-6 shadow-card-hover space-y-4`}>
                <div className='flex items-start gap-3'>
                  {danger && (
                    <div className='w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0'>
                      <FiAlertTriangle className='w-5 h-5' />
                    </div>
                  )}
                  <div className='space-y-1.5'>
                    <Dialog.Title className='text-lg font-bold text-slate-900 dark:text-white'>
                      {title}
                    </Dialog.Title>
                    {description && (
                      <Dialog.Description as='div' className='text-sm text-slate-500 dark:text-zinc-400'>
                        {description}
                      </Dialog.Description>
                    )}
                  </div>
                </div>

                {children}

                {reason && (
                  <div className='space-y-1.5'>
                    <label htmlFor='action-reason' className='block text-xs font-semibold text-slate-600 dark:text-zinc-300'>
                      Reason {reason === 'required' ? '' : '(optional)'}
                    </label>
                    <textarea
                      id='action-reason'
                      rows={3}
                      maxLength={300}
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      placeholder='Recorded in the audit log and shared with the author where relevant'
                      className={`${inputClass} px-3.5 resize-y`}
                    />
                  </div>
                )}

                <div className='flex justify-end gap-2 pt-1'>
                  <button
                    type='button'
                    onClick={onClose}
                    disabled={busy}
                    className='px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 dark:text-zinc-300 bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 transition-colors disabled:opacity-60'
                  >
                    Cancel
                  </button>
                  <button
                    type='button'
                    onClick={handleConfirm}
                    disabled={blocked}
                    className={`btn-anim inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white disabled:opacity-50 disabled:cursor-not-allowed ${
                      danger
                        ? 'bg-rose-600 hover:bg-rose-500'
                        : 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500'
                    }`}
                  >
                    {busy && <FiLoader className='w-4 h-4 animate-spin' />}
                    <span>{confirmLabel}</span>
                  </button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  )
}

export default ActionDialog
