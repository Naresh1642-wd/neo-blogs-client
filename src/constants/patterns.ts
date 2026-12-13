export const STYLE_TAG_REGEX = /<style[^>]*>[\s\S]*?<\/style>/gi
export const SCRIPT_TAG_REGEX = /<script[^>]*>[\s\S]*?<\/script>/gi
export const HTML_TAG_REGEX = /<[^>]+>/g
export const IMG_TAG_REGEX = /<img\b/i
export const WHITESPACE_REGEX = /\s+/g

export const HTML_ENTITY_REGEX = /&(?:nbsp|amp|lt|gt|quot|#39);/gi
export const HTML_ENTITY_DECODE_MAP: Record<string, string> = {
  '&nbsp;': ' ',
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
}

export const HTML_ESCAPE_REGEX = /[&<>"]/g
export const HTML_ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
}

export const SLUG_NON_ALNUM_REGEX = /[^\p{L}\p{N}]+/gu
export const SLUG_EDGE_HYPHENS_REGEX = /^-+|-+$/g
