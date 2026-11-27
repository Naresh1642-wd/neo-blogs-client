import { useEffect, useRef, type ReactNode } from 'react'
import { Routes, useLocation } from 'react-router-dom'

// 'instant' bypasses the global `scroll-behavior: smooth` so the new page
// starts at the top instead of visibly scrolling up.
const scrollToTop = () =>
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })

/**
 * Drop-in replacement for <Routes> that gives every page change a smooth
 * entrance (fade + slight rise + un-blur) and resets scroll to the top.
 *
 * The wrapper is keyed by pathname, so only real page changes animate; query
 * string changes (search, pagination, tag filters) update in place and do not
 * make the feed flash. The previous page unmounts immediately rather than
 * fading out, because keeping it mounted would let its guards and effects react
 * to the new URL (e.g. a sign-in redirect firing twice).
 *
 * Reduced-motion users get no animation (see the global rule in App.css).
 */
function AnimatedRoutes({ children }: { children: ReactNode }) {
  const location = useLocation()
  const previousPath = useRef(location.pathname)

  useEffect(() => {
    if (previousPath.current === location.pathname) return
    previousPath.current = location.pathname
    // A hash link (e.g. #comments) scrolls to its own target instead.
    if (!location.hash) scrollToTop()
  }, [location.pathname, location.hash])

  return (
    <div key={location.pathname} className='page-enter'>
      <Routes location={location}>{children}</Routes>
    </div>
  )
}

export default AnimatedRoutes
