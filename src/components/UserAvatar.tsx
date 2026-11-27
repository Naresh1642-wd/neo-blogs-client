import { useEffect, useState } from 'react'

interface UserAvatarProps {
  name?: string
  src?: string
  /** Tailwind size + text-size classes */
  className?: string
}

/** Profile photo with a gradient-initial fallback (also used if the image fails). */
function UserAvatar({ name = '', src, className = 'w-8 h-8 text-xs' }: UserAvatarProps) {
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
  }, [src])

  if (src && !failed) {
    return (
      <img
        src={src}
        alt=''
        loading='lazy'
        onError={() => setFailed(true)}
        className={`${className} rounded-full object-cover shrink-0 bg-slate-200 dark:bg-zinc-800`}
      />
    )
  }

  return (
    <div
      aria-hidden='true'
      className={`${className} rounded-full bg-gradient-to-br from-indigo-500 to-cyan-500 text-white font-bold flex items-center justify-center shrink-0 shadow-sm`}
    >
      {name.trim().charAt(0).toUpperCase() || 'A'}
    </div>
  )
}

export default UserAvatar
