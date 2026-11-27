import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { PageInfo, PostItem } from '../types'

interface PostsState {
  posts: PostItem[]
  editPost: PostItem | null
  pageInfo: PageInfo | null
}

const initialState: PostsState = {
  posts: [],
  editPost: null,
  pageInfo: null,
}

const postsSlice = createSlice({
  name: 'posts',
  initialState,
  reducers: {
    setPosts(state, action: PayloadAction<PostItem[]>) {
      state.posts = action.payload
    },
    /** Infinite scroll: add the next page, skipping anything already shown. */
    appendPosts(state, action: PayloadAction<PostItem[]>) {
      const seen = new Set(state.posts.map((p) => p._id))
      state.posts = [...state.posts, ...action.payload.filter((p) => !seen.has(p._id))]
    },
    addNewPost(state, action: PayloadAction<PostItem>) {
      state.posts = [...state.posts, action.payload]
    },
    setUpdatePost(state, action: PayloadAction<PostItem>) {
      state.posts = state.posts.map((post) =>
        post._id === action.payload._id ? action.payload : post
      )
    },
    setEditPost(state, action: PayloadAction<PostItem | null>) {
      state.editPost = action.payload
    },
    setDeletedPost(state, action: PayloadAction<string>) {
      state.posts = state.posts.filter((post) => post._id !== action.payload)
    },
    setPageInfo(state, action: PayloadAction<PageInfo | null>) {
      state.pageInfo = action.payload
    },
  },
})

export const {
  setPosts,
  appendPosts,
  addNewPost,
  setEditPost,
  setUpdatePost,
  setDeletedPost,
  setPageInfo,
} = postsSlice.actions

export default postsSlice.reducer
