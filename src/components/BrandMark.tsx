interface BrandMarkProps {
  className?: string
  iconClassName?: string
}

export default function BrandMark({ className = '', iconClassName = 'w-5 h-5' }: BrandMarkProps) {
  return (
    <div
      className={`bg-gradient-to-br from-indigo-600 via-violet-600 to-cyan-500 flex items-center justify-center ${className}`}
    >
      <svg
        viewBox='0 0 24 24'
        fill='none'
        className={`${iconClassName} text-white`}
        stroke='currentColor'
        strokeWidth='2.2'
        strokeLinecap='round'
        strokeLinejoin='round'
      >
        <path d='M5 19V5l14 14V5' />
      </svg>
    </div>
  )
}
