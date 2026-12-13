import axios from 'axios'
import type { NavigateFunction } from 'react-router-dom'
import { toast } from 'react-toastify'
import * as api from '../api/index'
import { HTTP_STATUS_UNAUTHORIZED } from '../constants/app'
import { AUTH_MESSAGES, COMMON_UI_MESSAGES } from '../constants/messages'
import { ROUTES } from '../constants/routes'
import { setUser } from '../slices/authSlice'
import type { AppDispatch } from '../store'
import type { AuthUser, SignInFormData, SignUpFormData } from '../types'
import { getApiError } from '../utils/apiError'

export const signIn =
  (userData: SignInFormData, navigate: NavigateFunction, redirectTo: string = ROUTES.POSTS) =>
  async (dispatch: AppDispatch): Promise<void> => {
    try {
      const { data } = await api.signIn(userData)
      dispatch(setUser(data))
      navigate(redirectTo, { replace: true })
    } catch (error) {
      toast.error(getApiError(error, COMMON_UI_MESSAGES.NETWORK_ERROR))
    }
  }

export const signUp =
  (userData: SignUpFormData, navigate: NavigateFunction, redirectTo: string = ROUTES.POSTS) =>
  async (dispatch: AppDispatch): Promise<void> => {
    try {
      const { data } = await api.signUp(userData)
      dispatch(setUser(data))
      toast.success(AUTH_MESSAGES.ACCOUNT_CREATED_VERIFY)
      navigate(redirectTo, { replace: true })
    } catch (error) {
      toast.warning(getApiError(error, COMMON_UI_MESSAGES.NETWORK_ERROR))
    }
  }

export const socialSignIn =
  (
    provider: 'google' | 'github',
    credentialOrCode: string,
    navigate: NavigateFunction,
    redirectTo: string = ROUTES.POSTS
  ) =>
  async (dispatch: AppDispatch): Promise<boolean> => {
    try {
      const request =
        provider === 'google'
          ? api.googleSignIn(credentialOrCode)
          : api.githubSignIn(credentialOrCode)
      const { data }: { data: AuthUser } = await request
      dispatch(setUser(data))
      navigate(redirectTo, { replace: true })
      return true
    } catch (error) {
      toast.error(getApiError(error, AUTH_MESSAGES.SIGN_IN_FAILED))
      return false
    }
  }

export function isUnauthorized(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === HTTP_STATUS_UNAUTHORIZED
}
