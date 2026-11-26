import Skeleton from './Skeleton'

function TagFilterSkeleton() {
  const pillWidths = ['w-12', 'w-20', 'w-16', 'w-24', 'w-14', 'w-20']

  return (
    <div
      role='status'
      aria-busy='true'
      aria-label='Loading topics'
      className='neo-surface rounded-2xl px-4 py-3 mb-5 shadow-card flex flex-wrap items-center gap-2'
    >
      <span className='sr-only'>Loading topics...</span>
      <Skeleton className='h-4 w-16 mr-1 rounded-md' />
      {pillWidths.map((width, idx) => (
        <Skeleton key={idx} className={`h-7 ${width} rounded-full`} />
      ))}
    </div>
  )
}

export default TagFilterSkeleton
