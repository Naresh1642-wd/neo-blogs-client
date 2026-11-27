import { useEffect, useState, type ReactElement } from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import { MemoryRouter, Route, Routes } from 'react-router-dom'

import rootReducer, { type RootState } from '../reducer'
import NotFound from '../Pages/NotFound'
import RequireAuth from './RequireAuth'
import TableOfContents from './Post/TableOfContents'
import Field from './Form/Field'
import TagsInput from './Form/TagsInput'
import VerifyBanner from './VerifyBanner'

// jsdom has no IntersectionObserver
beforeAll(() => {
  ;(window as unknown as { IntersectionObserver: unknown }).IntersectionObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
})

const user = (extra = {}) => ({
  result: { _id: 'u1', name: 'Ada', email: 'ada@example.com', ...extra },
  token: 'tok',
})

function renderWith(ui: ReactElement, state: Partial<RootState> = {}, route = '/') {
  const store = configureStore({
    reducer: rootReducer,
    preloadedState: state as RootState,
  })
  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
    </Provider>
  )
}

describe('NotFound', () => {
  it('shows a 404 with a way back', () => {
    renderWith(<NotFound />)
    expect(screen.getByText('404')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /browse stories/i })).toHaveAttribute('href', '/posts')
  })
})

describe('RequireAuth', () => {
  const tree = (
    <Routes>
      <Route element={<RequireAuth />}>
        <Route path='/dashboard' element={<p>secret dashboard</p>} />
      </Route>
      <Route path='/auth' element={<p>sign in page</p>} />
    </Routes>
  )

  it('sends signed-out visitors to /auth', () => {
    renderWith(tree, { auth: { user: null } } as Partial<RootState>, '/dashboard')
    expect(screen.getByText('sign in page')).toBeInTheDocument()
    expect(screen.queryByText('secret dashboard')).not.toBeInTheDocument()
  })

  it('lets a signed-in user with a valid token through', () => {
    // A JWT whose exp is far in the future (react-jwt only decodes the payload)
    const payload = btoa(JSON.stringify({ exp: 4102444800 }))
    const token = `x.${payload}.y`
    localStorage.setItem('user', JSON.stringify({ ...user(), token }))
    renderWith(
      tree,
      { auth: { user: { ...user(), token } } } as Partial<RootState>,
      '/dashboard'
    )
    expect(screen.getByText('secret dashboard')).toBeInTheDocument()
    localStorage.clear()
  })
})

describe('TableOfContents', () => {
  const items = [
    { id: 'a', text: 'Alpha', level: 1 as const },
    { id: 'b', text: 'Beta', level: 2 as const },
    { id: 'c', text: 'Gamma', level: 2 as const },
  ]

  it('renders links for three or more headings', () => {
    render(<TableOfContents items={items} />)
    expect(screen.getByRole('navigation', { name: /table of contents/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Beta' })).toHaveAttribute('href', '#b')
  })

  it('stays hidden for short articles', () => {
    const { container } = render(<TableOfContents items={items.slice(0, 2)} />)
    expect(container).toBeEmptyDOMElement()
  })
})

describe('Field', () => {
  it('links the label and hint to the input for screen readers', () => {
    render(<Field label='Display name' hint='Shown publicly' defaultValue='Ada' />)
    const input = screen.getByLabelText('Display name')
    expect(input).toHaveValue('Ada')
    expect(input).toHaveAccessibleDescription('Shown publicly')
  })
})

describe('TagsInput', () => {
  function Harness({ onChange }: { onChange: (tags: string[]) => void }) {
    const [tags, setTags] = useState<string[]>([])
    useEffect(() => {
      onChange(tags)
    }, [tags, onChange])
    return <TagsInput tagInputs={tags} setTagInputs={setTags} user={null} noAuth />
  }

  it('adds on Enter, ignores duplicates case-insensitively, removes on click', () => {
    let latest: string[] = []
    render(<Harness onChange={(t) => (latest = t)} />)
    const input = screen.getByLabelText(/add a tag/i)

    fireEvent.change(input, { target: { value: 'React' } })
    fireEvent.keyDown(input, { key: 'Enter' })
    fireEvent.change(input, { target: { value: 'react' } })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(latest).toEqual(['React'])

    fireEvent.click(screen.getByRole('button', { name: /remove tag react/i }))
    expect(latest).toEqual([])
  })

  it('announces additions to assistive tech', async () => {
    render(<Harness onChange={() => undefined} />)
    const input = screen.getByLabelText(/add a tag/i)
    fireEvent.change(input, { target: { value: 'AI' } })
    fireEvent.keyDown(input, { key: 'Enter' })
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Added tag AI'))
  })
})

describe('VerifyBanner', () => {
  it('only appears for signed-in users with an unverified email', () => {
    const { rerender } = renderWith(<VerifyBanner />, {
      auth: { user: user({ emailVerified: false }) },
    } as Partial<RootState>)
    expect(screen.getByText(/please verify your email/i)).toBeInTheDocument()
    rerender(<div />)

    renderWith(<VerifyBanner />, {
      auth: { user: user({ emailVerified: true }) },
    } as Partial<RootState>)
    expect(screen.queryByText(/please verify your email/i)).not.toBeInTheDocument()
  })

  it('treats legacy users (flag missing) as verified', () => {
    renderWith(<VerifyBanner />, { auth: { user: user() } } as Partial<RootState>)
    expect(screen.queryByText(/please verify your email/i)).not.toBeInTheDocument()
  })
})
