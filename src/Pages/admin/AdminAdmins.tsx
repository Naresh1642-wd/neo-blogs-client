import { useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { toast } from 'react-toastify'
import { FiKey, FiLock, FiPlus, FiSlash, FiTrash2, FiUnlock, FiUser } from 'react-icons/fi'

import * as api from '../../api'
import AccessDialog from '../../components/admin/AccessDialog'
import ActionDialog from '../../components/admin/ActionDialog'
import PermissionMatrix from '../../components/admin/PermissionMatrix'
import {
  Badge,
  CustomRoleBadge,
  RoleBadge,
  StateRow,
  actionBtn,
  formatDate,
  tableClass,
  tableWrap,
  tdClass,
  thClass,
  useAdminQuery,
} from '../../components/admin/adminUi'
import Field from '../../components/Form/Field'
import Select from '../../components/ui/Select'
import UserAvatar from '../../components/UserAvatar'
import { NO_ROLE_SENTINEL, USER_ROLE, USER_STATUS } from '../../constants/domain'
import { MAX_NAME_LENGTH, MIN_ADMIN_PASSWORD_LENGTH } from '../../constants/limits'
import { ROUTES } from '../../constants/routes'
import { useDocumentMeta } from '../../hooks/useDocumentMeta'
import type { AdminAccount, AdminMe } from '../../types'
import { getApiError } from '../../utils/apiError'

type Kind = 'create' | 'suspend' | 'unsuspend' | 'password' | 'delete'
type Pending = { kind: Kind; admin?: AdminAccount } | null

const USERNAME_PATTERN = /^\S{3,120}$/

const TIER_OPTIONS = [
  { value: USER_ROLE.ADMIN, label: 'Admin (role-based)' },
  { value: USER_ROLE.SUPERADMIN, label: 'Super admin (full control)' },
]

function AdminAdmins() {
  const me = useOutletContext<AdminMe>()
  const [pending, setPending] = useState<Pending>(null)
  const [accessFor, setAccessFor] = useState<AdminAccount | null>(null)
  const [username, setUsername] = useState('')
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [tier, setTier] = useState<'admin' | 'superadmin'>(USER_ROLE.ADMIN)
  const [roleId, setRoleId] = useState(NO_ROLE_SENTINEL)
  const [extras, setExtras] = useState<string[]>([])

  useDocumentMeta({ title: 'Admins · Super admin' })

  const { data, loading, error, reload } = useAdminQuery(() => api.adminListAdmins().then((r) => r.data), 'admins')
  const { data: rolesData } = useAdminQuery(() => api.adminListRoles().then((r) => r.data), 'roles')
  const roles = rolesData?.results ?? []
  const selectedRole = roles.find((r) => r._id === roleId)

  const open = (kind: Kind, admin?: AdminAccount) => {
    setUsername('')
    setName('')
    setPassword('')
    setTier(USER_ROLE.ADMIN)
    setRoleId(roles[0]?._id ?? NO_ROLE_SENTINEL)
    setExtras([])
    setPending({ kind, admin })
  }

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
    const a = pending.admin
    switch (pending.kind) {
      case 'create':
        return run(
          () =>
            api.adminCreateAdmin({
              username: username.trim(),
              name: name.trim(),
              password,
              role: tier,
              roleId: tier === USER_ROLE.ADMIN && roleId !== NO_ROLE_SENTINEL ? roleId : null,
              permissions: tier === USER_ROLE.ADMIN ? extras : [],
            }),
          `${name.trim()} can now sign in with the Admin Login button`
        )
      case 'suspend':
        return run(() => api.adminSetAdminStatus(a!._id, USER_STATUS.SUSPENDED, reason), `${a!.name} was suspended`)
      case 'unsuspend':
        return run(() => api.adminSetAdminStatus(a!._id, USER_STATUS.ACTIVE), `${a!.name} can sign in again`)
      case 'password':
        return run(() => api.adminSetPassword(a!._id, password), `Password updated for ${a!.name}`)
      case 'delete':
        return run(() => api.adminDeleteAdmin(a!._id), `${a!.name} was deleted`)
    }
  }

  const kind = pending?.kind
  const target = pending?.admin
  const createValid =
    USERNAME_PATTERN.test(username.trim()) &&
    name.trim().length > 0 &&
    password.length >= MIN_ADMIN_PASSWORD_LENGTH

  const dialogProps = (() => {
    switch (kind) {
      case 'create':
        return { title: 'New staff account', confirmLabel: 'Create account', canConfirm: createValid, size: 'lg' as const }
      case 'suspend':
        return { title: `Suspend ${target?.name}?`, description: 'They are signed out everywhere and cannot sign in.', confirmLabel: 'Suspend', danger: true, reason: 'optional' as const }
      case 'unsuspend':
        return { title: `Unsuspend ${target?.name}?`, confirmLabel: 'Unsuspend' }
      case 'password':
        return { title: `Set a new password for ${target?.name}`, description: 'Share it with them privately. They are signed out everywhere and can change it in Settings.', confirmLabel: 'Set password', canConfirm: password.length >= MIN_ADMIN_PASSWORD_LENGTH }
      case 'delete':
        return { title: `Delete ${target?.name}'s staff account?`, description: 'The account and anything it wrote are removed. This cannot be undone.', confirmLabel: 'Delete account', danger: true }
      default:
        return { title: '', confirmLabel: 'Confirm' }
    }
  })()

  return (
    <div className='space-y-4'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <p className='text-sm text-slate-500 dark:text-zinc-400'>
          Staff sign in with the <strong>Admin Login</strong> button. Define what roles can do on the{' '}
          <Link to={ROUTES.ADMIN_ROLES} className='font-semibold text-indigo-600 dark:text-indigo-400 hover:underline'>Roles</Link> page.
        </p>
        <button
          type='button'
          onClick={() => open('create')}
          className='btn-anim btn-sheen inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 shadow-md shadow-indigo-500/25'
        >
          <FiPlus className='w-4 h-4' />
          <span>New admin</span>
        </button>
      </div>

      <div className={tableWrap}>
        <table className={tableClass}>
          <thead>
            <tr>
              <th className={thClass}>Account</th>
              <th className={thClass}>Access</th>
              <th className={thClass}>Can do</th>
              <th className={thClass}>Since</th>
              <th className={`${thClass} text-right`}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && !data ? (
              <StateRow colSpan={5}>Loading staff...</StateRow>
            ) : error ? (
              <StateRow colSpan={5}>Staff accounts could not be loaded.</StateRow>
            ) : (
              data?.results.map((a) => {
                const self = a._id === me.id
                const extraCount = a.extraPermissions?.length ?? 0
                return (
                  <tr key={a._id} className='hover:bg-slate-50/70 dark:hover:bg-zinc-800/40'>
                    <td className={tdClass}>
                      <div className='flex items-center gap-3'>
                        <UserAvatar name={a.name} src={a.avatar} className='w-8 h-8 text-xs' />
                        <div className='min-w-0'>
                          <p className='font-semibold text-slate-900 dark:text-white truncate'>
                            {a.name} {self && <span className='text-xs font-medium text-slate-400'>(you)</span>}
                          </p>
                          <p className='text-xs text-slate-500 dark:text-zinc-400 truncate'>{a.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className={tdClass}>
                      <div className='flex flex-wrap gap-1'>
                        <RoleBadge role={a.role} />
                        {a.roleName && <CustomRoleBadge name={a.roleName} color={a.roleColor} />}
                        {a.role === USER_ROLE.ADMIN && !a.roleName && <Badge tone='amber'>No role</Badge>}
                        {a.status === USER_STATUS.SUSPENDED && <Badge tone='red'>Suspended</Badge>}
                      </div>
                    </td>
                    <td className={`${tdClass} text-xs text-slate-500 dark:text-zinc-400 whitespace-nowrap`}>
                      {a.role === USER_ROLE.SUPERADMIN
                        ? 'Everything'
                        : `${a.permissions.length} permission${a.permissions.length === 1 ? '' : 's'}${extraCount ? ` (+${extraCount} extra)` : ''}`}
                    </td>
                    <td className={`${tdClass} whitespace-nowrap text-slate-500 dark:text-zinc-400`}>{formatDate(a.joinedAt)}</td>
                    <td className={`${tdClass} text-right`}>
                      {self ? (
                        <span className='text-xs text-slate-400'>Change your own details in Settings</span>
                      ) : (
                        <div className='inline-flex flex-wrap justify-end gap-1.5'>
                          <button type='button' onClick={() => setAccessFor(a)} className={`${actionBtn} text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-500/10 hover:bg-indigo-100`}>
                            <FiKey className='w-3.5 h-3.5' /> Access
                          </button>
                          <button type='button' onClick={() => open('password', a)} className={`${actionBtn} text-slate-700 dark:text-zinc-200 bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200`}>
                            <FiLock className='w-3.5 h-3.5' /> Password
                          </button>
                          {a.status === USER_STATUS.SUSPENDED ? (
                            <button type='button' onClick={() => open('unsuspend', a)} className={`${actionBtn} text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/10 hover:bg-emerald-100`}>
                              <FiUnlock className='w-3.5 h-3.5' /> Unsuspend
                            </button>
                          ) : (
                            <button type='button' onClick={() => open('suspend', a)} className={`${actionBtn} text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/10 hover:bg-amber-100`}>
                              <FiSlash className='w-3.5 h-3.5' /> Suspend
                            </button>
                          )}
                          <button type='button' onClick={() => open('delete', a)} className={`${actionBtn} text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-100`}>
                            <FiTrash2 className='w-3.5 h-3.5' /> Delete
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      <ActionDialog
        open={Boolean(pending)}
        title={dialogProps.title}
        description={'description' in dialogProps ? dialogProps.description : undefined}
        confirmLabel={dialogProps.confirmLabel}
        canConfirm={'canConfirm' in dialogProps ? dialogProps.canConfirm : true}
        danger={'danger' in dialogProps ? dialogProps.danger : false}
        reason={'reason' in dialogProps ? dialogProps.reason : undefined}
        size={'size' in dialogProps ? dialogProps.size : 'md'}
        onConfirm={confirm}
        onClose={() => setPending(null)}
      >
        {kind === 'create' && (
          <div className='space-y-3'>
            <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
              <Field label='Username (used to sign in)' value={username} onChange={(e) => setUsername(e.target.value)} autoCapitalize='none' spellCheck={false} placeholder='e.g. editor@neo' icon={<FiUser className='w-4 h-4' />} hint='3 or more characters, no spaces.' />
              <Field label='Display name' value={name} onChange={(e) => setName(e.target.value)} maxLength={MAX_NAME_LENGTH} placeholder='e.g. Priya (Moderator)' />
            </div>
            <Field label='Password' type='password' value={password} onChange={(e) => setPassword(e.target.value)} autoComplete='new-password' icon={<FiLock className='w-4 h-4' />} hint={`At least ${MIN_ADMIN_PASSWORD_LENGTH} characters. Share it privately.`} />
            <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
              <Select label='Access level' showLabel value={tier} options={TIER_OPTIONS} onChange={setTier} className='w-full' />
              {tier === USER_ROLE.ADMIN && (
                <Select
                  label='Role'
                  showLabel
                  value={roleId}
                  options={[{ value: NO_ROLE_SENTINEL, label: 'No role' }, ...roles.map((r) => ({ value: r._id, label: r.name }))]}
                  onChange={setRoleId}
                  className='w-full'
                />
              )}
            </div>
            {tier === USER_ROLE.ADMIN && (
              <details className='group'>
                <summary className='cursor-pointer text-sm font-semibold text-indigo-600 dark:text-indigo-400'>
                  Extra permissions beyond the role{extras.length ? ` (${extras.length})` : ''}
                </summary>
                <div className='mt-3'>
                  <PermissionMatrix value={extras} onChange={setExtras} inherited={selectedRole?.permissions ?? []} inheritedLabel={selectedRole ? `From ${selectedRole.name}` : 'From role'} />
                </div>
              </details>
            )}
          </div>
        )}
        {kind === 'password' && (
          <Field label='New password' type='password' value={password} onChange={(e) => setPassword(e.target.value)} autoComplete='new-password' icon={<FiLock className='w-4 h-4' />} hint={`At least ${MIN_ADMIN_PASSWORD_LENGTH} characters.`} />
        )}
      </ActionDialog>

      <AccessDialog
        account={accessFor}
        roles={roles}
        onClose={() => setAccessFor(null)}
        onSaved={() => {
          setAccessFor(null)
          reload()
        }}
      />
    </div>
  )
}

export default AdminAdmins
