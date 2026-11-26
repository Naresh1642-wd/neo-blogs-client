interface LoaderProps {
  label?: string
  size?: 'sm' | 'md' | 'lg'
}

function Loader({ label = 'Loading...', size = 'md' }: LoaderProps) {
  const dim =
    size === 'sm' ? 'w-6 h-6' : size === 'lg' ? 'w-12 h-12' : 'w-9 h-9'

  return (
    <div className='flex flex-col items-center justify-center gap-3 py-8'>
      <div className={`relative ${dim}`}>
        <div className='absolute inset-0 rounded-full border-2 border-indigo-200 dark:border-zinc-800' />
        <div className='absolute inset-0 rounded-full border-2 border-transparent border-t-indigo-600 dark:border-t-indigo-400 border-r-violet-600 dark:border-r-cyan-400 animate-spin' />
      </div>
      {label && (
        <p className='text-xs font-medium tracking-wide text-slate-500 dark:text-zinc-400'>
          {label}
        </p>
      )}
    </div>
  )
}

export default Loader
