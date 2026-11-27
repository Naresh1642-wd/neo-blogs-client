export type ThemeMode = 'light' | 'dark'

export interface UserProfile {
  _id: string
  name: string
  email: string
  id?: string
  bio?: string
  avatar?: string
  /** false until the user confirms their email address */
  emailVerified?: boolean
  /** false for social-login accounts that never chose a password */
  hasPassword?: boolean
  /** Saved post ids */
  bookmarks?: string[]
  /** Ids of authors this user follows */
  following?: string[]
}

export interface AuthUser {
  result: UserProfile
  token: string
}

export interface PostComment {
  _id?: string
  creator: string
  /** Missing on legacy comments, which embed it as "Name: text". */
  name?: string
  comment: string
  /** Set on replies; the _id of the top-level comment */
  parentId?: string
  createdAt?: string
}

export type PostStatus = 'draft' | 'published' | 'scheduled'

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
  views?: number
  status?: PostStatus
  publishAt?: string
  createdAt?: string
  updatedAt?: string
  authorAvatar?: string
}

export interface NewPostPayload {
  title: string
  message: string
  tags: string[]
  selectedFile?: string
  status?: PostStatus
  publishAt?: string
}

export type UpdatePostPayload = Partial<NewPostPayload>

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

export type FeedSort = 'latest' | 'oldest' | 'popular' | 'discussed' | 'trending'
export type FeedRange = 'any' | 'day' | 'week' | 'month' | 'year'
export type FeedTab = 'all' | 'following'

/** Everything that defines which posts the feed shows. Mirrors the URL query. */
export interface FeedParams {
  page: number
  title: string
  tags: string[]
  sort: FeedSort
  range: FeedRange
  feed: FeedTab
  author?: string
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

export interface MyPostsStats {
  total: number
  published: number
  draft: number
  scheduled: number
  views: number
  likes: number
  comments: number
}

export interface AuthorProfile {
  _id: string
  name: string
  bio: string
  avatar: string
  joinedAt: string
  followersCount: number
  followingCount: number
  postsCount: number
  totalLikes: number
  totalViews: number
}

export interface TagCount {
  tag: string
  count: number
}

export interface Suggestions {
  titles: { _id: string; title: string }[]
  tags: string[]
}
