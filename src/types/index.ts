export type ThemeMode = 'light' | 'dark'

export interface UserProfile {
  _id: string
  name: string
  email: string
  id?: string
}

export interface AuthUser {
  result: UserProfile
  token: string
}

export interface PostComment {
  _id?: string
  creator: string
  comment: string
  createdAt?: string
}

export interface PostItem {
  _id: string
  title: string
  message: string
  name: string
  creator: string
  tags: string[]
  selectedFile?: string
  likes: string[]
  comments: PostComment[]
  createdAt?: string
}

export interface NewPostPayload {
  title: string
  message: string
  tags: string[]
  selectedFile?: string
  name: string
  creator: string
  createdAt: string
}

export interface PageEdge {
  page: number
  limit: number
}

export interface PageInfo {
  totalPosts: number
  allTags: string[]
  next?: PageEdge
  previous?: PageEdge
}

export interface PaginatedPostsResponse {
  results: PostItem[]
  totalPosts: number
  allTags?: string[]
  next?: PageEdge
  previous?: PageEdge
}

export interface SearchQuery {
  title?: string | null
  tags?: string | null
}

export interface SignInFormData {
  email: string
  password: string
}

export interface SignUpFormData {
  name: string
  email: string
  password: string
  confirmPassword: string
}
