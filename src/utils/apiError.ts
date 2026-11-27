import axios from 'axios'

/** Extracts the server's `message` from a failed request, with a fallback. */
export function getApiError(error: unknown, fallback = 'Something went wrong'): string {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    if (!error.response) return 'Unable to connect to server'
    return error.response.data?.message || fallback
  }
  return error instanceof Error && error.message ? error.message : fallback
}

export function isCanceled(error: unknown): boolean {
  return axios.isCancel(error)
}
