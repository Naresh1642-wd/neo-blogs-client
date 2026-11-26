import Skeleton from './Skeleton'

function PostCardSkeleton() {
  return (
    <article
      aria-hidden='true'
      className='neo-surface rounded-2xl overflow-hidden shadow-card flex flex-col'
    >
      {/* Cover Media */}
      <div className='relative w-full h-52 overflow-hidden'>
        <Skeleton className='w-full h-full rounded-none' />
        <Skeleton className='absolute bottom-3 left-3 h-6 w-20 rounded-full opacity-80' />
      </div>

      {/* Card Body */}
      <div className='p-5 flex-1 flex flex-col justify-between gap-4'>
        <div className='space-y-2.5'>
          {/* Tags */}
          <div className='flex items-center gap-1.5'>
            <Skeleton className='h-5 w-14 rounded-full' />
            <Skeleton className='h-5 w-16 rounded-full' />
            <Skeleton className='h-5 w-12 rounded-full' />
          </div>

          {/* Title */}
          <div className='space-y-1.5 pt-0.5'>
            <Skeleton className='h-5 w-11/12' />
            <Skeleton className='h-5 w-3/5' />
          </div>

          {/* Excerpt */}
          <div className='space-y-2 pt-1'>
            <Skeleton className='h-3.5 w-full' />
            <Skeleton className='h-3.5 w-5/6' />
            <Skeleton className='h-3.5 w-2/3' />
          </div>
        </div>

        {/* Footer */}
        <div className='pt-3.5 border-t border-slate-200/70 dark:border-zinc-800/80 flex items-center justify-between gap-2'>
          <div className='flex items-center gap-2.5 min-w-0'>
            <Skeleton className='w-8 h-8 rounded-full shrink-0' />
            <div className='space-y-1.5'>
              <Skeleton className='h-3 w-20' />
              <Skeleton className='h-2.5 w-14' />
            </div>
          </div>

          <div className='flex items-center gap-2 shrink-0'>
            <Skeleton className='h-6 w-11 rounded-full' />
            <Skeleton className='h-6 w-11 rounded-full' />
            <Skeleton className='w-7 h-7 rounded-full' />
          </div>
        </div>
      </div>
    </article>
  )
}

export default PostCardSkeleton
