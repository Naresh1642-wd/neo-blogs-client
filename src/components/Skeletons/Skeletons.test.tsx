import type { ReactElement } from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import { MemoryRouter } from 'react-router-dom'

import rootReducer, { type RootState } from '../../reducer'
import Skeleton from './Skeleton'
import ImageWithSkeleton from './ImageWithSkeleton'
import PostCardSkeleton from './PostCardSkeleton'
import PostDetailsSkeleton from './PostDetailsSkeleton'
import EditorSkeleton from './EditorSkeleton'
import TagFilterSkeleton from './TagFilterSkeleton'
import PaginationSkeleton from './PaginationSkeleton'
import Posts from '../Posts/Posts'
import TagFilterBar from '../Posts/TagFilterBar'
import PaginationComp from '../Pagination'

jest.mock('../../services/posts', () => ({
  FEED_PAGE_SIZE: 6,
  loadFeed: () => () => Promise.resolve(),
  loadMoreFeed: () => () => Promise.resolve(),
  updatePost: () => () => Promise.resolve(),
  deletePost: () => () => Promise.resolve(),
  createPost: () => () => Promise.resolve(),
  toggleLike: () => () => Promise.resolve(),
}))

function createTestStore(preloadedState: Partial<RootState>) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
  })
}

function renderWithProviders(
  ui: ReactElement,
  preloadedState: Partial<RootState>,
  initialEntries = ['/posts']
) {
  const store = createTestStore(preloadedState)
  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
    </Provider>
  )
}

describe('Skeleton Components', () => {
  test('Skeleton renders with shimmer class and aria-hidden', () => {
    const { container } = render(<Skeleton className='h-4 w-24' />)
    const el = container.firstChild as HTMLElement
    expect(el).toHaveAttribute('aria-hidden', 'true')
    expect(el).toHaveClass('skeleton-shimmer', 'h-4', 'w-24')
  })

  test('ImageWithSkeleton shows shimmer until image loads', () => {
    const { container } = render(
      <ImageWithSkeleton src='https://example.com/cover.jpg' alt='Cover' />
    )
    const img = screen.getByAltText('Cover')
    expect(img).toHaveClass('opacity-0')
    expect(container.querySelector('.skeleton-shimmer')).toBeInTheDocument()

    fireEvent.load(img)
    expect(img).toHaveClass('opacity-100')
    expect(container.querySelector('.skeleton-shimmer')).not.toBeInTheDocument()
  })

  test('ImageWithSkeleton hides shimmer on error', () => {
    const { container } = render(
      <ImageWithSkeleton src='https://example.com/broken.jpg' alt='Broken' />
    )
    const img = screen.getByAltText('Broken')
    fireEvent.error(img)
    expect(container.querySelector('.skeleton-shimmer')).not.toBeInTheDocument()
  })

  test('PostDetailsSkeleton and EditorSkeleton expose accessible loading status', () => {
    const { unmount } = render(<PostDetailsSkeleton />)
    expect(
      screen.getByRole('status', { name: /loading story/i })
    ).toHaveAttribute('aria-busy', 'true')
    unmount()

    render(<EditorSkeleton />)
    expect(
      screen.getByRole('status', { name: /loading story editor/i })
    ).toHaveAttribute('aria-busy', 'true')
  })

  test('TagFilterSkeleton and PaginationSkeleton render accessible placeholders', () => {
    render(
      <>
        <TagFilterSkeleton />
        <PaginationSkeleton />
      </>
    )
    expect(
      screen.getByRole('status', { name: /loading topics/i })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('status', { name: /loading pagination/i })
    ).toBeInTheDocument()
  })

  test('PostCardSkeleton renders hidden card structure', () => {
    const { container } = render(<PostCardSkeleton />)
    const article = container.querySelector('article')
    expect(article).toHaveAttribute('aria-hidden', 'true')
    expect(container.querySelectorAll('.skeleton-shimmer').length).toBeGreaterThan(
      5
    )
  })
})

describe('Skeleton Integration in Feed', () => {
  test('Posts shows 6 PostCardSkeleton items while loading', () => {
    const { container } = renderWithProviders(<Posts />, {
      loading: { loading: true },
      posts: { posts: [], editPost: null, pageInfo: null },
      auth: { user: null },
    })

    const status = screen.getByRole('status', { name: /loading stories/i })
    expect(status).toHaveAttribute('aria-busy', 'true')
    expect(container.querySelectorAll('article')).toHaveLength(6)
  })

  test('TagFilterBar shows TagFilterSkeleton when loading with no tags yet', () => {
    renderWithProviders(<TagFilterBar />, {
      loading: { loading: true },
      posts: { posts: [], editPost: null, pageInfo: null },
      auth: { user: null },
    })

    expect(
      screen.getByRole('status', { name: /loading topics/i })
    ).toBeInTheDocument()
  })

  test('PaginationComp shows PaginationSkeleton while loading', () => {
    renderWithProviders(<PaginationComp />, {
      loading: { loading: true },
      posts: {
        posts: [],
        editPost: null,
        pageInfo: { totalPosts: 12, allTags: [] },
      },
      auth: { user: null },
    })

    expect(
      screen.getByRole('status', { name: /loading pagination/i })
    ).toBeInTheDocument()
  })
})
