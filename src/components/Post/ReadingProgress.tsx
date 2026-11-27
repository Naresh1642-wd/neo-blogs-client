import { useEffect, useRef, useState, type RefObject } from 'react'

interface ReadingProgressProps {
  /** The article element whose scroll progress is shown. */
  targetRef: RefObject<HTMLElement>
}

/** Thin bar fixed to the top of the viewport showing how far through a story you are. */
function ReadingProgress({ targetRef }: ReadingProgressProps) {
  const [progress, setProgress] = useState(0)
  const frame = useRef<number | undefined>(undefined)

  useEffect(() => {
    const update = () => {
      frame.current = undefined
      const el = targetRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const scrollable = rect.height - window.innerHeight
      if (scrollable <= 0) {
        setProgress(rect.bottom <= window.innerHeight ? 1 : 0)
        return
      }
      setProgress(Math.min(1, Math.max(0, -rect.top / scrollable)))
    }
    const onScroll = () => {
      if (frame.current === undefined) frame.current = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame.current !== undefined) cancelAnimationFrame(frame.current)
    }
  }, [targetRef])

  return (
    <div
      aria-hidden='true'
      className='fixed top-0 left-0 right-0 h-1 z-50 pointer-events-none'
    >
      <div
        className='h-full bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 origin-left'
        style={{ transform: `scaleX(${progress})`, transition: 'transform 80ms linear' }}
      />
    </div>
  )
}

export default ReadingProgress
