const CLOUDINARY_URL = 'https://api.cloudinary.com/v1_1/dcls2mzxc/image/upload'
const CLOUDINARY_PRESET = 'blogify-project'
const CLOUDINARY_CLOUD_NAME = 'dcls2mzxc'

interface CloudinaryResponse {
  secure_url?: string
  error?: {
    message?: string
  }
}

export async function uploadImageToCloudinary(file: File): Promise<string> {
  const data = new FormData()
  data.append('file', file)
  data.append('upload_preset', CLOUDINARY_PRESET)
  data.append('cloud_name', CLOUDINARY_CLOUD_NAME)

  const res = await fetch(CLOUDINARY_URL, {
    method: 'POST',
    body: data,
  })

  const json = (await res.json()) as CloudinaryResponse
  if (!res.ok || !json.secure_url) {
    throw new Error(json?.error?.message || 'Image upload failed')
  }
  return json.secure_url
}

export function stripHtml(html = ''): string {
  if (!html) return ''
  return html
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim()
}
