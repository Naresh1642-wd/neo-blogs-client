import { useEffect, useState } from 'react'
import { FiWifiOff } from 'react-icons/fi'

/** Tells people when they are offline; stories they opened recently still load from cache. */
function OfflineBanner() {
  const [online, setOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine))

  useEffect(() => {
    const on = () => setOnline(true)
    const off = () => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])

  if (online) return null

  return (
    <div
      role='status'
      aria-live='polite'
      className='animate-fade-up fixed bottom-4 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-2rem)] inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full text-sm font-semibold bg-slate-900 dark:bg-zinc-100 text-white dark:text-zinc-900 shadow-lg'
    >
      <FiWifiOff className='w-4 h-4 shrink-0' />
      <span>You are offline. Stories you opened recently are still available.</span>
    </div>
  )
}

export default OfflineBanner
