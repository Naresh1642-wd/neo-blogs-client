import Skeleton from './Skeleton'

function PostDetailsSkeleton() {
  return (
    <div
      role='status'
      aria-busy='true'
      aria-label='Loading story'
      className='max-w-4xl mx-auto space-y-6'
    >
      <span className='sr-only'>Loading story...</span>

      {/* Back Breadcrumb */}
      <div className='flex items-center justify-between gap-3'>
        <Skeleton className='h-9 w-36 rounded-xl' />
      </div>

      {/* Article Container */}
      <article className='neo-surface rounded-3xl overflow-hidden shadow-card'>
        <Skeleton className='w-full h-64 sm:h-96 rounded-none' />

        <div className='p-6 sm:p-10 space-y-6'>
          {/* Tags */}
          <div className='flex items-center flex-wrap gap-2'>
            <Skeleton className='h-6 w-16 rounded-full' />
            <Skeleton className='h-6 w-20 rounded-full' />
            <Skeleton className='h-6 w-14 rounded-full' />
          </div>

          {/* Headline */}
          <div className='space-y-2.5'>
            <Skeleton className='h-8 sm:h-10 w-11/12 rounded-xl' />
            <Skeleton className='h-8 sm:h-10 w-3/4 rounded-xl' />
          </div>

          {/* Author & Metadata Bar */}
          <div className='flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200/80 dark:border-zinc-800'>
            <div className='flex items-center gap-3'>
              <Skeleton className='w-11 h-11 rounded-full shrink-0' />
              <div className='space-y-2'>
                <Skeleton className='h-4 w-28' />
                <div className='flex items-center gap-2'>
                  <Skeleton className='h-3 w-20' />
                  <Skeleton className='h-3 w-16' />
                </div>
              </div>
            </div>
            <Skeleton className='h-9 w-24 rounded-full' />
          </div>

          {/* Story Prose Body */}
          <div className='space-y-4'>
            <div className='space-y-2.5'>
              <Skeleton className='h-4 w-full' />
              <Skeleton className='h-4 w-full' />
              <Skeleton className='h-4 w-5/6' />
            </div>

            <div className='space-y-2.5 pt-2'>
              <Skeleton className='h-4 w-full' />
              <Skeleton className='h-4 w-11/12' />
              <Skeleton className='h-4 w-4/5' />
              <Skeleton className='h-4 w-2/3' />
            </div>

            <Skeleton className='h-20 w-full rounded-xl my-2' />

            <div className='space-y-2.5 pt-2'>
              <Skeleton className='h-4 w-full' />
              <Skeleton className='h-4 w-10/12' />
              <Skeleton className='h-4 w-3/4' />
            </div>
          </div>
        </div>
      </article>

      {/* Discussion / Comments Card */}
      <section className='neo-surface rounded-3xl p-6 sm:p-8 shadow-card space-y-6'>
        <div className='flex items-center gap-2.5'>
          <Skeleton className='h-6 w-32 rounded-lg' />
          <Skeleton className='h-5 w-8 rounded-full' />
        </div>

        <Skeleton className='h-24 w-full rounded-2xl' />

        <div className='space-y-3 pt-2'>
          {[...Array(2)].map((_, idx) => (
            <div
              key={idx}
              className='rounded-2xl border border-slate-200/70 dark:border-zinc-800/80 bg-white/60 dark:bg-zinc-900/50 p-4 flex items-start gap-3'
            >
              <Skeleton className='w-8 h-8 rounded-full shrink-0' />
              <div className='flex-1 space-y-2'>
                <div className='flex items-center gap-2'>
                  <Skeleton className='h-3.5 w-24' />
                  <Skeleton className='h-3 w-16' />
                </div>
                <Skeleton className='h-3.5 w-4/5' />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

export default PostDetailsSkeleton
