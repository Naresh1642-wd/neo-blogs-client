import { useEffect, useMemo, useState } from 'react'
import { toast } from 'react-toastify'

import * as api from '../../api'
import { NO_ROLE_SENTINEL, USER_ROLE } from '../../constants/domain'
import type { AdminAccount, RoleDef, UserRole } from '../../types'
import { getApiError } from '../../utils/apiError'
import Select from '../ui/Select'
import ActionDialog from './ActionDialog'
import PermissionMatrix from './PermissionMatrix'
import { PERMISSION_LABELS } from './adminUi'

interface AccessDialogProps {
  account: AdminAccount | null
  roles: RoleDef[]
  presetRoleId?: string
  onClose: () => void
  onSaved: (updated: AdminAccount) => void
}

const TIERS: { value: UserRole; label: string }[] = [
  { value: USER_ROLE.USER, label: 'Reader (no staff access)' },
  { value: USER_ROLE.ADMIN, label: 'Admin (role-based)' },
  { value: USER_ROLE.SUPERADMIN, label: 'Super admin (full control)' },
]

function AccessDialog({ account, roles, presetRoleId, onClose, onSaved }: AccessDialogProps) {
  const [tier, setTier] = useState<UserRole>(USER_ROLE.USER)
  const [roleId, setRoleId] = useState<string>(NO_ROLE_SENTINEL)
  const [extras, setExtras] = useState<string[]>([])
  const [showExtras, setShowExtras] = useState(false)

  useEffect(() => {
    if (!account) return
    const nextTier: UserRole = presetRoleId ? USER_ROLE.ADMIN : account.role
    setTier(nextTier)
    setRoleId(presetRoleId ?? account.roleId ?? NO_ROLE_SENTINEL)
    setExtras(account.extraPermissions ?? [])
    setShowExtras((account.extraPermissions ?? []).length > 0)
  }, [account, presetRoleId])

  const role = roles.find((r) => r._id === roleId)
  const rolePerms = useMemo(() => role?.permissions ?? [], [role])
  const effective = useMemo(() => {
    if (tier === USER_ROLE.SUPERADMIN) return ['Everything, including admins, roles and the audit log']
    if (tier === USER_ROLE.USER) return []
    return Array.from(new Set([...rolePerms, ...extras])).map((p) => PERMISSION_LABELS[p] ?? p)
  }, [tier, rolePerms, extras])

  const roleOptions = [
    { value: NO_ROLE_SENTINEL, label: 'No role (extra permissions only)' },
    ...roles.map((r) => ({
      value: r._id,
      label: `${r.name} · ${r.permissions.length} permission${r.permissions.length === 1 ? '' : 's'}`,
    })),
  ]

  const unchanged =
    account !== null &&
    tier === account.role &&
    (tier !== USER_ROLE.ADMIN ||
      ((account.roleId ?? NO_ROLE_SENTINEL) === roleId &&
        JSON.stringify([...(account.extraPermissions ?? [])].sort()) === JSON.stringify([...extras].sort())))

  const save = async () => {
    if (!account) return
    try {
      const { data } = await api.adminSetAccess(account._id, {
        role: tier,
        roleId: tier === USER_ROLE.ADMIN && roleId !== NO_ROLE_SENTINEL ? roleId : null,
        permissions: tier === USER_ROLE.ADMIN ? extras.filter((p) => !rolePerms.includes(p)) : [],
      })
      toast.success(`Access updated for ${account.name}`)
      onSaved(data)
    } catch (err) {
      toast.error(getApiError(err, 'Could not update access'))
    }
  }

  const losingAccess = account && account.role !== USER_ROLE.USER && tier === USER_ROLE.USER

  return (
    <ActionDialog
      open={Boolean(account)}
      size='lg'
      title={account ? `Access for ${account.name}` : ''}
      description={account ? `${account.email} · Changes apply on their next action.` : undefined}
      confirmLabel={losingAccess ? 'Remove staff access' : 'Save access'}
      danger={Boolean(losingAccess)}
      canConfirm={!unchanged}
      onConfirm={save}
      onClose={onClose}
    >
      <div className='space-y-4'>
        <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
          <Select label='Access level' showLabel value={tier} options={TIERS} onChange={setTier} className='w-full' />
          {tier === USER_ROLE.ADMIN && (
            <Select label='Role' showLabel value={roleId} options={roleOptions} onChange={setRoleId} className='w-full' />
          )}
        </div>

        {tier === USER_ROLE.ADMIN && roles.length === 0 && (
          <p className='text-xs text-amber-700 dark:text-amber-300'>
            No roles exist yet. Create one on the Roles page, or grant extra permissions below.
          </p>
        )}

        {tier === USER_ROLE.ADMIN && (
          <div>
            <button
              type='button'
              onClick={() => setShowExtras((v) => !v)}
              aria-expanded={showExtras}
              className='text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline'
            >
              {showExtras ? 'Hide extra permissions' : `Extra permissions beyond the role${extras.length ? ` (${extras.length})` : ''}`}
            </button>
            {showExtras && (
              <div className='mt-3'>
                <PermissionMatrix value={extras} onChange={setExtras} inherited={rolePerms} inheritedLabel={role ? `From ${role.name}` : 'From role'} />
              </div>
            )}
          </div>
        )}

        <div className='rounded-2xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-200/80 dark:border-zinc-700/70 p-3'>
          <p className='text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mb-2'>
            They will be able to
          </p>
          {effective.length === 0 ? (
            <p className='text-sm text-slate-500 dark:text-zinc-400'>
              {tier === USER_ROLE.USER ? 'Use the site as a normal reader. No admin console.' : 'Sign in to the console, but do nothing yet.'}
            </p>
          ) : (
            <ul className='flex flex-wrap gap-1.5'>
              {effective.map((label) => (
                <li key={label} className='px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 border border-slate-200 dark:border-zinc-700'>
                  {label}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </ActionDialog>
  )
}

export default AccessDialog
