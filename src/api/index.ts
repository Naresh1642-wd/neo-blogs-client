import axios from 'axios'

import { DEFAULT_BACKEND_URL } from '../constants/app'
import { AI_TIMEOUT_MS, FEED_PAGE_SIZE, TRENDING_LIMIT } from '../constants/limits'
import { STORAGE_KEYS } from '../constants/storage'
import type {
  AdminAccount,
  AiMetadata,
  AiOutline,
  AiRewriteMode,
  AiSummary,
  AdminCommentRow,
  AdminMe,
  AdminOverview,
  AdminPostRow,
  AuditEntry,
  AccessChange,
  Paged,
  RoleDef,
  RolesResponse,
  UserRole,
  AuthUser,
  AuthorProfile,
  MyPostsStats,
  NewPostPayload,
  PaginatedPostsResponse,
  PostItem,
  SignInFormData,
  SignUpFormData,
  Suggestions,
  TagCount,
  UpdatePostPayload,
  UserProfile,
} from '../types'

const url = (process.env.REACT_APP_BACKEND_URL || DEFAULT_BACKEND_URL).trim()

export const API_BASE_URL = url.replace(/\/+$/, '')

const API = axios.create({ baseURL: url })

API.interceptors.request.use((req) => {
  const rawUser = localStorage.getItem(STORAGE_KEYS.USER)
  if (rawUser) {
    try {
      const parsed = JSON.parse(rawUser) as Partial<AuthUser>
      if (parsed.token) {
        req.headers.Authorization = `Bearer ${parsed.token}`
      }
    } catch {
      return req
    }
  }

  return req
})

export interface FeedRequest {
  page?: number
  limit?: number
  q?: string
  tags?: string[]
  sort?: string
  range?: string
  feed?: string
  author?: string
}

function feedQuery(p: FeedRequest) {
  return {
    page: p.page ?? 1,
    limit: p.limit ?? FEED_PAGE_SIZE,
    q: p.q || undefined,
    tags: p.tags && p.tags.length > 0 ? p.tags.join(',') : undefined,
    sort: p.sort && p.sort !== 'latest' ? p.sort : undefined,
    range: p.range && p.range !== 'any' ? p.range : undefined,
    feed: p.feed && p.feed !== 'all' ? p.feed : undefined,
    author: p.author || undefined,
  }
}

export const fetchFeed = (p: FeedRequest) =>
  API.get<PaginatedPostsResponse>('/posts', { params: feedQuery(p) })

export const createPost = (newPost: NewPostPayload) =>
  API.post<PostItem>('/posts', newPost)

export const getPost = (id: string) => API.get<PostItem>(`/posts/${id}`)

export const updatePost = (updatedPost: UpdatePostPayload, id: string) =>
  API.patch<PostItem>(`/posts/${id}`, updatedPost)

export const deletePost = (id: string) => API.delete(`/posts/${id}`)

export const toggleLike = (id: string) => API.patch<PostItem>(`/posts/${id}/like`)

export const addComment = (id: string, comment: string, parentId?: string) =>
  API.post<PostItem>(`/posts/${id}/comments`, { comment, parentId })

export const deleteComment = (id: string, commentId: string) =>
  API.delete<PostItem>(`/posts/${id}/comments/${commentId}`)

export const recordView = (id: string) =>
  API.post<{ views: number }>(`/posts/${id}/view`)

export const getRelated = (id: string) =>
  API.get<{ results: PostItem[] }>(`/posts/${id}/related`)

export const getTrending = (limit = TRENDING_LIMIT) =>
  API.get<{ results: PostItem[] }>('/posts/trending', { params: { limit } })

export const getTags = (withTag?: string) =>
  API.get<{ tags: TagCount[] }>('/posts/tags', { params: { with: withTag } })

export const getSuggestions = (q: string, signal?: AbortSignal) =>
  API.get<Suggestions>('/posts/suggest', { params: { q }, signal })

export const getMyPosts = () =>
  API.get<{ results: PostItem[]; stats: MyPostsStats }>('/posts/mine')

export const getAiStatus = () => API.get<{ enabled: boolean }>('/ai/status')

export const aiSuggest = (title: string, content: string) =>
  API.post<AiMetadata>('/ai/suggest', { title, content }, { timeout: AI_TIMEOUT_MS })

export const aiRewrite = (text: string, mode: AiRewriteMode) =>
  API.post<{ text: string }>('/ai/rewrite', { text, mode }, { timeout: AI_TIMEOUT_MS })

export const aiOutline = (topic: string) =>
  API.post<AiOutline>('/ai/outline', { topic }, { timeout: AI_TIMEOUT_MS })

export const aiSummarize = (postId: string) =>
  API.post<AiSummary>(`/ai/posts/${postId}/summary`, {}, { timeout: AI_TIMEOUT_MS })

export const aiAsk = (postId: string, question: string) =>
  API.post<{ answer: string }>(`/ai/posts/${postId}/ask`, { question }, { timeout: AI_TIMEOUT_MS })

export const signIn = (userData: SignInFormData) =>
  API.post<AuthUser>('/user/signIn', userData)

export const signUp = (userData: SignUpFormData) =>
  API.post<AuthUser>('/user/signUp', userData)

export const googleSignIn = (credential: string) =>
  API.post<AuthUser>('/user/google', { credential })

export const githubSignIn = (code: string) =>
  API.post<AuthUser>('/user/github', { code })

export const verifyEmail = (token: string) =>
  API.post<{ message: string; result: UserProfile }>('/user/verify-email', { token })

export const resendVerification = () =>
  API.post<{ message: string }>('/user/resend-verification')

export const forgotPassword = (email: string) =>
  API.post<{ message: string }>('/user/forgot-password', { email })

export const resetPassword = (
  token: string,
  password: string,
  confirmPassword: string
) =>
  API.post<{ message: string }>('/user/reset-password', {
    token,
    password,
    confirmPassword,
  })

export const adminLogin = (username: string, password: string) =>
  API.post<AuthUser>('/admin/login', { username, password })

export const getAdminMe = () => API.get<AdminMe>('/admin/me')

export const getAdminOverview = () => API.get<AdminOverview>('/admin/overview')

type ListQuery = Record<string, string | number | undefined>
const clean = (q: ListQuery) =>
  Object.fromEntries(Object.entries(q).filter(([, v]) => v !== '' && v !== undefined))

export const adminListUsers = (q: ListQuery) =>
  API.get<Paged<AdminAccount>>('/admin/users', { params: clean(q) })
export const adminSetUserStatus = (id: string, status: 'active' | 'suspended', reason?: string) =>
  API.patch<AdminAccount>(`/admin/users/${id}/status`, { status, reason })
export const adminSendUserReset = (id: string) =>
  API.post<{ emailSent: boolean; message: string }>(`/admin/users/${id}/reset-password`)
export const adminDeleteUser = (id: string, reason: string) =>
  API.delete<{ message: string }>(`/admin/users/${id}`, { data: { reason } })

export const adminListPosts = (q: ListQuery) =>
  API.get<Paged<AdminPostRow>>('/admin/posts', { params: clean(q) })
export const adminUnpublishPost = (id: string, reason: string) =>
  API.patch(`/admin/posts/${id}/unpublish`, { reason })
export const adminRestorePost = (id: string) => API.patch(`/admin/posts/${id}/restore`)
export const adminDeletePost = (id: string, reason: string) =>
  API.delete(`/admin/posts/${id}`, { data: { reason } })
export const adminListComments = (q: ListQuery) =>
  API.get<Paged<AdminCommentRow>>('/admin/comments', { params: clean(q) })
export const adminDeleteComment = (postId: string, commentId: string, reason?: string) =>
  API.delete(`/admin/posts/${postId}/comments/${commentId}`, { data: { reason } })

export const adminListAdmins = () =>
  API.get<{ results: AdminAccount[]; grantable: string[] }>('/admin/admins')
export const adminCreateAdmin = (data: {
  username: string
  name: string
  password: string
  role: 'admin' | 'superadmin'
  roleId?: string | null
  permissions: string[]
}) => API.post<AdminAccount>('/admin/admins', data)

export const adminListRoles = () => API.get<RolesResponse>('/admin/roles')
export const adminCreateRole = (data: Pick<RoleDef, 'name' | 'description' | 'permissions' | 'color'>) =>
  API.post<RoleDef>('/admin/roles', data)
export const adminUpdateRole = (id: string, data: Partial<Pick<RoleDef, 'name' | 'description' | 'permissions' | 'color'>>) =>
  API.patch<RoleDef>(`/admin/roles/${id}`, data)
export const adminDeleteRole = (id: string, reassignTo?: string) =>
  API.delete(`/admin/roles/${id}`, { data: { reassignTo } })
export const adminRoleMembers = (id: string) =>
  API.get<{ results: AdminAccount[] }>(`/admin/roles/${id}/members`)
export const adminSearchAccounts = (q: string) =>
  API.get<{ results: AdminAccount[] }>('/admin/accounts', { params: { q } })
export const adminSetAccess = (id: string, change: AccessChange) =>
  API.patch<AdminAccount>(`/admin/accounts/${id}/access`, change)
export const adminSetPermissions = (id: string, permissions: string[]) =>
  API.patch<AdminAccount>(`/admin/admins/${id}/permissions`, { permissions })
export const adminSetRole = (id: string, role: UserRole) =>
  API.patch<AdminAccount>(`/admin/admins/${id}/role`, { role })
export const adminSetAdminStatus = (id: string, status: 'active' | 'suspended', reason?: string) =>
  API.patch<AdminAccount>(`/admin/admins/${id}/status`, { status, reason })
export const adminSetPassword = (id: string, password: string) =>
  API.post<{ message: string }>(`/admin/admins/${id}/password`, { password })
export const adminDeleteAdmin = (id: string) => API.delete(`/admin/admins/${id}`)

export const adminListAudit = (q: ListQuery) =>
  API.get<Paged<AuditEntry> & { actions: string[] }>('/admin/audit', { params: clean(q) })
export const adminExportAudit = (q: ListQuery) =>
  API.get<Blob>('/admin/audit/export', { params: clean(q), responseType: 'blob' })

export const getMe = () => API.get<{ result: UserProfile }>('/user/me')

export const updateMe = (data: Partial<Pick<UserProfile, 'name' | 'bio' | 'avatar'>>) =>
  API.patch<{ result: UserProfile }>('/user/me', data)

export const changePassword = (currentPassword: string, newPassword: string) =>
  API.patch<{ message: string; result: UserProfile }>('/user/me/password', {
    currentPassword,
    newPassword,
  })

export const toggleBookmark = (postId: string) =>
  API.post<{ bookmarks: string[]; saved: boolean }>(`/user/bookmarks/${postId}`)

export const getBookmarks = () =>
  API.get<{ results: PostItem[] }>('/user/bookmarks')

export const toggleFollow = (authorId: string) =>
  API.post<{ following: string[]; isFollowing: boolean; followersCount: number }>(
    `/user/${authorId}/follow`
  )

export const getProfile = (authorId: string) =>
  API.get<{ user: AuthorProfile; isFollowing: boolean }>(`/user/${authorId}/profile`)
