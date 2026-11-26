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
  addNewPost,
  setEditPost,
  setUpdatePost,
  setDeletedPost,
  setPageInfo,
} = postsSlice.actions

export default postsSlice.reducer
