import type { AiRewriteMode } from '../types'

export const POST_STATUS = {
  DRAFT: 'draft',
  PUBLISHED: 'published',
  SCHEDULED: 'scheduled',
} as const

export const USER_ROLE = {
  USER: 'user',
  ADMIN: 'admin',
  SUPERADMIN: 'superadmin',
} as const

export const USER_STATUS = {
  ACTIVE: 'active',
  SUSPENDED: 'suspended',
} as const

export const ADMIN_PERMISSIONS = {
  USERS_VIEW: 'users.view',
  USERS_SUSPEND: 'users.suspend',
  USERS_RESET_PASSWORD: 'users.resetPassword',
  USERS_DELETE: 'users.delete',
  POSTS_VIEW: 'posts.view',
  POSTS_MODERATE: 'posts.moderate',
  POSTS_DELETE: 'posts.delete',
  COMMENTS_MODERATE: 'comments.moderate',
  ADMINS_MANAGE: 'admins.manage',
  PERMISSIONS_GRANT: 'permissions.grant',
  ROLES_MANAGE: 'roles.manage',
  LOGS_VIEW: 'logs.view',
} as const

export const LEGACY_EMPTY_QUERY = 'none'
export const UNTITLED_DRAFT_TITLE = 'Untitled draft'
export const NO_ROLE_SENTINEL = '__none__'
export const DEFAULT_ROLE_COLOR = 'indigo'

export const SUGGESTED_TAGS = [
  'Technology',
  'Design',
  'Engineering',
  'AI',
  'Tutorial',
  'Opinion',
] as const

export const REWRITE_OPTIONS: { value: AiRewriteMode; label: string }[] = [
  { value: 'improve', label: 'Improve writing' },
  { value: 'fix', label: 'Fix grammar' },
  { value: 'shorten', label: 'Make shorter' },
  { value: 'expand', label: 'Make longer' },
  { value: 'simplify', label: 'Simplify' },
  { value: 'formal', label: 'More formal' },
  { value: 'casual', label: 'More casual' },
]
