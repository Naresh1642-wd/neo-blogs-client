import { useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { toast } from 'react-toastify'
import { FiKey, FiShield, FiSlash, FiTrash2, FiUnlock } from 'react-icons/fi'

import * as api from '../../api'
import AccessDialog from '../../components/admin/AccessDialog'
import ActionDialog from '../../components/admin/ActionDialog'
import { can } from '../../components/admin/AdminLayout'
import {
  Badge,
  Pager,
  SearchBox,
  StateRow,
  Toolbar,
  actionBtn,
  formatDate,
  tableClass,
  tableWrap,
  tdClass,
  thClass,
  useAdminQuery,
  useDebounced,
} from '../../components/admin/adminUi'
import Select from '../../components/ui/Select'
import UserAvatar from '../../components/UserAvatar'
import { ADMIN_PERMISSIONS, USER_ROLE, USER_STATUS } from '../../constants/domain'
import { useDocumentMeta } from '../../hooks/useDocumentMeta'
import type { AdminAccount, AdminMe } from '../../types'
import { getApiError } from '../../utils/apiError'

type Pending = { kind: 'suspend' | 'unsuspend' | 'reset' | 'delete'; user: AdminAccount } | null

const STATUS_OPTIONS = [
  { value: 'all' as const, label: 'All readers' },
  { value: USER_STATUS.ACTIVE, label: 'Active' },
  { value: USER_STATUS.SUSPENDED, label: 'Suspended' },
]

function AdminUsers() {
  const me = useOutletContext<AdminMe>()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<'all' | 'active' | 'suspended'>('all')
  const [page, setPage] = useState(1)
  const [pending, setPending] = useState<Pending>(null)
  const q = useDebounced(search.trim())
  const isSuper = me.role === USER_ROLE.SUPERADMIN
  const [accessFor, setAccessFor] = useState<AdminAccount | null>(null)
  const { data: rolesData } = useAdminQuery(
    () => (isSuper ? api.adminListRoles().then((r) => r.data) : Promise.resolve(null)),
    `roles-${isSuper}`
  )

  useDocumentMeta({ title: 'Users · Admin' })

  const { data, loading, error, reload } = useAdminQuery(
    () => api.adminListUsers({ q, status: status === 'all' ? '' : status, page }).then((r) => r.data),
    JSON.stringify([q, status, page])
  )

  const run = async (action: () => Promise<unknown>, success: string) => {
    try {
      await action()
      toast.success(success)
      setPending(null)
      reload()
    } catch (err) {
      toast.error(getApiError(err, 'That action failed'))
    }
  }

  const confirm = async (reason: string) => {
    if (!pending) return
    const { kind, user } = pending
    if (kind === 'suspend') return run(() => api.adminSetUserStatus(user._id, USER_STATUS.SUSPENDED, reason), `${user.name} was suspended`)
    if (kind === 'unsuspend') return run(() => api.adminSetUserStatus(user._id, USER_STATUS.ACTIVE), `${user.name} can sign in again`)
    if (kind === 'delete') return run(() => api.adminDeleteUser(user._id, reason), `${user.name} was deleted`)
    try {
      const { data: res } = await api.adminSendUserReset(user._id)
      res.emailSent ? toast.success(res.message) : toast.info(res.message)
      setPending(null)
    } catch (err) {
      toast.error(getApiError(err, 'Could not send the reset link'))
    }
  }

  const dialog = pending && {
    suspend: {
      title: `Suspend ${pending.user.name}?`,
      description: 'They are signed out everywhere and cannot sign in until unsuspended.',
      confirmLabel: 'Suspend',
      danger: true,
      reason: 'required' as const,
    },
    unsuspend: {
      title: `Unsuspend ${pending.user.name}?`,
      description: 'They will be able to sign in again.',
      confirmLabel: 'Unsuspend',
    },
    reset: {
      title: `Send a password reset to ${pending.user.name}?`,
      description: `A one-hour reset link is emailed to ${pending.user.email}. You never see their password. They are signed out everywhere.`,
      confirmLabel: 'Send reset link',
    },
    delete: {
      title: `Delete ${pending.user.name} permanently?`,
      description: `This removes the account, all ${pending.user.postsCount ?? 0} of their stories, and their comments and likes. This cannot be undone.`,
      confirmLabel: 'Delete account',
      danger: true,
      reason: 'required' as const,
    },
  }[pending.kind]

  return (
    <div className='space-y-4'>
      <Toolbar>
        <SearchBox value={search} onChange={(v) => { setSearch(v); setPage(1) }} placeholder='Search by name or email' />
        <Select label='Filter by status' value={status} options={STATUS_OPTIONS} onChange={(v) => { setStatus(v); setPage(1) }} className='w-44' />
        {data && <span className='text-sm text-slate-500 dark:text-zinc-400'>{data.total} readers</span>}
      </Toolbar>

      <div className={tableWrap}>
        <table className={tableClass}>
          <thead>
            <tr>
              <th className={thClass}>Reader</th>
              <th className={thClass}>Status</th>
              <th className={thClass}>Stories</th>
              <th className={thClass}>Joined</th>
              <th className={`${thClass} text-right`}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && !data ? (
              <StateRow colSpan={5}>Loading readers...</StateRow>
            ) : error ? (
              <StateRow colSpan={5}>Readers could not be loaded.</StateRow>
            ) : data && data.results.length === 0 ? (
              <StateRow colSpan={5}>No readers match.</StateRow>
            ) : (
              data?.results.map((user) => (
                <tr key={user._id} className='hover:bg-slate-50/70 dark:hover:bg-zinc-800/40'>
                  <td className={tdClass}>
                    <Link to={`/profile/${user._id}`} className='flex items-center gap-3 min-w-0 group'>
                      <UserAvatar name={user.name} src={user.avatar} className='w-8 h-8 text-xs' />
                      <span className='min-w-0'>
                        <span className='block font-semibold text-slate-900 dark:text-white truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400'>
                          {user.name}
                        </span>
                        <span className='block text-xs text-slate-500 dark:text-zinc-400 truncate'>{user.email}</span>
                      </span>
                    </Link>
                  </td>
                  <td className={tdClass}>
                    <div className='flex flex-wrap gap-1'>
                      {user.status === USER_STATUS.SUSPENDED ? <Badge tone='red'>Suspended</Badge> : <Badge tone='green'>Active</Badge>}
                      {!user.emailVerified && <Badge tone='amber'>Unverified</Badge>}
                    </div>
                  </td>
                  <td className={tdClass}>{user.postsCount ?? 0}</td>
                  <td className={`${tdClass} whitespace-nowrap text-slate-500 dark:text-zinc-400`}>{formatDate(user.joinedAt)}</td>
                  <td className={`${tdClass} text-right`}>
                    <div className='inline-flex flex-wrap justify-end gap-1.5'>
                      {can(me, ADMIN_PERMISSIONS.USERS_SUSPEND) &&
                        (user.status === USER_STATUS.SUSPENDED ? (
                          <button type='button' onClick={() => setPending({ kind: 'unsuspend', user })} className={`${actionBtn} text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/10 hover:bg-emerald-100`}>
                            <FiUnlock className='w-3.5 h-3.5' /> Unsuspend
                          </button>
                        ) : (
                          <button type='button' onClick={() => setPending({ kind: 'suspend', user })} className={`${actionBtn} text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/10 hover:bg-amber-100`}>
                            <FiSlash className='w-3.5 h-3.5' /> Suspend
                          </button>
                        ))}
                      {can(me, ADMIN_PERMISSIONS.USERS_RESET_PASSWORD) && (
                        <button type='button' onClick={() => setPending({ kind: 'reset', user })} className={`${actionBtn} text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-500/10 hover:bg-indigo-100`}>
                          <FiKey className='w-3.5 h-3.5' /> Reset password
                        </button>
                      )}
                      {isSuper && (
                        <button type='button' onClick={() => setAccessFor(user)} className={`${actionBtn} text-violet-700 dark:text-violet-300 bg-violet-50 dark:bg-violet-500/10 hover:bg-violet-100`}>
                          <FiShield className='w-3.5 h-3.5' /> Make staff
                        </button>
                      )}
                      {can(me, ADMIN_PERMISSIONS.USERS_DELETE) && (
                        <button type='button' onClick={() => setPending({ kind: 'delete', user })} className={`${actionBtn} text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-100`}>
                          <FiTrash2 className='w-3.5 h-3.5' /> Delete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {data && <Pager page={data.page} total={data.total} pageSize={data.pageSize} onChange={setPage} />}

      <AccessDialog
        account={accessFor}
        roles={rolesData?.results ?? []}
        onClose={() => setAccessFor(null)}
        onSaved={(updated) => {
          setAccessFor(null)
          if (updated.role !== USER_ROLE.USER) toast.info(`${updated.name} is now staff and is listed on the Admins page`)
          reload()
        }}
      />

      <ActionDialog
        open={Boolean(pending)}
        title={dialog?.title ?? ''}
        description={dialog?.description}
        confirmLabel={dialog?.confirmLabel ?? 'Confirm'}
        danger={dialog && 'danger' in dialog ? dialog.danger : false}
        reason={dialog && 'reason' in dialog ? dialog.reason : undefined}
        onConfirm={confirm}
        onClose={() => setPending(null)}
      />
    </div>
  )
}

export default AdminUsers
