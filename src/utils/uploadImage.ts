import {
  CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_FIELDS,
  CLOUDINARY_PRESET,
  CLOUDINARY_URL,
} from '../constants/app'
import { COMMON_UI_MESSAGES } from '../constants/messages'

interface CloudinaryResponse {
  secure_url?: string
  error?: {
    message?: string
  }
}

export async function uploadImageToCloudinary(file: File): Promise<string> {
  const data = new FormData()
  data.append(CLOUDINARY_FIELDS.FILE, file)
  data.append(CLOUDINARY_FIELDS.UPLOAD_PRESET, CLOUDINARY_PRESET)
  data.append(CLOUDINARY_FIELDS.CLOUD_NAME, CLOUDINARY_CLOUD_NAME)

  const res = await fetch(CLOUDINARY_URL, {
    method: 'POST',
    body: data,
  })

  const json = (await res.json()) as CloudinaryResponse
  if (!res.ok || !json.secure_url) {
    throw new Error(json?.error?.message || COMMON_UI_MESSAGES.IMAGE_UPLOAD_FAILED)
  }
  return json.secure_url
}
