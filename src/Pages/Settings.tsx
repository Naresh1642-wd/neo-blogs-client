import { useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import {
  FiCamera,
  FiCheckCircle,
  FiLoader,
  FiLock,
  FiMail,
  FiSave,
  FiSettings,
  FiTrash2,
  FiUser,
  FiAlertCircle,
  FiEye,
  FiEyeOff,
} from 'react-icons/fi'

import * as api from '../api'
import Field, { inputClass } from '../components/Form/Field'
import UserAvatar from '../components/UserAvatar'
import { APP_NAME } from '../constants/app'
import { MAX_BIO_LENGTH, MAX_NAME_LENGTH, MIN_PASSWORD_LENGTH } from '../constants/limits'
import { AUTH_MESSAGES, COMMON_UI_MESSAGES } from '../constants/messages'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { updateUser } from '../slices/authSlice'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { getApiError } from '../utils/apiError'
import { uploadImageToCloudinary } from '../utils/uploadImage'
import { isImage } from '../validImage'

function Section({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <section className='neo-surface rounded-3xl p-6 sm:p-8 shadow-card space-y-5'>
      <div>
        <h2 className='text-lg font-bold text-slate-900 dark:text-white'>{title}</h2>
        <p className='text-sm text-slate-500 dark:text-zinc-400'>{description}</p>
      </div>
      {children}
    </section>
  )
}

function Settings() {
  const dispatch = useAppDispatch()
  const { user } = useAppSelector((state) => state.auth)
  const me = user?.result

  const [name, setName] = useState(me?.name ?? '')
  const [bio, setBio] = useState(me?.bio ?? '')
  const [avatar, setAvatar] = useState(me?.avatar ?? '')
  const [uploading, setUploading] = useState(false)
  const [savingProfile, setSavingProfile] = useState(false)
  const fileRef = useRef<HTMLInputElement | null>(null)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPasswords, setShowPasswords] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)

  const [resending, setResending] = useState(false)

  useDocumentMeta({ title: 'Settings' })

  if (!me) return null

  const dirty =
    name.trim() !== me.name || bio.trim() !== (me.bio ?? '') || avatar !== (me.avatar ?? '')
  const hasPassword = me.hasPassword !== false
  const verified = me.emailVerified !== false

  const handleAvatarPick = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!isImage(file)) {
      toast.error(COMMON_UI_MESSAGES.CHOOSE_IMAGE_FILE)
      return
    }
    setUploading(true)
    try {
      setAvatar(await uploadImageToCloudinary(file))
    } catch (error) {
      toast.error(getApiError(error, AUTH_MESSAGES.PHOTO_UPLOAD_FAILED))
    } finally {
      setUploading(false)
    }
  }

  const handleProfileSave = async (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      toast.error(AUTH_MESSAGES.NAME_REQUIRED)
      return
    }
    setSavingProfile(true)
    try {
      const { data } = await api.updateMe({ name: name.trim(), bio: bio.trim(), avatar })
      dispatch(updateUser(data.result))
      toast.success(AUTH_MESSAGES.PROFILE_UPDATED)
    } catch (error) {
      toast.error(getApiError(error, AUTH_MESSAGES.PROFILE_UPDATE_FAILED))
    } finally {
      setSavingProfile(false)
    }
  }

  const handlePasswordSave = async (e: FormEvent) => {
    e.preventDefault()
    if (newPassword !== confirmPassword) {
      toast.error(AUTH_MESSAGES.PASSWORDS_MISMATCH)
      return
    }
    setSavingPassword(true)
    try {
      const { data } = await api.changePassword(currentPassword, newPassword)
      dispatch(updateUser({ hasPassword: data.result.hasPassword }))
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      toast.success(AUTH_MESSAGES.PASSWORD_UPDATED)
    } catch (error) {
      toast.error(getApiError(error, AUTH_MESSAGES.PASSWORD_UPDATE_FAILED))
    } finally {
      setSavingPassword(false)
    }
  }

  const handleResend = async () => {
    setResending(true)
    try {
      const { data } = await api.resendVerification()
      toast.success(data.message)
    } catch (error) {
      toast.error(getApiError(error, AUTH_MESSAGES.VERIFICATION_EMAIL_FAILED))
    } finally {
      setResending(false)
    }
  }

  const primaryButton =
    'btn-anim btn-sheen inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-md shadow-indigo-500/25 disabled:opacity-60 disabled:cursor-not-allowed'

  const toggleVisibility = (
    <button
      type='button'
      onClick={() => setShowPasswords((prev) => !prev)}
      aria-label={showPasswords ? 'Hide passwords' : 'Show passwords'}
      className='text-slate-400 hover:text-slate-600 dark:hover:text-zinc-300'
    >
      {showPasswords ? <FiEyeOff className='w-4 h-4' /> : <FiEye className='w-4 h-4' />}
    </button>
  )

  return (
    <div className='max-w-3xl mx-auto space-y-6'>
      <header className='animate-fade-up flex items-center gap-4'>
        <div className='w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-lg shadow-indigo-500/25'>
          <FiSettings className='w-6 h-6' />
        </div>
        <div>
          <h1 className='text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white'>
            Settings
          </h1>
          <p className='text-sm text-slate-500 dark:text-zinc-400'>
            Manage your public profile and account security.{' '}
            <Link
              to={`/profile/${me._id}`}
              className='font-semibold text-indigo-600 dark:text-indigo-400 hover:underline'
            >
              View my profile
            </Link>
          </p>
        </div>
      </header>

      <div className='stagger space-y-6'>
        <div style={{ ['--i' as string]: 0 }}>
          <Section
            title='Profile'
            description={`This is how other readers and writers see you on ${APP_NAME}.`}
          >
            <form onSubmit={handleProfileSave} className='space-y-5'>
              <div className='flex items-center gap-4'>
                <div className='relative'>
                  <UserAvatar name={name || me.name} src={avatar} className='w-20 h-20 text-2xl' />
                  {uploading && (
                    <div className='absolute inset-0 rounded-full bg-slate-900/50 flex items-center justify-center'>
                      <FiLoader className='w-5 h-5 text-white animate-spin' />
                    </div>
                  )}
                </div>
                <div className='flex flex-wrap gap-2'>
                  <input
                    ref={fileRef}
                    type='file'
                    accept='image/*'
                    onChange={handleAvatarPick}
                    className='sr-only'
                    aria-label='Upload profile photo'
                    tabIndex={-1}
                  />
                  <button
                    type='button'
                    onClick={() => fileRef.current?.click()}
                    disabled={uploading}
                    className='btn-anim inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 dark:text-zinc-200 bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 disabled:opacity-60'
                  >
                    <FiCamera className='w-4 h-4' />
                    <span>{avatar ? 'Change photo' : 'Upload photo'}</span>
                  </button>
                  {avatar && (
                    <button
                      type='button'
                      onClick={() => setAvatar('')}
                      className='inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors'
                    >
                      <FiTrash2 className='w-4 h-4' />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
              </div>

              <Field
                label='Display name'
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={MAX_NAME_LENGTH}
                required
                autoComplete='name'
                icon={<FiUser className='w-4 h-4' />}
                hint='Shown on your stories and comments. Updating it renames your past stories too.'
              />

              <div className='space-y-1.5'>
                <div className='flex items-center justify-between'>
                  <label htmlFor='profile-bio' className='block text-xs font-semibold text-slate-600 dark:text-zinc-300'>
                    Bio
                  </label>
                  <span className='font-mono text-[11px] text-slate-400 dark:text-zinc-500'>
                    {bio.length}/{MAX_BIO_LENGTH}
                  </span>
                </div>
                <textarea
                  id='profile-bio'
                  rows={3}
                  maxLength={MAX_BIO_LENGTH}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder='Tell readers a little about yourself...'
                  className={`${inputClass} px-3.5 resize-y`}
                />
              </div>

              <div className='flex justify-end'>
                <button type='submit' disabled={!dirty || savingProfile || uploading} className={primaryButton}>
                  {savingProfile ? (
                    <FiLoader className='w-4 h-4 animate-spin' />
                  ) : (
                    <FiSave className='w-4 h-4' />
                  )}
                  <span>{savingProfile ? 'Saving...' : 'Save profile'}</span>
                </button>
              </div>
            </form>
          </Section>
        </div>

        <div style={{ ['--i' as string]: 1 }}>
          <Section title='Email' description='Used to sign in and to send account emails.'>
            <div className='flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/60 dark:bg-zinc-900/40 px-4 py-3'>
              <div className='flex items-center gap-3 min-w-0'>
                <FiMail className='w-4 h-4 text-slate-400 shrink-0' />
                <span className='text-sm font-semibold text-slate-800 dark:text-zinc-100 truncate'>
                  {me.email}
                </span>
              </div>
              {verified ? (
                <span className='inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30'>
                  <FiCheckCircle className='w-3.5 h-3.5' />
                  Verified
                </span>
              ) : (
                <div className='flex items-center gap-2'>
                  <span className='inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30'>
                    <FiAlertCircle className='w-3.5 h-3.5' />
                    Not verified
                  </span>
                  <button
                    type='button'
                    onClick={handleResend}
                    disabled={resending}
                    className='text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline disabled:opacity-60'
                  >
                    {resending ? 'Sending...' : 'Resend email'}
                  </button>
                </div>
              )}
            </div>
          </Section>
        </div>

        <div style={{ ['--i' as string]: 2 }}>
          <Section
            title={hasPassword ? 'Change password' : 'Set a password'}
            description={
              hasPassword
                ? 'Use a strong password you do not use anywhere else.'
                : 'You signed in with a social account. Set a password to also sign in with your email.'
            }
          >
            <form onSubmit={handlePasswordSave} className='space-y-4'>
              {hasPassword && (
                <Field
                  label='Current password'
                  type={showPasswords ? 'text' : 'password'}
                  required
                  autoComplete='current-password'
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  icon={<FiLock className='w-4 h-4' />}
                  trailing={toggleVisibility}
                />
              )}
              <Field
                label='New password'
                type={showPasswords ? 'text' : 'password'}
                required
                minLength={MIN_PASSWORD_LENGTH}
                autoComplete='new-password'
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                icon={<FiLock className='w-4 h-4' />}
                trailing={hasPassword ? undefined : toggleVisibility}
                hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}
              />
              <Field
                label='Confirm new password'
                type={showPasswords ? 'text' : 'password'}
                required
                minLength={MIN_PASSWORD_LENGTH}
                autoComplete='new-password'
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                icon={<FiLock className='w-4 h-4' />}
              />
              <div className='flex justify-end'>
                <button type='submit' disabled={savingPassword} className={primaryButton}>
                  {savingPassword ? (
                    <FiLoader className='w-4 h-4 animate-spin' />
                  ) : (
                    <FiSave className='w-4 h-4' />
                  )}
                  <span>{savingPassword ? 'Updating...' : 'Update password'}</span>
                </button>
              </div>
            </form>
          </Section>
        </div>
      </div>
    </div>
  )
}

export default Settings
