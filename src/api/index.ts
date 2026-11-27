import axios from 'axios'
import type {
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

const url = (process.env.REACT_APP_BACKEND_URL || 'http://localhost:4000').trim()

/** Public base URL of the API, used to build share links. */
export const API_BASE_URL = url.replace(/\/+$/, '')

const API = axios.create({ baseURL: url })

API.interceptors.request.use((req) => {
  const rawUser = localStorage.getItem('user')
  if (rawUser) {
    try {
      const parsed = JSON.parse(rawUser) as Partial<AuthUser>
      if (parsed.token) {
        req.headers.Authorization = `Bearer ${parsed.token}`
      }
    } catch {
      // ignore malformed stored user
    }
  }

  return req
})

/** Query for the public feed. Empty values are omitted from the request. */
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
    limit: p.limit ?? 6,
    q: p.q || undefined,
    tags: p.tags && p.tags.length > 0 ? p.tags.join(',') : undefined,
    sort: p.sort && p.sort !== 'latest' ? p.sort : undefined,
    range: p.range && p.range !== 'any' ? p.range : undefined,
    feed: p.feed && p.feed !== 'all' ? p.feed : undefined,
    author: p.author || undefined,
  }
}

// POSTS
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

export const getTrending = (limit = 5) =>
  API.get<{ results: PostItem[] }>('/posts/trending', { params: { limit } })

export const getTags = (withTag?: string) =>
  API.get<{ tags: TagCount[] }>('/posts/tags', { params: { with: withTag } })

export const getSuggestions = (q: string, signal?: AbortSignal) =>
  API.get<Suggestions>('/posts/suggest', { params: { q }, signal })

export const getMyPosts = () =>
  API.get<{ results: PostItem[]; stats: MyPostsStats }>('/posts/mine')

// AUTHENTICATION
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

// ACCOUNT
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
