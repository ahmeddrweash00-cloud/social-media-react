import React, { useContext, useId, useRef, useState } from 'react'
import type { PostType, TopComment } from '../../Types/post.typr'
import {
  FaBookmark,
  FaEllipsisH,
  FaExternalLinkAlt,
  FaGlobe,
  FaImage,
  FaLock,
  FaRegBookmark,
  FaRegComment,
  FaRegThumbsUp,
  FaShareAlt,
  FaThumbsUp,
  FaUsers,
} from 'react-icons/fa'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import SingleComment from '../SingleComment/SingleComment'
import { Link } from 'react-router-dom'
import CommentCreation from '../CommentCreation/CommentCreation'
import { Button, Dropdown, Label, Modal } from '@heroui/react'
import { MdDeleteOutline, MdOutlineModeEdit } from 'react-icons/md'
import { UserContext } from '../Context/UserContext'
import axiosInstance from '../Register/AxiosInstance'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { IoIosCloseCircle } from 'react-icons/io'
import SharePreview from '../SharePreview/SharePreview'
import { getPostComments, privacyLabel } from '../Post/post'
import Avatar from '../UI/Avatar'

dayjs.extend(relativeTime)

function getPrivacyValue(privacy?: string) {
  const value = privacy?.trim().toLowerCase().replace(/[\s_-]/g, '')
  if (value === 'private' || value === 'onlyme') return 'private'
  if (value === 'followers' || value === 'following') return 'followers'
  return 'public'
}

function PrivacyIcon({ privacy }: { privacy?: string }) {
  const value = getPrivacyValue(privacy)
  if (value === 'private') return <FaLock aria-hidden="true" className="text-[10px]" />
  if (value === 'followers') return <FaUsers aria-hidden="true" className="text-[10px]" />
  return <FaGlobe aria-hidden="true" className="text-[10px]" />
}

interface CardPostProps {
  post: PostType
  comments?: TopComment[]
  commentLabel?: string
}

export default function CardPost({ post, comments }: CardPostProps) {
  const editFileInputId = useId()
  const { myid } = useContext(UserContext)

  const [isopen, setIsopen] = useState(false)
  const [isopenShare, setisopenShare] = useState(false)
  const [isupload, setisupload] = useState<string | null>(null)
  const [isCommentsOpen, setIsCommentsOpen] = useState(Boolean(comments))
  const textinput = useRef<HTMLTextAreaElement>(null)
  const shareTextinput = useRef<HTMLTextAreaElement>(null)
  const imageinput = useRef<HTMLInputElement>(null)
  const queryClient = useQueryClient()
  const currentUserId = typeof myid === 'string' ? myid : ''
  const islike = post?.likes?.includes(currentUserId)

  const {
    data: fetchedComments = [],
    isLoading: commentsLoading,
    isError: commentsError,
  } = useQuery({
    queryKey: ['AllComments', post._id, post.commentsCount],
    queryFn: () => getPostComments(post._id, post.commentsCount),
    enabled: isCommentsOpen && comments === undefined && post.commentsCount > 0,
  })
  const commentsToDisplay = comments ?? fetchedComments

  const { mutate, isPending: isDeleting } = useMutation({
    mutationFn: () => axiosInstance.delete(`/posts/${post._id}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['posts'] })
      void queryClient.invalidateQueries({ queryKey: ['postDetails'] })
      toast.success('Post deleted successfully.')
    },
    onError: () => {
      toast.error('Post deletion failed.')
    },
  })

  function preparing() {
    const body = textinput.current?.value.trim() ?? post.body.trim()
    const bodyChanged = body !== post.body.trim()
    const image = imageinput.current?.files?.[0]
    const formData = new FormData()
    if (bodyChanged) {
      formData.append('body', body)
    }
    if (image) {
      formData.append('image', image)
    }
    return bodyChanged || image ? formData : null
  }

  const handleImagePreview = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e?.target?.files?.[0]
    if (!file) return
    setisupload(URL.createObjectURL(file))
  }

  const { mutate: update, isPending: isUpdating } = useMutation({
    mutationFn: (formData: FormData) => axiosInstance.put(`/posts/${post._id}`, formData),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['posts'] })
      void queryClient.invalidateQueries({ queryKey: ['postDetails'] })
      setisupload(null)
      setIsopen(false)
      toast.success('Post updated successfully.')
    },
    onError: () => {
      toast.error('Post update failed.')
    },
  })

  const { mutate: changePrivacy, isPending: isChangingPrivacy } = useMutation({
    mutationFn: (privacy: string) => {
      const formData = new FormData()
      formData.append('privacy', privacy)
      return axiosInstance.put(`/posts/${post._id}`, formData)
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['posts'] })
      void queryClient.invalidateQueries({ queryKey: ['postDetails'] })
      toast.success('Post privacy updated.')
    },
    onError: () => toast.error('Post privacy could not be updated.'),
  })

  const { mutate: like, isPending: isLiking } = useMutation({
    mutationFn: () => axiosInstance.put(`/posts/${post._id}/like`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['posts'] })
      void queryClient.invalidateQueries({ queryKey: ['postDetails'] })
      toast.success(islike ? 'Post unliked.' : 'Post liked.')
    },
    onError: () => {
      toast.error('Post like failed.')
    },
  })

  const { mutate: bookMark, isPending: isBookmarking } = useMutation({
    mutationFn: () => axiosInstance.put(`/posts/${post._id}/bookmark`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['posts'] })
      void queryClient.invalidateQueries({ queryKey: ['postDetails'] })
      toast.success(post.bookmarked ? 'Removed from saved posts.' : 'Saved to bookmarks.')
    },
    onError: () => {
      toast.error('Could not update bookmark.')
    },
  })

  const { mutate: share, isPending: isSharing } = useMutation({
    mutationFn: (body?: string) =>
      body
        ? axiosInstance.post(`/posts/${post._id}/share`, { body })
        : axiosInstance.post(`/posts/${post._id}/share`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['posts'] })
      void queryClient.invalidateQueries({ queryKey: ['postDetails'] })
      if (shareTextinput.current) {
        shareTextinput.current.value = ''
      }
      setisopenShare(false)
      toast.success('Post shared successfully.')
    },
    onError: () => {
      toast.error('Post sharing failed.')
    },
  })

  if (typeof myid !== 'string') return null

  const isOwner = post.user._id === currentUserId
  const profilePath = isOwner ? '/profile' : `/users/${post.user._id}`

  return (
    <article className="rp-card rp-card-interactive rp-fade-up overflow-hidden">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 px-4 pt-4 sm:px-5 sm:pt-5">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            to={profilePath}
            className="shrink-0 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[var(--rp-accent)]"
          >
            <Avatar src={post.user.photo} name={post.user.name} size="lg" />
          </Link>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <Link
                to={profilePath}
                className="truncate text-sm font-bold text-[var(--rp-text)] transition hover:text-[var(--rp-accent-text)]"
              >
                {post.user.name}
              </Link>
              <span className="truncate text-xs text-[var(--rp-text-muted)]">@{post.user.username}</span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[var(--rp-text-subtle)]">
              {post.createdAt && <time dateTime={post.createdAt}>{dayjs(post.createdAt).fromNow()}</time>}
              <span aria-hidden="true">·</span>
              {isOwner ? (
                <select
                  aria-label="Change post privacy"
                  value={getPrivacyValue(post.privacy)}
                  onChange={(event) => {
                    if (event.target.value !== getPrivacyValue(post.privacy)) {
                      changePrivacy(event.target.value)
                    }
                  }}
                  disabled={isChangingPrivacy}
                  className="rounded-full border border-[var(--rp-border)] bg-[var(--rp-surface-2)] px-2 py-0.5 text-[11px] font-semibold text-[var(--rp-text-muted)] outline-none transition hover:border-[var(--rp-border-strong)] disabled:opacity-60"
                >
                  <option value="public">Public</option>
                  <option value="followers">Followers</option>
                  <option value="private">Only me</option>
                </select>
              ) : post.privacy ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--rp-surface-2)] px-2 py-0.5 text-[11px] font-medium text-[var(--rp-text-muted)]">
                  <PrivacyIcon privacy={post.privacy} />
                  {privacyLabel(post.privacy)}
                </span>
              ) : null}
            </div>
          </div>
        </div>

        <Dropdown>
          <Button
            aria-label="Post options"
            variant="secondary"
            className="flex size-9 min-w-0 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 text-[var(--rp-text-subtle)] transition hover:bg-[var(--rp-surface-hover)] hover:text-[var(--rp-text)]"
          >
            <FaEllipsisH />
          </Button>
          <Dropdown.Popover>
            <Dropdown.Menu
              onAction={(key) => {
                if (key === 'delete-file') {
                  mutate()
                }
              }}
            >
              <Dropdown.Item
                onClick={() => bookMark()}
                id="save-file"
                textValue="Save post"
                isDisabled={isBookmarking}
              >
                <div className="flex h-8 items-center justify-center">
                  {post.bookmarked ? (
                    <FaBookmark className="text-base text-[var(--rp-accent)]" />
                  ) : (
                    <FaRegBookmark className="text-base text-[var(--rp-text-muted)]" />
                  )}
                </div>
                <div className="flex flex-col">
                  <Label>{post.bookmarked ? 'Remove bookmark' : 'Save post'}</Label>
                </div>
              </Dropdown.Item>
              {isOwner && (
                <>
                  <Dropdown.Item
                    onClick={() => setIsopen(true)}
                    id="open-file"
                    textValue="Edit post"
                  >
                    <div className="flex h-8 items-center justify-center">
                      <MdOutlineModeEdit className="text-lg text-[var(--rp-text-muted)]" />
                    </div>
                    <div className="flex flex-col">
                      <Label>Edit post</Label>
                    </div>
                  </Dropdown.Item>

                  <Dropdown.Item
                    id="delete-file"
                    textValue="Delete post"
                    variant="danger"
                    isDisabled={isDeleting}
                  >
                    <div className="flex h-8 items-center justify-center">
                      <MdDeleteOutline className="text-lg text-[var(--rp-danger)]" />
                    </div>
                    <div className="flex flex-col text-[var(--rp-danger)]">
                      <Label>Delete post</Label>
                    </div>
                  </Dropdown.Item>
                </>
              )}
            </Dropdown.Menu>
          </Dropdown.Popover>
        </Dropdown>
      </div>

      {/* Edit Modal */}
      <Modal isOpen={isopen} onOpenChange={setIsopen}>
        <Modal.Backdrop isDismissable>
          <Modal.Container>
            <Modal.Dialog>
              <Modal.CloseTrigger />
              <Modal.Header>
                <Modal.Heading>Edit post</Modal.Heading>
              </Modal.Header>
              <Modal.Body>
                <textarea
                  ref={textinput}
                  defaultValue={post.body}
                  placeholder="Update your post..."
                  className="rp-input min-h-32 resize-y p-3.5 text-sm leading-relaxed"
                />
                {post.image && !isupload && (
                  <div className="mt-3 overflow-hidden rounded-2xl border border-[var(--rp-border)] bg-[var(--rp-surface-2)]">
                    <img
                      src={post.image}
                      alt={post.user.name}
                      className="max-h-80 w-full object-contain"
                    />
                  </div>
                )}
                {isupload && (
                  <div className="relative mt-3 overflow-hidden rounded-2xl border border-[var(--rp-border)] bg-[var(--rp-surface-2)]">
                    <img
                      alt="Updated post preview"
                      className="max-h-80 w-full object-cover"
                      loading="lazy"
                      src={isupload}
                    />
                    <button
                      type="button"
                      aria-label="Remove new image"
                      onClick={() => {
                        setisupload(null)
                        if (imageinput.current) imageinput.current.value = ''
                      }}
                      className="absolute right-2.5 top-2.5 rounded-full bg-[var(--rp-surface)] text-2xl text-[var(--rp-text)] shadow-md"
                    >
                      <IoIosCloseCircle aria-hidden="true" />
                    </button>
                  </div>
                )}
              </Modal.Body>
              <Modal.Footer className="flex items-center justify-between gap-3">
                <label
                  htmlFor={editFileInputId}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--rp-border)] bg-[var(--rp-success-soft)] px-3.5 py-2 text-xs font-bold text-[var(--rp-success)] transition hover:opacity-90"
                >
                  <FaImage aria-hidden="true" />
                  Change photo
                </label>
                <input
                  ref={imageinput}
                  onChange={handleImagePreview}
                  accept="image/*"
                  id={editFileInputId}
                  type="file"
                  hidden
                />
                <Button
                  onClick={() => {
                    const formData = preparing()
                    if (!formData) {
                      toast.info('There are no changes to save.')
                      return
                    }
                    update(formData)
                  }}
                  isDisabled={isUpdating}
                  className="rp-btn-primary h-10 px-6 text-sm"
                >
                  {isUpdating ? 'Saving...' : 'Save changes'}
                </Button>
              </Modal.Footer>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>

      {/* Body */}
      {post.body && (
        <p className="whitespace-pre-wrap break-words px-4 pb-3.5 pt-3 text-[15px] leading-relaxed text-[var(--rp-text)] sm:px-5">
          {post.body}
        </p>
      )}

      {/* Media */}
      {post.image && (
        <div className="mx-4 mb-2 overflow-hidden rounded-2xl border border-[var(--rp-border)] bg-[var(--rp-surface-2)] sm:mx-5">
          <img
            src={post.image}
            alt={`Attachment from ${post.user.name}`}
            className="max-h-[540px] w-full object-contain"
            loading="lazy"
          />
        </div>
      )}

      {/* Shared Post Preview */}
      {post.isShare && post.sharedPost && typeof post.sharedPost === 'object' && (
        <div className="px-4 pb-2 pt-1 sm:px-5">
          <SharePreview post={post.sharedPost} />
        </div>
      )}

      {/* Engagement Stats & Actions */}
      <div className="px-4 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--rp-border)] py-3 text-xs font-medium text-[var(--rp-text-muted)]">
          <span className="inline-flex items-center gap-2">
            <span className="rp-brand-mark flex size-5 items-center justify-center rounded-full text-[10px] text-white">
              <FaThumbsUp aria-hidden="true" />
            </span>
            <span>
              <strong className="font-semibold text-[var(--rp-text)]">{post.likesCount}</strong>{' '}
              {post.likesCount === 1 ? 'like' : 'likes'}
            </span>
          </span>

          <div className="flex items-center gap-3.5">
            <span>{post.commentsCount} {post.commentsCount === 1 ? 'comment' : 'comments'}</span>
            <span>{post.sharesCount} {post.sharesCount === 1 ? 'share' : 'shares'}</span>
            <Link
              to={`/postdetails/${post._id}`}
              className="inline-flex items-center gap-1 font-semibold text-[var(--rp-accent-text)] transition hover:underline"
            >
              Details
              <FaExternalLinkAlt aria-hidden="true" className="text-[10px]" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-1 py-1.5 text-sm font-semibold">
          <button
            type="button"
            onClick={() => like()}
            disabled={isLiking}
            aria-pressed={Boolean(islike)}
            className={`flex items-center justify-center gap-2 rounded-xl py-2.5 transition disabled:opacity-60 ${
              islike
                ? 'bg-[var(--rp-accent-soft)] text-[var(--rp-accent-text)]'
                : 'text-[var(--rp-text-muted)] hover:bg-[var(--rp-surface-hover)] hover:text-[var(--rp-text)]'
            }`}
          >
            {islike ? <FaThumbsUp aria-hidden="true" /> : <FaRegThumbsUp aria-hidden="true" />}
            <span>{islike ? 'Liked' : 'Like'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsCommentsOpen((open) => !open)}
            aria-expanded={isCommentsOpen}
            aria-controls={`comments-${post._id}`}
            className={`flex items-center justify-center gap-2 rounded-xl py-2.5 transition ${
              isCommentsOpen
                ? 'bg-[var(--rp-accent-soft)] text-[var(--rp-accent-text)]'
                : 'text-[var(--rp-text-muted)] hover:bg-[var(--rp-surface-hover)] hover:text-[var(--rp-text)]'
            }`}
          >
            <FaRegComment aria-hidden="true" />
            <span>Comment</span>
          </button>

          <button
            type="button"
            onClick={() => setisopenShare(true)}
            className="flex items-center justify-center gap-2 rounded-xl py-2.5 text-[var(--rp-text-muted)] transition hover:bg-[var(--rp-surface-hover)] hover:text-[var(--rp-text)]"
          >
            <FaShareAlt aria-hidden="true" />
            <span>Share</span>
          </button>
        </div>

        {/* Share Modal */}
        <Modal isOpen={isopenShare} onOpenChange={setisopenShare}>
          <Modal.Backdrop isDismissable>
            <Modal.Container>
              <Modal.Dialog>
                <Modal.CloseTrigger />
                <Modal.Header>
                  <Modal.Heading>Share post</Modal.Heading>
                </Modal.Header>
                <Modal.Body>
                  <textarea
                    ref={shareTextinput}
                    placeholder="Add your thoughts about this post..."
                    className="rp-input min-h-24 resize-y p-3.5 text-sm leading-relaxed"
                  />
                  <div className="mt-3">
                    <SharePreview post={post} />
                  </div>
                </Modal.Body>
                <Modal.Footer>
                  <Button
                    onClick={() => share(shareTextinput.current?.value.trim() || undefined)}
                    isDisabled={isSharing}
                    className="rp-btn-primary h-10 px-6 text-sm"
                    slot="close"
                  >
                    {isSharing ? 'Sharing...' : 'Share now'}
                  </Button>
                </Modal.Footer>
              </Modal.Dialog>
            </Modal.Container>
          </Modal.Backdrop>
        </Modal>

        {/* Comments Section */}
        {isCommentsOpen && (
          <section id={`comments-${post._id}`} className="border-t border-[var(--rp-border)] pb-4 pt-4">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--rp-text-muted)]">
                Comments
              </h3>
              <span className="rounded-full bg-[var(--rp-surface-2)] px-2.5 py-0.5 text-xs font-bold text-[var(--rp-text-muted)]">
                {post.commentsCount}
              </span>
            </div>

            <CommentCreation PostId={post._id} />

            {commentsLoading && (
              <p className="py-4 text-center text-xs font-medium text-[var(--rp-text-muted)]" role="status">
                Loading comments...
              </p>
            )}
            {commentsError && (
              <p className="py-4 text-center text-xs font-medium text-[var(--rp-danger)]" role="alert">
                Comments could not be loaded. Please try again.
              </p>
            )}
            {post.topComment && (
              <SingleComment comment={post.topComment} postId={post._id} />
            )}
            {commentsToDisplay
              .filter((comment) => comment._id !== post.topComment?._id)
              .map((comment) => (
                <SingleComment key={comment._id} comment={comment} postId={post._id} />
              ))}
            {!commentsLoading &&
              !commentsError &&
              post.commentsCount === 0 &&
              !post.topComment &&
              commentsToDisplay.length === 0 && (
                <p className="py-5 text-center text-xs font-medium text-[var(--rp-text-subtle)]">
                  No comments yet. Be the first to share your thoughts!
                </p>
              )}
          </section>
        )}
      </div>
    </article>
  )
}
