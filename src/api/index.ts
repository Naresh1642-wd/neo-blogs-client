import axios from 'axios'
import type {
  AuthUser,
  NewPostPayload,
  PaginatedPostsResponse,
  PostItem,
  SearchQuery,
  SignInFormData,
  SignUpFormData,
} from '../types'

const url = (process.env.REACT_APP_BACKEND_URL || 'http://localhost:4000').trim()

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

// POSTS
export const fetchPosts = (pageNumber: number) =>
  API.get<PaginatedPostsResponse>(`/posts?limit=6&page=${pageNumber}`)

export const createPost = (newPost: NewPostPayload) =>
  API.post<PostItem>('/posts', newPost)

export const getPostsBySearch = (searchQuery: SearchQuery, page: number) =>
  API.get<PaginatedPostsResponse>(
    `posts/search?searchQuery=${searchQuery.title || 'none'}&tags=${
      searchQuery.tags || 'none'
    }&limit=6&page=${page}`
  )

export const getPost = (id: string) => API.get<PostItem>(`/posts/${id}`)

export const updatePost = (updatedPost: Partial<PostItem>, id: string) =>
  API.patch<PostItem>(`/posts/${id}`, updatedPost)

export const deletePost = (id: string) => API.delete(`/posts/${id}`)

// AUTHENTICATION
export const signIn = (userData: SignInFormData) =>
  API.post<AuthUser>('/user/signIn', userData)

export const signUp = (userData: SignUpFormData) =>
  API.post<AuthUser>('/user/signUp', userData)
