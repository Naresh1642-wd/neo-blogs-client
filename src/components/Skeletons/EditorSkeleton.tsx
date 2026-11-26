import Skeleton from './Skeleton'

function EditorSkeleton() {
  return (
    <div
      role='status'
      aria-busy='true'
      aria-label='Loading story editor'
      className='max-w-4xl mx-auto space-y-6'
    >
      <span className='sr-only'>Loading story editor...</span>

      {/* Top Bar */}
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <Skeleton className='h-9 w-24 rounded-xl' />
        <Skeleton className='h-9 w-36 rounded-xl' />
      </div>

      {/* Main Editor Card */}
      <div className='neo-surface rounded-3xl p-6 sm:p-8 shadow-card space-y-6'>
        {/* Header */}
        <div className='flex items-center justify-between border-b border-slate-200/80 dark:border-zinc-800 pb-4'>
          <div className='flex items-center gap-2.5'>
            <Skeleton className='w-9 h-9 rounded-xl shrink-0' />
            <div className='space-y-1.5'>
              <Skeleton className='h-5 w-36' />
              <Skeleton className='h-3 w-60' />
            </div>
          </div>
          <Skeleton className='h-6 w-24 rounded-full' />
        </div>

        {/* Cover Thumbnail */}
        <div className='space-y-2'>
          <Skeleton className='h-3.5 w-28' />
          <Skeleton className='h-52 sm:h-64 w-full rounded-2xl' />
        </div>

        {/* Title */}
        <div className='space-y-2'>
          <div className='flex items-center justify-between'>
            <Skeleton className='h-3.5 w-14' />
            <Skeleton className='h-3 w-10' />
          </div>
          <Skeleton className='h-12 w-full rounded-2xl' />
        </div>

        {/* Tags */}
        <div className='space-y-2'>
          <Skeleton className='h-3.5 w-14' />
          <Skeleton className='h-11 w-full rounded-xl' />
          <div className='flex flex-wrap gap-1.5 pt-0.5'>
            {[...Array(5)].map((_, idx) => (
              <Skeleton key={idx} className='h-5 w-16 rounded-full' />
            ))}
          </div>
        </div>

        {/* Rich Text Editor */}
        <div className='space-y-2'>
          <Skeleton className='h-3.5 w-24' />
          <Skeleton className='h-10 w-full rounded-xl' />
          <Skeleton className='h-80 w-full rounded-2xl' />
        </div>

        {/* Footer Actions */}
        <div className='pt-4 border-t border-slate-200/80 dark:border-zinc-800 flex items-center justify-end gap-3'>
          <Skeleton className='h-10 w-24 rounded-xl' />
          <Skeleton className='h-10 w-36 rounded-xl' />
        </div>
      </div>
    </div>
  )
}

export default EditorSkeleton
