import axios from 'axios'
import type { NavigateFunction } from 'react-router-dom'
import { toast } from 'react-toastify'
import * as api from '../api/index'
import { setUser } from '../slices/authSlice'
import type { AppDispatch } from '../store'
import type { SignInFormData, SignUpFormData } from '../types'

function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message || fallback
  }
  return fallback
}

export const signIn =
  (userData: SignInFormData, navigate: NavigateFunction) =>
  async (dispatch: AppDispatch): Promise<void> => {
    try {
      const { data } = await api.signIn(userData)
      dispatch(setUser(data))
      navigate('/posts')
    } catch (error) {
      toast.error(getErrorMessage(error, 'Unable to connect to server'))
    }
  }

export const signUp =
  (userData: SignUpFormData, navigate: NavigateFunction) =>
  async (dispatch: AppDispatch): Promise<void> => {
    try {
      const { data } = await api.signUp(userData)
      dispatch(setUser(data))
      navigate('/posts')
    } catch (error) {
      toast.warning(getErrorMessage(error, 'Unable to connect to server'))
    }
  }
