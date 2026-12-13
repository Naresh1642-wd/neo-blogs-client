import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import Pagination from 'react-js-pagination'
import { FiCalendar, FiEdit3, FiSettings, FiBookOpen, FiArrowLeft } from 'react-icons/fi'
import { BsChevronRight, BsChevronLeft } from 'react-icons/bs'

import * as api from '../api'
import FollowButton from '../components/Post/FollowButton'
import PostGrid from '../components/Posts/PostGrid'
import UserAvatar from '../components/UserAvatar'
import Skeleton from '../components/Skeletons/Skeleton'
import { APP_NAME } from '../constants/app'
import { FEED_PAGE_SIZE, PAGINATION_RANGE_DISPLAYED } from '../constants/limits'
import { ROUTES } from '../constants/routes'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { useRemoteFeed } from '../hooks/useRemoteFeed'
import { useAppSelector } from '../store/hooks'
import type { AuthorProfile } from '../types'
import { parsePageParam } from '../utils/feedParams'
import { formatCount, scrollToTopSmooth } from '../utils/format'

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className='text-center sm:text-left'>
      <p className='text-xl font-extrabold text-slate-900 dark:text-white'>{formatCount(value)}</p>
      <p className='text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500'>
        {label}
      </p>
    </div>
  )
}

function Profile() {
  const { id = '' } = useParams<{ id: string }>()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { user } = useAppSelector((state) => state.auth)
  const page = parsePageParam(searchParams.get('page'))

  const [author, setAuthor] = useState<AuthorProfile | null>(null)
  const [profileState, setProfileState] = useState<'loading' | 'ready' | 'missing'>('loading')

  useEffect(() => {
    let active = true
    setProfileState('loading')
    api
      .getProfile(id)
      .then(({ data }) => {
        if (!active) return
        setAuthor(data.user)
        setProfileState('ready')
      })
      .catch(() => active && setProfileState('missing'))
    return () => {
      active = false
    }
  }, [id])

  const { posts, total, loading, error, update, remove } = useRemoteFeed(
    { author: id, page, limit: FEED_PAGE_SIZE },
    profileState === 'ready'
  )

  useDocumentMeta({
    title: author?.name,
    description: author?.bio || (author ? `Stories by ${author.name} on ${APP_NAME}.` : undefined),
    image: author?.avatar || undefined,
  })

  const isMe = Boolean(user && user.result._id === id)
  const display = author && isMe && user ? { ...author, ...pickOwn(user.result) } : author

  if (profileState === 'missing') {
    return (
      <div className='max-w-2xl mx-auto neo-surface rounded-3xl p-10 sm:p-14 text-center shadow-card space-y-4'>
        <h1 className='text-xl sm:text-2xl font-bold text-slate-900 dark:text-white'>
          Author not found
        </h1>
        <p className='text-sm text-slate-500 dark:text-zinc-400'>
          This profile does not exist or may have been removed.
        </p>
        <Link
          to={ROUTES.POSTS}
          className='btn-anim inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600'
        >
          <FiArrowLeft className='w-4 h-4' />
          <span>Back to Stories</span>
        </Link>
      </div>
    )
  }

  return (
    <div className='space-y-8'>
      <section className='animate-fade-up relative overflow-hidden rounded-3xl neo-surface p-6 sm:p-8 shadow-card'>
        <div className='animate-drift absolute -top-24 -right-24 w-64 h-64 rounded-full bg-gradient-to-br from-indigo-500/20 via-violet-500/20 to-cyan-500/20 blur-3xl pointer-events-none' />

        {profileState === 'loading' || !display ? (
          <div className='relative flex flex-col sm:flex-row gap-5 items-center sm:items-start' role='status' aria-busy='true'>
            <Skeleton className='w-24 h-24 rounded-full' />
            <div className='flex-1 w-full space-y-3'>
              <Skeleton className='h-7 w-48 rounded' />
              <Skeleton className='h-4 w-full max-w-md rounded' />
              <Skeleton className='h-4 w-2/3 max-w-xs rounded' />
            </div>
          </div>
        ) : (
          <div className='relative flex flex-col sm:flex-row gap-5 sm:gap-7 items-center sm:items-start text-center sm:text-left'>
            <UserAvatar name={display.name} src={display.avatar} className='w-24 h-24 text-3xl' />

            <div className='flex-1 min-w-0 space-y-3'>
              <div className='flex flex-col sm:flex-row sm:items-center gap-3 sm:justify-between'>
                <div className='min-w-0'>
                  <h1 className='text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white break-words'>
                    {display.name}
                  </h1>
                  <p className='text-xs text-slate-500 dark:text-zinc-400 inline-flex items-center gap-1.5 mt-1'>
                    <FiCalendar className='w-3.5 h-3.5' />
                    Joined{' '}
                    {new Date(display.joinedAt).toLocaleDateString(undefined, {
                      month: 'long',
                      year: 'numeric',
                    })}
                  </p>
                </div>

                <div className='flex items-center justify-center gap-2'>
                  {isMe ? (
                    <>
                      <Link
                        to={ROUTES.DASHBOARD}
                        className='btn-anim inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold text-slate-700 dark:text-zinc-200 bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700'
                      >
                        <FiEdit3 className='w-3.5 h-3.5' />
                        <span>Dashboard</span>
                      </Link>
                      <Link
                        to={ROUTES.SETTINGS}
                        className='btn-anim inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-sm shadow-indigo-500/25'
                      >
                        <FiSettings className='w-3.5 h-3.5' />
                        <span>Edit profile</span>
                      </Link>
                    </>
                  ) : (
                    <FollowButton
                      authorId={display._id}
                      authorName={display.name}
                      onChange={(_isFollowing, followersCount) =>
                        setAuthor((prev) => (prev ? { ...prev, followersCount } : prev))
                      }
                    />
                  )}
                </div>
              </div>

              {display.bio ? (
                <p className='text-sm sm:text-base text-slate-600 dark:text-zinc-300 leading-relaxed whitespace-pre-line break-words max-w-2xl'>
                  {display.bio}
                </p>
              ) : (
                isMe && (
                  <p className='text-sm text-slate-400 dark:text-zinc-500'>
                    Add a short bio in{' '}
                    <Link to={ROUTES.SETTINGS} className='text-indigo-600 dark:text-indigo-400 font-semibold hover:underline'>
                      settings
                    </Link>
                    .
                  </p>
                )
              )}

              <div className='grid grid-cols-3 sm:flex sm:flex-wrap gap-x-8 gap-y-3 pt-1'>
                <Stat label='Stories' value={display.postsCount} />
                <Stat label='Followers' value={display.followersCount} />
                <Stat label='Following' value={display.followingCount} />
                <Stat label='Likes' value={display.totalLikes} />
                <Stat label='Views' value={display.totalViews} />
              </div>
            </div>
          </div>
        )}
      </section>

      {profileState === 'ready' && (
        <>
          <h2 className='text-lg sm:text-xl font-bold text-slate-900 dark:text-white'>
            Stories by {display?.name}
          </h2>

          <PostGrid
            posts={posts}
            loading={loading}
            error={error}
            onUpdate={update}
            onRemove={remove}
            empty={
              <div className='neo-surface rounded-3xl p-10 sm:p-14 text-center shadow-card flex flex-col items-center gap-4'>
                <div className='w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center'>
                  <FiBookOpen className='w-7 h-7' />
                </div>
                <h3 className='text-xl font-bold text-slate-900 dark:text-white'>
                  No published stories yet
                </h3>
                {isMe && (
                  <Link
                    to={ROUTES.CREATE}
                    className='btn-anim btn-sheen inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600'
                  >
                    Write your first story
                  </Link>
                )}
              </div>
            }
          />

          {!loading && total > FEED_PAGE_SIZE && (
            <nav aria-label='Pagination'>
              <Pagination
                activePage={page}
                itemsCountPerPage={FEED_PAGE_SIZE}
                totalItemsCount={total}
                pageRangeDisplayed={PAGINATION_RANGE_DISPLAYED}
                onChange={(n: number) => {
                  navigate(`/profile/${id}?page=${n}`)
                  scrollToTopSmooth()
                }}
                prevPageText={<BsChevronLeft title='Previous Page' />}
                nextPageText={<BsChevronRight title='Next Page' />}
                hideFirstLastPages
              />
            </nav>
          )}
        </>
      )}
    </div>
  )
}

function pickOwn(me: { name: string; bio?: string; avatar?: string }) {
  return { name: me.name, bio: me.bio ?? '', avatar: me.avatar ?? '' }
}

export default Profile
