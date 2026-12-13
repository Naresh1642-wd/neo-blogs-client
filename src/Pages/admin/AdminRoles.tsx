import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { FiCheck, FiEdit3, FiGrid, FiList, FiMinus, FiPlus, FiSearch, FiTrash2, FiUsers } from 'react-icons/fi'

import * as api from '../../api'
import AccessDialog from '../../components/admin/AccessDialog'
import ActionDialog from '../../components/admin/ActionDialog'
import PermissionMatrix from '../../components/admin/PermissionMatrix'
import {
  CustomRoleBadge,
  PERMISSION_GROUPS,
  ROLE_COLOR_CLASSES,
  ROLE_TEMPLATES,
  RoleBadge,
  tableClass,
  tableWrap,
  tdClass,
  thClass,
  useAdminQuery,
  useDebounced,
} from '../../components/admin/adminUi'
import Field, { inputClass } from '../../components/Form/Field'
import Select from '../../components/ui/Select'
import UserAvatar from '../../components/UserAvatar'
import { DEFAULT_ROLE_COLOR, LEGACY_EMPTY_QUERY, USER_ROLE } from '../../constants/domain'
import {
  ACCOUNT_SEARCH_MIN_LENGTH,
  MAX_ROLE_DESCRIPTION_LENGTH,
  MAX_ROLE_NAME_LENGTH,
  MIN_ROLE_NAME_LENGTH,
} from '../../constants/limits'
import { useDocumentMeta } from '../../hooks/useDocumentMeta'
import type { AdminAccount, RoleDef } from '../../types'
import { getApiError } from '../../utils/apiError'

type View = 'cards' | 'matrix'
type Draft = { name: string; description: string; color: string; permissions: string[] }
const EMPTY_DRAFT: Draft = { name: '', description: '', color: DEFAULT_ROLE_COLOR, permissions: [] }

function AdminRoles() {
  useDocumentMeta({ title: 'Roles · Super admin' })
  const { data, loading, error, reload } = useAdminQuery(() => api.adminListRoles().then((r) => r.data), 'roles')
  const roles = data?.results ?? []

  const [view, setView] = useState<View>('cards')
  const [editing, setEditing] = useState<RoleDef | 'new' | null>(null)
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT)
  const [membersOf, setMembersOf] = useState<RoleDef | null>(null)
  const [members, setMembers] = useState<AdminAccount[] | null>(null)
  const [search, setSearch] = useState('')
  const [found, setFound] = useState<AdminAccount[]>([])
  const q = useDebounced(search.trim())
  const [accessFor, setAccessFor] = useState<{ account: AdminAccount; presetRoleId?: string } | null>(null)
  const [deleting, setDeleting] = useState<RoleDef | null>(null)
  const [reassignTo, setReassignTo] = useState('')

  const openEditor = (role: RoleDef | 'new') => {
    setDraft(role === 'new' ? EMPTY_DRAFT : { name: role.name, description: role.description, color: role.color, permissions: role.permissions })
    setEditing(role)
  }

  const saveRole = async () => {
    try {
      if (editing === 'new') await api.adminCreateRole(draft)
      else if (editing) await api.adminUpdateRole(editing._id, draft)
      toast.success(editing === 'new' ? `Created the ${draft.name} role` : `Saved ${draft.name}. Members got the change immediately.`)
      setEditing(null)
      reload()
    } catch (err) {
      toast.error(getApiError(err, 'Could not save the role'))
    }
  }

  const loadMembers = (role: RoleDef) => {
    setMembers(null)
    api
      .adminRoleMembers(role._id)
      .then(({ data: res }) => setMembers(res.results))
      .catch(() => setMembers([]))
  }

  useEffect(() => {
    if (!membersOf || q.length < ACCOUNT_SEARCH_MIN_LENGTH) {
      setFound([])
      return
    }
    let active = true
    api
      .adminSearchAccounts(q)
      .then(({ data: res }) => active && setFound(res.results))
      .catch(() => active && setFound([]))
    return () => {
      active = false
    }
  }, [q, membersOf])

  const openMembers = (role: RoleDef) => {
    setSearch('')
    setMembersOf(role)
    loadMembers(role)
  }

  const removeFromRole = async (account: AdminAccount) => {
    try {
      await api.adminSetAccess(account._id, { role: USER_ROLE.ADMIN, roleId: null, permissions: account.extraPermissions ?? [] })
      toast.success(`${account.name} was removed from ${membersOf?.name}`)
      if (membersOf) loadMembers(membersOf)
      reload()
    } catch (err) {
      toast.error(getApiError(err, 'Could not remove them from the role'))
    }
  }

  const confirmDelete = async () => {
    if (!deleting) return
    try {
      await api.adminDeleteRole(deleting._id, deleting.memberCount > 0 ? reassignTo : undefined)
      toast.success(`Deleted the ${deleting.name} role`)
      setDeleting(null)
      reload()
    } catch (err) {
      toast.error(getApiError(err, 'Could not delete the role'))
    }
  }

  const reassignOptions = [
    { value: '', label: 'Choose where members go…' },
    { value: LEGACY_EMPTY_QUERY, label: 'No role (keep only extra permissions)' },
    ...roles.filter((r) => r._id !== deleting?._id).map((r) => ({ value: r._id, label: r.name })),
  ]

  return (
    <div className='space-y-5'>
      <div className='flex flex-wrap items-center gap-3'>
        <div className='flex flex-wrap gap-2 text-sm text-slate-600 dark:text-zinc-300'>
          <span className='px-3 py-1 rounded-full neo-surface'>{roles.length} role{roles.length === 1 ? '' : 's'}</span>
          {data && <span className='px-3 py-1 rounded-full neo-surface'>{data.superAdmins} super admin{data.superAdmins === 1 ? '' : 's'}</span>}
          {data && data.unassignedAdmins > 0 && (
            <span className='px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30'>
              {data.unassignedAdmins} admin{data.unassignedAdmins === 1 ? '' : 's'} without a role
            </span>
          )}
        </div>
        <div className='ml-auto flex items-center gap-2'>
          <div role='group' aria-label='View' className='inline-flex p-1 rounded-xl bg-slate-100 dark:bg-zinc-900 border border-slate-200/70 dark:border-zinc-800'>
            {([['cards', 'Cards', FiGrid], ['matrix', 'Matrix', FiList]] as const).map(([v, label, Icon]) => (
              <button
                key={v}
                type='button'
                aria-pressed={view === v}
                onClick={() => setView(v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                  view === v ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-zinc-400'
                }`}
              >
                <Icon className='w-3.5 h-3.5' />
                {label}
              </button>
            ))}
          </div>
          <button
            type='button'
            onClick={() => openEditor('new')}
            className='btn-anim btn-sheen inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 shadow-md shadow-indigo-500/25'
          >
            <FiPlus className='w-4 h-4' />
            New role
          </button>
        </div>
      </div>

      {loading && !data ? (
        <p className='neo-surface rounded-2xl p-8 text-center text-sm text-slate-500'>Loading roles...</p>
      ) : error ? (
        <p className='neo-surface rounded-2xl p-8 text-center text-sm text-slate-500'>Roles could not be loaded.</p>
      ) : roles.length === 0 ? (
        <div className='neo-surface rounded-3xl p-10 text-center shadow-card space-y-3'>
          <p className='text-lg font-bold text-slate-900 dark:text-white'>No roles yet</p>
          <p className='text-sm text-slate-500 dark:text-zinc-400'>
            Roles bundle permissions so you assign a job ("Moderator") instead of ticking boxes per person.
          </p>
          <button type='button' onClick={() => openEditor('new')} className='btn-anim inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-indigo-600'>
            <FiPlus className='w-4 h-4' /> Create your first role
          </button>
        </div>
      ) : view === 'cards' ? (
        <div className='stagger grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4'>
          {roles.map((role, i) => {
            const c = ROLE_COLOR_CLASSES[role.color] ?? ROLE_COLOR_CLASSES[DEFAULT_ROLE_COLOR]
            return (
              <article key={role._id} style={{ ['--i' as string]: i }} className='neo-surface rounded-2xl p-5 shadow-card flex flex-col gap-3'>
                <div className='flex items-start gap-3'>
                  <span className={`w-3 h-3 rounded-full mt-1.5 shrink-0 ${c.dot}`} />
                  <div className='min-w-0 flex-1'>
                    <h3 className='font-bold text-slate-900 dark:text-white truncate'>{role.name}</h3>
                    <p className='text-sm text-slate-500 dark:text-zinc-400 line-clamp-2'>{role.description || 'No description'}</p>
                  </div>
                </div>
                <div className='flex gap-4 text-xs font-semibold text-slate-500 dark:text-zinc-400'>
                  <span>{role.permissions.length} permission{role.permissions.length === 1 ? '' : 's'}</span>
                  <span>{role.memberCount} member{role.memberCount === 1 ? '' : 's'}</span>
                </div>
                <div className='mt-auto flex flex-wrap gap-1.5 pt-1'>
                  <button type='button' onClick={() => openEditor(role)} className='btn-anim inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-500/10'>
                    <FiEdit3 className='w-3.5 h-3.5' /> Edit
                  </button>
                  <button type='button' onClick={() => openMembers(role)} className='btn-anim inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 dark:text-zinc-200 bg-slate-100 dark:bg-zinc-800'>
                    <FiUsers className='w-3.5 h-3.5' /> Members
                  </button>
                  <button type='button' onClick={() => { setReassignTo(''); setDeleting(role) }} className='btn-anim inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10'>
                    <FiTrash2 className='w-3.5 h-3.5' /> Delete
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <div className={tableWrap}>
          <table className={tableClass}>
            <thead>
              <tr>
                <th className={thClass}>Permission</th>
                {roles.map((r) => (
                  <th key={r._id} className={`${thClass} text-center`}>
                    <button type='button' onClick={() => openEditor(r)} className='hover:underline'>
                      <CustomRoleBadge name={r.name} color={r.color} />
                    </button>
                  </th>
                ))}
                <th className={`${thClass} text-center`}>
                  <RoleBadge role={USER_ROLE.SUPERADMIN} />
                </th>
              </tr>
            </thead>
            <tbody>
              {PERMISSION_GROUPS.flatMap((group) => [
                <tr key={group.area}>
                  <td colSpan={roles.length + 2} className='px-4 pt-4 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400'>
                    {group.area}
                  </td>
                </tr>,
                ...group.items.map((item) => (
                  <tr key={item.id} className='hover:bg-slate-50/70 dark:hover:bg-zinc-800/40'>
                    <td className={tdClass}>
                      <span className='font-semibold text-slate-800 dark:text-zinc-100'>{item.label}</span>
                      <span className='block text-xs text-slate-500 dark:text-zinc-400'>{item.help}</span>
                    </td>
                    {roles.map((r) => (
                      <td key={r._id} className={`${tdClass} text-center`}>
                        {r.permissions.includes(item.id) ? (
                          <FiCheck className='w-4 h-4 mx-auto text-emerald-600' aria-label='Granted' />
                        ) : (
                          <FiMinus className='w-4 h-4 mx-auto text-slate-300 dark:text-zinc-600' aria-label='Not granted' />
                        )}
                      </td>
                    ))}
                    <td className={`${tdClass} text-center`}>
                      <FiCheck className='w-4 h-4 mx-auto text-emerald-600' aria-label='Granted' />
                    </td>
                  </tr>
                )),
              ])}
            </tbody>
          </table>
        </div>
      )}

      <ActionDialog
        open={editing !== null}
        size='lg'
        title={editing === 'new' ? 'New role' : `Edit ${editing?.name ?? ''}`}
        description={
          editing && editing !== 'new' && editing.memberCount > 0
            ? `Changes apply immediately to its ${editing.memberCount} member${editing.memberCount === 1 ? '' : 's'}.`
            : undefined
        }
        confirmLabel={editing === 'new' ? 'Create role' : 'Save role'}
        canConfirm={draft.name.trim().length >= MIN_ROLE_NAME_LENGTH}
        onConfirm={saveRole}
        onClose={() => setEditing(null)}
      >
        <div className='space-y-4'>
          {editing === 'new' && (
            <div>
              <p className='text-xs font-semibold text-slate-600 dark:text-zinc-300 mb-1.5'>Start from a template</p>
              <div className='flex flex-wrap gap-1.5'>
                {ROLE_TEMPLATES.map((t) => (
                  <button
                    key={t.name}
                    type='button'
                    onClick={() => setDraft({ name: t.name, description: t.description, color: t.color, permissions: t.permissions })}
                    className='btn-anim px-3 py-1.5 rounded-full text-xs font-semibold border border-slate-200 dark:border-zinc-700 hover:border-indigo-400 text-slate-700 dark:text-zinc-200'
                  >
                    {t.name}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
            <Field label='Role name' value={draft.name} maxLength={MAX_ROLE_NAME_LENGTH} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder='e.g. Moderator' />
            <div className='space-y-1.5'>
              <span className='block text-xs font-semibold text-slate-600 dark:text-zinc-300'>Colour</span>
              <div className='flex flex-wrap gap-2 pt-1' role='radiogroup' aria-label='Role colour'>
                {(data?.colors ?? Object.keys(ROLE_COLOR_CLASSES)).map((color) => (
                  <button
                    key={color}
                    type='button'
                    role='radio'
                    aria-checked={draft.color === color}
                    aria-label={color}
                    onClick={() => setDraft({ ...draft, color })}
                    className={`w-7 h-7 rounded-full ${ROLE_COLOR_CLASSES[color]?.dot ?? 'bg-indigo-500'} transition-transform ${
                      draft.color === color ? 'ring-2 ring-offset-2 ring-indigo-500 dark:ring-offset-zinc-900 scale-110' : 'hover:scale-110'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
          <div className='space-y-1.5'>
            <label htmlFor='role-description' className='block text-xs font-semibold text-slate-600 dark:text-zinc-300'>
              Description
            </label>
            <input
              id='role-description'
              value={draft.description}
              maxLength={MAX_ROLE_DESCRIPTION_LENGTH}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              placeholder='What this role is for'
              className={`${inputClass} px-3.5`}
            />
          </div>
          <PermissionMatrix value={draft.permissions} onChange={(permissions) => setDraft({ ...draft, permissions })} />
        </div>
      </ActionDialog>

      <ActionDialog
        open={membersOf !== null && accessFor === null}
        size='lg'
        title={membersOf ? `${membersOf.name} members` : ''}
        description='Members get every permission in this role, plus any extras set on their account.'
        confirmLabel='Done'
        onConfirm={() => setMembersOf(null)}
        onClose={() => setMembersOf(null)}
      >
        <div className='space-y-4'>
          <div className='relative'>
            <FiSearch className='w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none' />
            <input
              type='search'
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder='Add someone: search any account by name or email'
              aria-label='Search accounts to add'
              className={`${inputClass} pl-10 pr-3.5`}
            />
          </div>
          {found.length > 0 && (
            <ul className='rounded-2xl border border-slate-200 dark:border-zinc-700 divide-y divide-slate-100 dark:divide-zinc-800 max-h-56 overflow-auto'>
              {found.map((a) => (
                <li key={a._id} className='flex items-center gap-3 px-3 py-2'>
                  <UserAvatar name={a.name} src={a.avatar} className='w-7 h-7 text-xs' />
                  <span className='min-w-0 flex-1'>
                    <span className='block text-sm font-semibold text-slate-900 dark:text-white truncate'>{a.name}</span>
                    <span className='block text-xs text-slate-500 truncate'>{a.email}</span>
                  </span>
                  {a.roleId === membersOf?._id ? (
                    <span className='text-xs text-slate-400'>Already a member</span>
                  ) : a.role === USER_ROLE.SUPERADMIN ? (
                    <span className='text-xs text-slate-400'>Super admin</span>
                  ) : (
                    <button
                      type='button'
                      onClick={() => setAccessFor({ account: a, presetRoleId: membersOf?._id })}
                      className='btn-anim px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-indigo-600'
                    >
                      Add
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}

          {members === null ? (
            <p className='text-sm text-slate-500'>Loading members...</p>
          ) : members.length === 0 ? (
            <p className='text-sm text-slate-500 dark:text-zinc-400'>Nobody has this role yet.</p>
          ) : (
            <ul className='divide-y divide-slate-100 dark:divide-zinc-800'>
              {members.map((m) => (
                <li key={m._id} className='flex items-center gap-3 py-2'>
                  <UserAvatar name={m.name} src={m.avatar} className='w-8 h-8 text-xs' />
                  <span className='min-w-0 flex-1'>
                    <span className='block text-sm font-semibold text-slate-900 dark:text-white truncate'>{m.name}</span>
                    <span className='block text-xs text-slate-500 truncate'>
                      {m.email}
                      {(m.extraPermissions?.length ?? 0) > 0 && ` · +${m.extraPermissions!.length} extra`}
                    </span>
                  </span>
                  <button type='button' onClick={() => setAccessFor({ account: m })} className='btn-anim px-2.5 py-1.5 rounded-lg text-xs font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-500/10'>
                    Access
                  </button>
                  <button type='button' onClick={() => removeFromRole(m)} className='btn-anim px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10'>
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </ActionDialog>

      <ActionDialog
        open={deleting !== null}
        title={deleting ? `Delete the ${deleting.name} role?` : ''}
        description={
          deleting && deleting.memberCount > 0
            ? `${deleting.memberCount} member${deleting.memberCount === 1 ? ' has' : 's have'} this role. Choose where to move them.`
            : 'Nobody has this role, so nothing else changes.'
        }
        confirmLabel='Delete role'
        danger
        canConfirm={!deleting || deleting.memberCount === 0 || reassignTo !== ''}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      >
        {deleting && deleting.memberCount > 0 && (
          <Select label='Move members to' showLabel value={reassignTo} options={reassignOptions} onChange={setReassignTo} className='w-full' />
        )}
      </ActionDialog>

      <AccessDialog
        account={accessFor?.account ?? null}
        presetRoleId={accessFor?.presetRoleId}
        roles={roles}
        onClose={() => setAccessFor(null)}
        onSaved={() => {
          setAccessFor(null)
          setSearch('')
          if (membersOf) loadMembers(membersOf)
          reload()
        }}
      />
    </div>
  )
}

export default AdminRoles
