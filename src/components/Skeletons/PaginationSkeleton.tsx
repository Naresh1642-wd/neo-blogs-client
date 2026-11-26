import Skeleton from './Skeleton'

function PaginationSkeleton() {
  return (
    <div
      role='status'
      aria-busy='true'
      aria-label='Loading pagination'
      className='pagination'
    >
      <span className='sr-only'>Loading pages...</span>
      {[...Array(5)].map((_, idx) => (
        <Skeleton key={idx} className='w-9 h-9 rounded-[10px]' />
      ))}
    </div>
  )
}

export default PaginationSkeleton
