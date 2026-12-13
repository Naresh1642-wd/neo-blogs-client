import {
  HTML_ENTITY_DECODE_MAP,
  HTML_ENTITY_REGEX,
  HTML_ESCAPE_MAP,
  HTML_ESCAPE_REGEX,
  HTML_TAG_REGEX,
  IMG_TAG_REGEX,
  SCRIPT_TAG_REGEX,
  STYLE_TAG_REGEX,
  WHITESPACE_REGEX,
} from '../constants/patterns'

export function escapeHtml(text: string): string {
  return text.replace(HTML_ESCAPE_REGEX, (ch) => HTML_ESCAPE_MAP[ch] ?? ch)
}

export function stripHtml(html = ''): string {
  if (!html) return ''
  return html
    .replace(STYLE_TAG_REGEX, ' ')
    .replace(SCRIPT_TAG_REGEX, ' ')
    .replace(HTML_TAG_REGEX, ' ')
    .replace(HTML_ENTITY_REGEX, (entity) => HTML_ENTITY_DECODE_MAP[entity.toLowerCase()] ?? ' ')
    .replace(WHITESPACE_REGEX, ' ')
    .trim()
}

export function hasEmbeddedImage(html = ''): boolean {
  return IMG_TAG_REGEX.test(html)
}

export function hasReadableStoryContent(html = ''): boolean {
  return stripHtml(html).length > 0 || hasEmbeddedImage(html)
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const el = document.createElement('textarea')
    el.value = text
    el.setAttribute('readonly', '')
    el.style.position = 'fixed'
    el.style.opacity = '0'
    document.body.appendChild(el)
    el.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(el)
    return ok
  }
}
