import axios from 'axios'
import type { NavigateFunction } from 'react-router-dom'
import { toast } from 'react-toastify'
import * as api from '../api/index'
import { setUser } from '../slices/authSlice'
import type { AppDispatch } from '../store'
import type { AuthUser, SignInFormData, SignUpFormData } from '../types'
import { getApiError } from '../utils/apiError'

export const signIn =
  (userData: SignInFormData, navigate: NavigateFunction, redirectTo = '/posts') =>
  async (dispatch: AppDispatch): Promise<void> => {
    try {
      const { data } = await api.signIn(userData)
      dispatch(setUser(data))
      navigate(redirectTo, { replace: true })
    } catch (error) {
      toast.error(getApiError(error, 'Unable to connect to server'))
    }
  }

export const signUp =
  (userData: SignUpFormData, navigate: NavigateFunction, redirectTo = '/posts') =>
  async (dispatch: AppDispatch): Promise<void> => {
    try {
      const { data } = await api.signUp(userData)
      dispatch(setUser(data))
      toast.success('Account created! Check your inbox to verify your email.')
      navigate(redirectTo, { replace: true })
    } catch (error) {
      toast.warning(getApiError(error, 'Unable to connect to server'))
    }
  }

/** Completes a Google or GitHub sign-in with the credential/code from the provider. */
export const socialSignIn =
  (
    provider: 'google' | 'github',
    credentialOrCode: string,
    navigate: NavigateFunction,
    redirectTo = '/posts'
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
      toast.error(getApiError(error, 'Sign-in failed. Please try again.'))
      return false
    }
  }

export function isUnauthorized(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === 401
}
