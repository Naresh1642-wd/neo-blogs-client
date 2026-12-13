import { useEffect, useRef, type ReactNode } from 'react'
import { Routes, useLocation } from 'react-router-dom'

const scrollToTop = () =>
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })

function AnimatedRoutes({ children }: { children: ReactNode }) {
  const location = useLocation()
  const previousPath = useRef(location.pathname)

  useEffect(() => {
    if (previousPath.current === location.pathname) return
    previousPath.current = location.pathname
    if (!location.hash) scrollToTop()
  }, [location.pathname, location.hash])

  return (
    <div key={location.pathname} className='page-enter'>
      <Routes location={location}>{children}</Routes>
    </div>
  )
}

export default AnimatedRoutes
