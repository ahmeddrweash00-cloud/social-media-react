import { useNavigate, useParams, useLocation } from 'react-router-dom'
import { FaArrowLeft } from 'react-icons/fa'
import axiosInstance from '../Register/AxiosInstance'
import { useQuery } from '@tanstack/react-query'
import CardPost from '../CardPost/CardPost'
import IsLoding from '../IsLoding/IsLoding'
import type { PostType, TopComment } from '../../Types/post.typr'
import { getPostComments } from '../Post/post'

interface PostDetailsResponse {
  data?: {
    post?: PostType
  }
}

export default function PostDetails() {
  const { id } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const navigationState = location.state as { from?: unknown } | null
  const backTo =
    typeof navigationState?.from === 'string' &&
    navigationState.from.startsWith('/') &&
    !navigationState.from.startsWith('//')
      ? navigationState.from
      : '/posts/feed'

  const backButton = (
    <button
      type="button"
      onClick={() => navigate(backTo)}
      className="rp-btn-secondary mb-5 px-4 py-2 text-sm shadow-[var(--rp-shadow-xs)]"
    >
      <FaArrowLeft aria-hidden="true" className="text-xs" />
      Back to feed
    </button>
  )

  const { data, isLoading, error, isError } = useQuery({
    queryKey: ['postDetails', id],
    enabled: Boolean(id),
    queryFn: () => {
      if (!id) {
        throw new Error('A post ID is required to load post details.')
      }

      return axiosInstance.get<PostDetailsResponse>(`/posts/${id}`)
    },
    select: (response) => response?.data?.data?.post,
  })

  const {
    data: comments = [],
    isLoading: commentsLoading,
    error: commentsError,
    isError: commentsIsError,
  } = useQuery<TopComment[], Error>({
    queryKey: ['AllComments', id, data?.commentsCount],
    enabled: Boolean(id && data && data.commentsCount > 0),
    queryFn: () => {
      if (!id || !data) {
        throw new Error('Post details are required to load comments.')
      }
      return getPostComments(id, data.commentsCount)
    },
  })

  if (isLoading) {
    return (
      <div className="mx-auto w-[calc(100%-2rem)] max-w-3xl py-6">
        {backButton}
        <div className="rp-card flex min-h-64 items-center justify-center">
          <IsLoding />
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="mx-auto w-[calc(100%-2rem)] max-w-3xl py-6">
        {backButton}
        <div
          role="alert"
          className="rounded-2xl border border-[var(--rp-danger-border)] bg-[var(--rp-danger-soft)] px-5 py-8 text-center text-sm font-medium text-[var(--rp-danger)]"
        >
          {error instanceof Error ? error.message : 'Could not load post details.'}
        </div>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="mx-auto w-[calc(100%-2rem)] max-w-3xl py-6">
        {backButton}
        <div role="alert" className="rp-card px-5 py-12 text-center text-sm text-[var(--rp-text-muted)]">
          Post not found.
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto w-[calc(100%-2rem)] max-w-3xl py-6">
      {backButton}
      <CardPost post={data} comments={comments} />
      {commentsLoading && (
        <div className="flex justify-center py-4">
          <IsLoding />
        </div>
      )}
      {commentsIsError && (
        <p className="py-4 text-center text-sm text-[var(--rp-danger)]" role="alert">
          {commentsError instanceof Error ? commentsError.message : 'Could not load comments.'}
        </p>
      )}
    </div>
  )
}
