import { useState } from 'react'
import { toast } from 'react-toastify'
import { FiDownload, FiLoader } from 'react-icons/fi'

import * as api from '../../api'
import {
  Badge,
  Pager,
  SearchBox,
  StateRow,
  Toolbar,
  formatDate,
  tableClass,
  tableWrap,
  tdClass,
  thClass,
  useAdminQuery,
  useDebounced,
} from '../../components/admin/adminUi'
import { inputClass } from '../../components/Form/Field'
import Select from '../../components/ui/Select'
import { useDocumentMeta } from '../../hooks/useDocumentMeta'
import type { AuditEntry } from '../../types'
import { getApiError } from '../../utils/apiError'

function toneFor(action: string): 'red' | 'amber' | 'green' | 'sky' | 'slate' | 'violet' {
  if (/failed|denied|suspended$/.test(action)) return 'red'
  if (/delete|suspend|unpublish/.test(action)) return 'amber'
  if (/restore|unsuspend|create/.test(action)) return 'green'
  if (action.startsWith('admin.login')) return 'sky'
  if (/role|permissions|password/.test(action)) return 'violet'
  return 'slate'
}

/** One readable line from the stored details. */
function describe(entry: AuditEntry): string {
  const m = (entry.meta ?? {}) as Record<string, unknown>
  const bits: string[] = []
  const subject = m.title ?? m.name ?? m.username ?? m.email
  if (subject) bits.push(String(subject))
  if (m.before !== undefined && m.after !== undefined) {
    const fmt = (v: unknown) => (Array.isArray(v) ? (v.length ? v.join(', ') : 'none') : String(v ?? 'none'))
    bits.push(`${fmt(m.before)} → ${fmt(m.after)}`)
  }
  if (m.reason) bits.push(`Reason: ${String(m.reason)}`)
  if (m.excerpt) bits.push(`“${String(m.excerpt)}”`)
  if (typeof m.rows === 'number') bits.push(`${m.rows} rows`)
  return bits.join(' · ')
}

function AdminAudit() {
  const [search, setSearch] = useState('')
  const [action, setAction] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [page, setPage] = useState(1)
  const [exporting, setExporting] = useState(false)
  const q = useDebounced(search.trim())

  useDocumentMeta({ title: 'Audit log · Super admin' })

  // Dates are local calendar days; the end date includes the whole day.
  const query = {
    q,
    action,
    from: from ? new Date(`${from}T00:00:00`).toISOString() : '',
    to: to ? new Date(`${to}T23:59:59.999`).toISOString() : '',
  }

  const { data, loading, error } = useAdminQuery(
    () => api.adminListAudit({ ...query, page }).then((r) => r.data),
    JSON.stringify([query, page])
  )

  const actionOptions = [{ value: '', label: 'All actions' }, ...(data?.actions ?? []).map((a) => ({ value: a, label: a }))]

  const handleExport = async () => {
    setExporting(true)
    try {
      const { data: blob } = await api.adminExportAudit(query)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `neo-blogs-audit-${new Date().toISOString().slice(0, 10)}.csv`
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
    } catch (err) {
      toast.error(getApiError(err, 'Export failed'))
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className='space-y-4'>
      <Toolbar>
        <SearchBox value={search} onChange={(v) => { setSearch(v); setPage(1) }} placeholder='Search actor, user or story' />
        <Select label='Filter by action' value={action} options={actionOptions} onChange={(v) => { setAction(v); setPage(1) }} className='w-52' />
        <label className='sr-only' htmlFor='audit-from'>From date</label>
        <input id='audit-from' type='date' value={from} onChange={(e) => { setFrom(e.target.value); setPage(1) }} className={`${inputClass} px-3 w-40`} />
        <label className='sr-only' htmlFor='audit-to'>To date</label>
        <input id='audit-to' type='date' value={to} onChange={(e) => { setTo(e.target.value); setPage(1) }} className={`${inputClass} px-3 w-40`} />
        <button
          type='button'
          onClick={handleExport}
          disabled={exporting}
          className='btn-anim ml-auto inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 dark:text-zinc-200 bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 disabled:opacity-60'
        >
          {exporting ? <FiLoader className='w-4 h-4 animate-spin' /> : <FiDownload className='w-4 h-4' />}
          <span>Export CSV</span>
        </button>
      </Toolbar>

      <div className={tableWrap}>
        <table className={tableClass}>
          <thead>
            <tr>
              <th className={thClass}>When</th>
              <th className={thClass}>Action</th>
              <th className={thClass}>Who</th>
              <th className={thClass}>Details</th>
              <th className={thClass}>IP</th>
            </tr>
          </thead>
          <tbody>
            {loading && !data ? (
              <StateRow colSpan={5}>Loading the audit log...</StateRow>
            ) : error ? (
              <StateRow colSpan={5}>The audit log could not be loaded.</StateRow>
            ) : data && data.results.length === 0 ? (
              <StateRow colSpan={5}>No entries match.</StateRow>
            ) : (
              data?.results.map((entry) => (
                <tr key={entry._id} className='hover:bg-slate-50/70 dark:hover:bg-zinc-800/40'>
                  <td className={`${tdClass} whitespace-nowrap text-slate-500 dark:text-zinc-400`}>{formatDate(entry.createdAt)}</td>
                  <td className={tdClass}>
                    <Badge tone={toneFor(entry.action)}>{entry.action}</Badge>
                  </td>
                  <td className={`${tdClass} whitespace-nowrap`}>
                    {entry.actorName ? (
                      <>
                        <span className='font-semibold text-slate-900 dark:text-white'>{entry.actorName}</span>
                        {entry.actorRole && <span className='block text-xs text-slate-400'>{entry.actorRole}</span>}
                      </>
                    ) : (
                      <span className='text-slate-400'>Unknown</span>
                    )}
                  </td>
                  <td className={`${tdClass} text-sm text-slate-600 dark:text-zinc-300 max-w-md break-words`}>{describe(entry) || '—'}</td>
                  <td className={`${tdClass} whitespace-nowrap font-mono text-xs text-slate-400`}>{entry.ip ?? ''}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {data && <Pager page={data.page} total={data.total} pageSize={data.pageSize} onChange={setPage} />}
    </div>
  )
}

export default AdminAudit
