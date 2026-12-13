import type { FeedRange, FeedSort } from '../types'

export const FEED_PAGE_SIZE = 6
export const FEED_SORTS: FeedSort[] = ['latest', 'oldest', 'popular', 'discussed', 'trending']
export const FEED_RANGES: FeedRange[] = ['any', 'day', 'week', 'month', 'year']

export const TRENDING_LIMIT = 5
export const RELATED_TAGS_LIMIT = 10
export const PAGINATION_RANGE_DISPLAYED = 3
export const ADMIN_PAGINATION_RANGE_DISPLAYED = 5

export const MIN_SUGGEST_QUERY_LENGTH = 2
export const SEARCH_DEBOUNCE_MS = 250
export const ADMIN_SEARCH_DEBOUNCE_MS = 300
export const AUTOSAVE_DEBOUNCE_MS = 1200
export const COMMENTS_SCROLL_DELAY_MS = 450
export const COPY_FEEDBACK_DURATION_MS = 2000
export const AI_TIMEOUT_MS = 70_000

export const READING_WPM = 180
export const MIN_READING_MINUTES = 1
export const MIN_TOC_HEADINGS = 3
export const TOC_INTERSECTION_THRESHOLD = 0
export const TOC_INDENT_REM = 0.85
export const TOC_ROOT_MARGIN = '-96px 0px -65% 0px'
export const COLLAPSED_TAG_COUNT = 12
export const CARD_VISIBLE_TAGS_LIMIT = 3
export const MAX_STAGGER_INDEX = 8
export const POST_CARD_STAGGER_MS = 70
export const DASHBOARD_ITEM_STAGGER_MS = 50
export const META_DESCRIPTION_MAX_LENGTH = 160

export const MAX_TITLE_LENGTH = 120
export const MAX_TAGS = 10
export const MAX_COMMENT_LENGTH = 500
export const MAX_BIO_LENGTH = 280
export const MAX_NAME_LENGTH = 60
export const MIN_PASSWORD_LENGTH = 6
export const MIN_ADMIN_PASSWORD_LENGTH = 8

export const MAX_REASON_LENGTH = 300
export const MIN_ROLE_NAME_LENGTH = 2
export const MAX_ROLE_NAME_LENGTH = 40
export const MAX_ROLE_DESCRIPTION_LENGTH = 200
export const ACCOUNT_SEARCH_MIN_LENGTH = 2

export const MAX_REWRITE_CHARS = 4000
export const MAX_QUESTION_CHARS = 300
export const MAX_TOPIC_CHARS = 200
export const MIN_AI_STORY_CHARS = 40

export const GOOGLE_BUTTON_MIN_WIDTH = 320
export const GOOGLE_BUTTON_MAX_WIDTH = 400
export const OAUTH_STATE_BYTES = 16

export const POST_GRID_SKELETON_COUNT = 4
export const FEED_SKELETON_COUNT = 6
export const DASHBOARD_STATS_SKELETON_COUNT = 4
export const DASHBOARD_LIST_SKELETON_COUNT = 3
export const ADMIN_OVERVIEW_SKELETON_COUNT = 8
