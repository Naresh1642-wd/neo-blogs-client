import axios from 'axios'

import { COMMON_UI_MESSAGES } from '../constants/messages'

export function getApiError(
  error: unknown,
  fallback: string = COMMON_UI_MESSAGES.UNEXPECTED_ERROR
): string {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    if (!error.response) return COMMON_UI_MESSAGES.NETWORK_ERROR
    return error.response.data?.message || fallback
  }
  return error instanceof Error && error.message ? error.message : fallback
}

export function isCanceled(error: unknown): boolean {
  return axios.isCancel(error)
}
