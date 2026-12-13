export const APP_NAME = 'Neo Blogs'
export const DEFAULT_META_DESCRIPTION =
  'Neo Blogs — A modern publishing platform for ideas, stories, and perspectives.'
export const DEFAULT_BACKEND_URL = 'http://localhost:4000'
export const TOAST_AUTO_CLOSE_MS = 3000
export const HTTP_STATUS_UNAUTHORIZED = 401

export const CLOUDINARY_URL =
  process.env.REACT_APP_CLOUDINARY_URL ||
  'https://api.cloudinary.com/v1_1/dcls2mzxc/image/upload'
export const CLOUDINARY_PRESET =
  process.env.REACT_APP_CLOUDINARY_UPLOAD_PRESET || 'blogify-project'
export const CLOUDINARY_CLOUD_NAME =
  process.env.REACT_APP_CLOUDINARY_CLOUD_NAME || 'dcls2mzxc'

export const CLOUDINARY_FIELDS = {
  FILE: 'file',
  UPLOAD_PRESET: 'upload_preset',
  CLOUD_NAME: 'cloud_name',
} as const

export const GOOGLE_GSI_SCRIPT_URL = 'https://accounts.google.com/gsi/client'
export const GITHUB_OAUTH_AUTHORIZE_URL = 'https://github.com/login/oauth/authorize'
