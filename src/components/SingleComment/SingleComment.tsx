import { useContext, useState } from 'react'
import type { FormEvent } from 'react'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import { Link } from 'react-router-dom'
import { FaCheck, FaEdit, FaEllipsisH, FaRegThumbsUp, FaReply, FaThumbsUp, FaTrashAlt } from 'react-icons/fa'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import type { TopComment } from '../../Types/post.typr'
import { UserContext } from '../Context/UserContext'
import axiosInstance from '../Register/AxiosInstance'
import { getApiErrorMessage, getCommentReplies } from '../Post/post'
import CommentCreation from '../CommentCreation/CommentCreation'
import Avatar from '../UI/Avatar'

dayjs.extend(relativeTime)

interface SingleCommentProps {
  comment: TopComment
  postId: string
}

export default function SingleComment({ comment, postId }: SingleCommentProps) {
  const creator = comment.commentCreator
  const { myid } = useContext(UserContext)
  const queryClient = useQueryClient()
  const [replyOpen, setReplyOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editContent, setEditContent] = useState(comment.content)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const profilePath = creator._id === myid ? '/profile' : `/users/${creator._id}`
  const isLiked = typeof myid === 'string' && comment.likes?.includes(myid)
  const likesCount = comment.likes?.length ?? 0

  const {
    data: replies = [],
    isLoading: repliesLoading,
    isError: repliesError,
    refetch: refetchReplies,
  } = useQuery({
    queryKey: ['CommentReplies', postId, comment._id, comment.repliesCount],
    queryFn: () => getCommentReplies(postId, comment._id, comment.repliesCount ?? 10),
    enabled: replyOpen,
  })

  const refreshComments = () => {
    void queryClient.invalidateQueries({ queryKey: ['AllComments'] })
    void queryClient.invalidateQueries({ queryKey: ['posts'] })
    void queryClient.invalidateQueries({ queryKey: ['postDetails'] })
  }

  const { mutate: toggleLike, isPending: isLiking } = useMutation({
    mutationFn: () => axiosInstance.put(`/posts/${postId}/comments/${comment._id}/like`),
    onSuccess: refreshComments,
    onError: (error) => toast.error(getApiErrorMessage(error, 'Comment reaction could not be updated.')),
  })

  const { mutate: updateComment, isPending: isUpdating } = useMutation({
    mutationFn: (content: string) =>
      axiosInstance.put(`/posts/${postId}/comments/${comment._id}`, { content }),
    onSuccess: () => {
      refreshComments()
      setIsEditing(false)
      toast.success('Comment updated.')
    },
    onError: (error) => toast.error(getApiErrorMessage(error, 'Comment could not be updated.')),
  })

  const { mutate: deleteComment, isPending: isDeleting } = useMutation({
    mutationFn: () => axiosInstance.delete(`/posts/${postId}/comments/${comment._id}`),
    onSuccess: () => {
      refreshComments()
      setConfirmDelete(false)
      toast.success('Comment deleted.')
    },
    onError: (error) => toast.error(getApiErrorMessage(error, 'Comment could not be deleted.')),
  })

  const saveComment = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const text = editContent.trim()
    if (!text) {
      toast.info('A comment cannot be empty.')
      return
    }
    if (text === comment.content.trim()) {
      setIsEditing(false)
      return
    }
    updateComment(text)
  }

  return (
    <article className="my-3.5 flex items-start gap-2.5">
      <Link to={profilePath} aria-label={`View ${creator.name}'s profile`} className="mt-0.5 shrink-0">
        <Avatar src={creator.photo} name={creator.name} size="sm" />
      </Link>

      <div className="min-w-0 flex-1">
        {isEditing ? (
          <form
            onSubmit={saveComment}
            className="rounded-2xl border border-[var(--rp-accent-border)] bg-[var(--rp-surface)] p-3 shadow-[var(--rp-shadow-xs)]"
          >
            <label
              htmlFor={`edit-comment-${comment._id}`}
              className="text-xs font-semibold text-[var(--rp-text-muted)]"
            >
              Edit your comment
            </label>
            <textarea
              id={`edit-comment-${comment._id}`}
              value={editContent}
              onChange={(event) => setEditContent(event.target.value)}
              disabled={isUpdating}
              rows={3}
              className="rp-input mt-2 resize-y p-3 text-sm"
            />
            <div className="mt-2.5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditContent(comment.content)
                  setIsEditing(false)
                }}
                disabled={isUpdating}
                className="rp-btn-secondary px-3.5 py-1.5 text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isUpdating || !editContent.trim()}
                className="rp-btn-primary px-3.5 py-1.5 text-xs"
              >
                <FaCheck aria-hidden="true" className="text-[10px]" />
                {isUpdating ? 'Saving...' : 'Save'}
              </button>
            </div>
          </form>
        ) : (
          <div className="flex items-start gap-1.5">
            <div className="min-w-0 flex-1 rounded-2xl rounded-tl-md border border-[var(--rp-border)] bg-[var(--rp-surface-2)] px-3.5 py-2.5">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <Link
                  to={profilePath}
                  className="text-xs font-bold text-[var(--rp-text)] transition hover:text-[var(--rp-accent-text)]"
                >
                  {creator.name}
                </Link>
                <span className="text-[11px] text-[var(--rp-text-subtle)]">@{creator.username}</span>
                {comment.createdAt && (
                  <>
                    <span aria-hidden="true" className="text-[11px] text-[var(--rp-text-subtle)]">·</span>
                    <time dateTime={comment.createdAt} className="text-[11px] text-[var(--rp-text-subtle)]">
                      {dayjs(comment.createdAt).fromNow()}
                    </time>
                  </>
                )}
              </div>
              <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-[var(--rp-text)]">
                {comment.content}
              </p>
              {comment.image && (
                <img
                  src={comment.image}
                  alt="Comment attachment"
                  className="mt-2.5 max-h-64 rounded-xl border border-[var(--rp-border)] object-cover"
                  loading="lazy"
                />
              )}
            </div>

            {creator._id === myid && (
              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setMenuOpen((open) => !open)}
                  aria-label="Comment options"
                  aria-expanded={menuOpen}
                  className="flex size-8 items-center justify-center rounded-full text-[var(--rp-text-subtle)] transition hover:bg-[var(--rp-surface-hover)] hover:text-[var(--rp-text)]"
                >
                  <FaEllipsisH aria-hidden="true" className="text-xs" />
                </button>
                {menuOpen && (
                  <div className="rp-dropdown absolute right-0 top-9 z-10 w-36 rounded-xl p-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditContent(comment.content)
                        setIsEditing(true)
                        setMenuOpen(false)
                      }}
                      className="rp-popover-item flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold"
                    >
                      <FaEdit aria-hidden="true" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmDelete(true)
                        setMenuOpen(false)
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold text-[var(--rp-danger)] transition hover:bg-[var(--rp-danger-soft)]"
                    >
                      <FaTrashAlt aria-hidden="true" /> Delete
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {confirmDelete && (
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--rp-danger-border)] bg-[var(--rp-danger-soft)] px-3 py-2">
            <span className="text-xs font-semibold text-[var(--rp-danger)]">Delete this comment?</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                disabled={isDeleting}
                className="rp-btn-secondary rounded-lg px-2.5 py-1 text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => deleteComment()}
                disabled={isDeleting}
                className="rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50"
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        )}

        {!isEditing && (
          <div className="mt-1 flex flex-wrap items-center gap-x-3 px-2 text-xs font-semibold text-[var(--rp-text-subtle)]">
            <button
              type="button"
              onClick={() => toggleLike()}
              disabled={isLiking}
              aria-pressed={Boolean(isLiked)}
              className={`inline-flex items-center gap-1 rounded-md px-1.5 py-1 transition hover:text-[var(--rp-accent-text)] disabled:opacity-50 ${
                isLiked ? 'text-[var(--rp-accent-text)]' : ''
              }`}
            >
              {isLiked ? <FaThumbsUp aria-hidden="true" className="text-[11px]" /> : <FaRegThumbsUp aria-hidden="true" className="text-[11px]" />}
              <span>{isLiked ? 'Liked' : 'Like'}{likesCount > 0 ? ` (${likesCount})` : ''}</span>
            </button>
            <button
              type="button"
              onClick={() => setReplyOpen((open) => !open)}
              aria-expanded={replyOpen}
              className={`inline-flex items-center gap-1 rounded-md px-1.5 py-1 transition hover:text-[var(--rp-accent-text)] ${
                replyOpen ? 'text-[var(--rp-accent-text)]' : ''
              }`}
            >
              <FaReply aria-hidden="true" className="text-[10px]" />
              <span>Reply{comment.repliesCount ? ` (${comment.repliesCount})` : ''}</span>
            </button>
          </div>
        )}

        {replyOpen && !isEditing && (
          <div className="ml-2 mt-2 border-l-2 border-[var(--rp-border-strong)] pl-3">
            {repliesLoading && (
              <p className="py-2 text-xs text-[var(--rp-text-subtle)]" role="status">
                Loading replies...
              </p>
            )}
            {repliesError && (
              <div className="py-2 text-xs text-[var(--rp-danger)]" role="alert">
                <span>Replies could not be loaded. </span>
                <button
                  type="button"
                  onClick={() => void refetchReplies()}
                  className="font-semibold underline"
                >
                  Retry
                </button>
              </div>
            )}
            {!repliesLoading &&
              !repliesError &&
              replies.map((reply) => (
                <SingleComment key={reply._id} comment={reply} postId={postId} />
              ))}
            <CommentCreation PostId={postId} parentCommentId={comment._id} />
          </div>
        )}
      </div>
    </article>
  )
}
