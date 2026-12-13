import {
  MAX_REWRITE_CHARS,
  MAX_TAGS,
} from './limits'

export const COMMON_UI_MESSAGES = {
  UNEXPECTED_ERROR: 'Something went wrong',
  NETWORK_ERROR: 'Unable to connect to server',
  IMAGE_UPLOAD_FAILED: 'Image upload failed',
  CHOOSE_IMAGE_FILE: 'Please choose an image file',
  SELECT_VALID_IMAGES: 'Please select valid image files',
  NON_IMAGE_FILES_SKIPPED: 'Some non-image files were skipped',
  LINK_COPIED: 'Link copied to clipboard',
  LINK_COPY_FAILED: 'Could not copy the link',
} as const

export const AUTH_MESSAGES = {
  SESSION_EXPIRED: 'Session Expired!',
  PASSWORDS_MISMATCH: 'Passwords Do Not Match!',
  SIGN_IN_FAILED: 'Sign-in failed. Please try again.',
  ACCOUNT_CREATED_VERIFY: 'Account created! Check your inbox to verify your email.',
  GOOGLE_LOAD_FAILED: 'Could not load Google sign-in',
  GITHUB_STORAGE_REQUIRED: 'Please enable site storage to sign in with GitHub',
  ADMIN_ACCESS_DENIED: 'You do not have admin access',
  PASSWORD_UPDATED_SIGNIN: 'Password updated. Please sign in.',
  PASSWORD_UPDATED: 'Password updated',
  PASSWORD_UPDATE_FAILED: 'Could not update your password',
  RESET_EMAIL_FAILED: 'Could not send the reset email',
  VERIFICATION_EMAIL_FAILED: 'Could not send the verification email',
  NAME_REQUIRED: 'Name cannot be empty',
  PROFILE_UPDATED: 'Profile updated',
  PROFILE_UPDATE_FAILED: 'Could not update your profile',
  PHOTO_UPLOAD_FAILED: 'Photo upload failed',
} as const

export const STORY_MESSAGES = {
  TITLE_REQUIRED: 'Please enter a blog title',
  CONTENT_REQUIRED: 'Please add content to your blog story',
  SCHEDULE_DATE_REQUIRED: 'Choose a date and time to schedule this story',
  SCHEDULE_FUTURE_REQUIRED: 'Scheduled time must be in the future',
  DRAFT_SAVED: 'Draft saved',
  STORY_UPDATED: 'Story updated successfully!',
  STORY_PUBLISHED: 'Story published successfully!',
  STORY_SAVE_FAILED: 'Something went wrong while saving your story',
  STORY_MOVED_TO_DRAFTS: 'Moved to drafts',
  STORY_UNPUBLISH_FAILED: 'Could not unpublish this story',
  STORY_DELETED: 'Story deleted',
  STORY_DELETED_LEGACY: 'Deleted Successfully!',
  STORY_DELETE_FAILED: 'Could not delete this story',
  LIKE_FAILED: 'Could not update your like',
  COMMENT_POST_FAILED: 'Could not post your comment',
  COMMENT_DELETE_FAILED: 'Could not delete the comment',
  BOOKMARK_FAILED: 'Could not update your saved stories',
  FOLLOW_FAILED: 'Could not update follow',
} as const

export const AI_UI_MESSAGES = {
  SUGGESTIONS_FAILED: 'Could not get suggestions',
  OUTLINE_ADDED: 'Outline added. Edit it into your story.',
  OUTLINE_FAILED: 'Could not create an outline',
  TAG_LIMIT_REACHED: `You can add up to ${MAX_TAGS} tags`,
  EXCERPT_COPIED: 'Excerpt copied',
  EXCERPT_COPY_FAILED: 'Could not copy. Select the text instead.',
  SELECT_TEXT_FIRST: 'Select some text in your story first',
  REWRITE_MAX_LENGTH: `Select at most ${MAX_REWRITE_CHARS} characters at a time`,
  REWRITE_IMAGE_SELECTED: 'Your selection contains an image. Select only text.',
  REWRITE_STALE_SELECTION: 'The text changed while the AI was working. Select it and try again.',
  REWRITE_APPLIED: 'Text rewritten. Use Ctrl+Z to undo.',
  REWRITE_FAILED: 'Could not rewrite this text',
  SUMMARY_FAILED: 'Could not summarize this story',
  ANSWER_FAILED: 'Could not answer that question',
} as const
