import { useContext, useId } from 'react'
import { useForm } from 'react-hook-form'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { FaImage, FaRegSmile } from 'react-icons/fa'
import { IoMdSend } from 'react-icons/io'
import { AiOutlineLoading3Quarters } from 'react-icons/ai'
import { toast } from 'react-toastify'
import { UserContext } from '../Context/UserContext'
import AxiosInstance from '../Register/AxiosInstance'
import { getApiErrorMessage, getPosts } from '../Post/post'
import Avatar from '../UI/Avatar'

interface CommentCreationProps {
  PostId: string
  parentCommentId?: string
}

interface CommentForm {
  content: string
  image?: FileList
}

export default function CommentCreation({ PostId, parentCommentId }: CommentCreationProps) {
  const imageInputId = useId()
  const { myid, userToken } = useContext(UserContext)
  const queryClient = useQueryClient()
  const { data: posts = [] } = useQuery({
    queryKey: ['posts'],
    queryFn: getPosts,
    enabled: Boolean(userToken),
  })
  const currentUser = posts.find((post) => post.user._id === myid)?.user
  const displayName = currentUser?.name ?? 'your account'
  const { register, handleSubmit, reset, setValue, watch } = useForm<CommentForm>({
    defaultValues: { content: '' },
  })
  const content = watch('content')
  const image = watch('image')?.[0]

  const { mutate, isPending } = useMutation({
    mutationFn: ({ formData, parentId }: { formData: FormData; parentId?: string }) =>
      parentId
        ? AxiosInstance.post(`/posts/${PostId}/comments/${parentId}/replies`, formData)
        : AxiosInstance.post(`/posts/${PostId}/comments`, formData),
    onSuccess: () => {
      reset()
      void queryClient.invalidateQueries({ queryKey: ['AllComments'] })
      void queryClient.invalidateQueries({ queryKey: ['CommentReplies'] })
      void queryClient.invalidateQueries({ queryKey: ['posts'] })
      void queryClient.invalidateQueries({ queryKey: ['postDetails'] })
      toast.success(parentCommentId ? 'Reply posted.' : 'Comment posted.')
    },
    onError: (error) => toast.error(getApiErrorMessage(error, 'Comment could not be posted.')),
  })

  const createComment = ({ content: text, image: images }: CommentForm) => {
    const trimmedText = text.trim()
    const file = images?.[0]
    if (!trimmedText && !file) {
      toast.info('Write a comment or attach an image first.')
      return
    }

    const formData = new FormData()
    if (trimmedText) formData.append('content', trimmedText)
    if (file) formData.append('image', file)
    mutate({ formData, parentId: parentCommentId })
  }

  return (
    <form
      onSubmit={handleSubmit(createComment)}
      className={`flex items-start gap-2.5 ${parentCommentId ? 'my-2.5' : 'mt-2'}`}
    >
      <Avatar
        src={currentUser?.photo}
        name={displayName}
        size={parentCommentId ? 'xs' : 'sm'}
        className="mt-1"
      />
      <div className="min-w-0 flex-1 rounded-2xl border border-[var(--rp-border)] bg-[var(--rp-surface-2)] p-2.5 transition focus-within:border-[var(--rp-accent)] focus-within:bg-[var(--rp-surface)] focus-within:ring-4 focus-within:ring-[var(--rp-accent-soft)]">
        <textarea
          {...register('content')}
          rows={parentCommentId ? 1 : 2}
          placeholder={parentCommentId ? 'Write a reply...' : `Write a comment as ${displayName}...`}
          aria-label={parentCommentId ? 'Write a reply' : 'Write a comment'}
          disabled={isPending}
          className="w-full resize-y border-0 bg-transparent px-1.5 py-1 text-sm leading-relaxed text-[var(--rp-text)] outline-none placeholder:text-[var(--rp-text-subtle)] focus-visible:outline-none"
        />
        <div className="mt-1 flex items-center justify-between border-t border-[var(--rp-border)] pt-2">
          <div className="flex items-center gap-1">
            <label
              htmlFor={imageInputId}
              title={image?.name ?? 'Attach an image'}
              className="flex size-8 items-center justify-center rounded-full text-[var(--rp-text-muted)] transition hover:bg-[var(--rp-accent-soft)] hover:text-[var(--rp-accent-text)]"
            >
              <FaImage aria-hidden="true" className="text-sm" />
              <input
                {...register('image')}
                id={imageInputId}
                type="file"
                accept="image/*"
                hidden
                disabled={isPending}
              />
            </label>
            <button
              type="button"
              onClick={() => setValue('content', `${content ?? ''}🙂`, { shouldDirty: true })}
              disabled={isPending}
              aria-label="Add a smiley"
              className="flex size-8 items-center justify-center rounded-full text-[var(--rp-text-muted)] transition hover:bg-[var(--rp-accent-soft)] hover:text-[var(--rp-accent-text)] disabled:opacity-50"
            >
              <FaRegSmile aria-hidden="true" className="text-sm" />
            </button>
            {image && (
              <span className="max-w-36 truncate rounded-full bg-[var(--rp-accent-soft)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--rp-accent-text)]">
                {image.name}
              </span>
            )}
          </div>
          <button
            type="submit"
            disabled={isPending || (!content.trim() && !image)}
            aria-label={parentCommentId ? 'Send reply' : 'Send comment'}
            className="rp-btn-primary size-9 rounded-full p-0"
          >
            {isPending ? (
              <AiOutlineLoading3Quarters className="animate-spin text-sm" />
            ) : (
              <IoMdSend className="text-base" />
            )}
          </button>
        </div>
      </div>
    </form>
  )
}
