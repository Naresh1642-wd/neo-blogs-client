import { BsChevronRight, BsChevronLeft } from 'react-icons/bs'
import { BiFirstPage, BiLastPage } from 'react-icons/bi'
import { useEffect, useMemo } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import Pagination from 'react-js-pagination'

import { FEED_PAGE_SIZE, loadFeed } from '../services/posts'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { buildFeedUrl, parseFeedParams } from '../utils/feedParams'
import PaginationSkeleton from './Skeletons/PaginationSkeleton'

function PaginationComp() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const { pageInfo } = useAppSelector((state) => state.posts)
  const { loading } = useAppSelector((state) => state.loading)

  const params = useMemo(() => parseFeedParams(location.search), [location.search])

  useEffect(() => {
    dispatch(loadFeed(parseFeedParams(location.search)))
  }, [location.search, dispatch])

  const handlePageChange = (pageNumber: number) => {
    navigate(buildFeedUrl({ ...params, page: pageNumber }))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (loading && (!pageInfo || !pageInfo.totalPosts)) {
    return (
      <div className='w-full'>
        <PaginationSkeleton />
      </div>
    )
  }

  if (!pageInfo || !pageInfo.totalPosts) return null

  return (
    <nav className='w-full' aria-label='Pagination'>
      {loading ? (
        <PaginationSkeleton />
      ) : (
        <Pagination
          activePage={params.page}
          itemsCountPerPage={FEED_PAGE_SIZE}
          totalItemsCount={pageInfo.totalPosts}
          pageRangeDisplayed={3}
          onChange={handlePageChange}
          prevPageText={<BsChevronLeft title='Previous Page' />}
          nextPageText={<BsChevronRight title='Next Page' />}
          firstPageText={<BiFirstPage title='First Page' />}
          lastPageText={
            <BiLastPage
              title={`Page ${Math.ceil(pageInfo.totalPosts / FEED_PAGE_SIZE)}`}
            />
          }
        />
      )}
    </nav>
  )
}

export default PaginationComp
