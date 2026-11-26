import { BsChevronRight, BsChevronLeft } from 'react-icons/bs'
import { BiFirstPage, BiLastPage } from 'react-icons/bi'
import { useEffect } from 'react'
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom'
import Pagination from 'react-js-pagination'

import { getPosts, getPostsBySearch } from '../services/posts'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import PaginationSkeleton from './Skeletons/PaginationSkeleton'

function PaginationComp() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const { pageInfo } = useAppSelector((state) => state.posts)
  const { loading } = useAppSelector((state) => state.loading)

  const pageParam = searchParams.get('page')
  const currentPage = pageParam ? parseInt(pageParam, 10) : 1

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const rawPage = params.get('page')
    const page = rawPage ? parseInt(rawPage, 10) : 1

    if (!location.search.includes('title')) {
      dispatch(getPosts(page))
    } else {
      const searchQuery = {
        title: params.get('title'),
        tags: params.get('tags'),
      }
      dispatch(getPostsBySearch(searchQuery, page))
    }
  }, [location.search, dispatch])

  const handlePageChange = (pageNumber: number) => {
    if (searchParams.get('title')) {
      navigate(
        `/posts?page=${pageNumber}&title=${searchParams.get(
          'title'
        )}&tags=${searchParams.get('tags')}`
      )
    } else {
      navigate(`/posts?page=${pageNumber}`)
    }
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
    <div className='w-full'>
      {loading ? (
        <PaginationSkeleton />
      ) : (
        <Pagination
          activePage={currentPage}
          itemsCountPerPage={6}
          totalItemsCount={pageInfo.totalPosts}
          pageRangeDisplayed={3}
          onChange={handlePageChange}
          prevPageText={<BsChevronLeft title='Previous Page' />}
          nextPageText={<BsChevronRight title='Next Page' />}
          firstPageText={<BiFirstPage title='First Page' />}
          lastPageText={
            <BiLastPage title={`Page ${Math.ceil(pageInfo.totalPosts / 6)}`} />
          }
        />
      )}
    </div>
  )
}

export default PaginationComp
