import { PERMISSION_GROUPS } from './adminUi'

interface PermissionMatrixProps {
  value: string[]
  onChange: (next: string[]) => void
  /** Permissions already granted elsewhere (e.g. by the role); shown as locked. */
  inherited?: string[]
  inheritedLabel?: string
  compact?: boolean
}

/** Grouped checkboxes with a short explanation of what each permission allows. */
function PermissionMatrix({ value, onChange, inherited = [], inheritedLabel = 'From role', compact }: PermissionMatrixProps) {
  const toggle = (id: string) => onChange(value.includes(id) ? value.filter((p) => p !== id) : [...value, id])
  const setGroup = (ids: string[], on: boolean) =>
    onChange(on ? Array.from(new Set([...value, ...ids])) : value.filter((p) => !ids.includes(p)))

  return (
    <div className='space-y-3'>
      {PERMISSION_GROUPS.map((group) => {
        const ids = group.items.map((i) => i.id).filter((id) => !inherited.includes(id))
        const allOn = ids.length > 0 && ids.every((id) => value.includes(id))
        return (
          <fieldset key={group.area} className='rounded-2xl border border-slate-200/80 dark:border-zinc-800 p-3'>
            <div className='flex items-center justify-between mb-2'>
              <legend className='text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-300'>{group.area}</legend>
              {ids.length > 0 && (
                <button type='button' onClick={() => setGroup(ids, !allOn)} className='text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline'>
                  {allOn ? 'Clear' : 'Select all'}
                </button>
              )}
            </div>
            <div className={`grid gap-1.5 ${compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
              {group.items.map((item) => {
                const locked = inherited.includes(item.id)
                const checked = locked || value.includes(item.id)
                return (
                  <label
                    key={item.id}
                    className={`flex items-start gap-2.5 px-3 py-2 rounded-xl border text-sm transition-colors ${
                      locked
                        ? 'border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800/50 cursor-not-allowed'
                        : checked
                        ? 'border-indigo-400 bg-indigo-50/60 dark:bg-indigo-500/10 cursor-pointer'
                        : 'border-slate-200 dark:border-zinc-700 hover:border-indigo-300 cursor-pointer'
                    }`}
                  >
                    <input
                      type='checkbox'
                      checked={checked}
                      disabled={locked}
                      onChange={() => toggle(item.id)}
                      className='accent-indigo-600 w-4 h-4 mt-0.5 shrink-0'
                    />
                    <span className='min-w-0'>
                      <span className='flex items-center gap-1.5 font-semibold text-slate-800 dark:text-zinc-100'>
                        {item.label}
                        {locked && <span className='text-[10px] font-bold uppercase tracking-wide text-slate-400'>{inheritedLabel}</span>}
                      </span>
                      <span className='block text-xs text-slate-500 dark:text-zinc-400'>{item.help}</span>
                    </span>
                  </label>
                )
              })}
            </div>
          </fieldset>
        )
      })}
    </div>
  )
}

export default PermissionMatrix
