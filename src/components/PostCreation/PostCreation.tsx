import { useContext, useId, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button, Modal } from '@heroui/react'
import { FaGlobe, FaImage, FaLock, FaPen, FaUsers } from 'react-icons/fa'
import { IoIosCloseCircle } from 'react-icons/io'
import { toast } from 'react-toastify'
import { UserContext } from '../Context/UserContext'
import { createPost, getApiErrorMessage, getPosts } from '../Post/post'
import Avatar from '../UI/Avatar'

export default function PostCreation() {
  const imageInputId = useId()
  const privacySelectId = useId()
  const { myid, userToken } = useContext(UserContext)
  const [isOpen, setIsOpen] = useState(false)
  const [preview, setPreview] = useState<string | null>(null)
  const [privacy, setPrivacy] = useState<'public' | 'following' | 'only_me'>('public')
  const textInput = useRef<HTMLTextAreaElement>(null)
  const imageInput = useRef<HTMLInputElement>(null)
  const queryClient = useQueryClient()

  const { data: posts = [] } = useQuery({
    queryKey: ['posts'],
    queryFn: getPosts,
    enabled: Boolean(userToken),
  })
  const currentUser = posts.find((post) => post.user._id === myid)?.user

  const { mutate, isPending } = useMutation({
    mutationFn: createPost,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['posts'] })
      setIsOpen(false)
      setPreview(null)
      setPrivacy('public')
      if (textInput.current) textInput.current.value = ''
      if (imageInput.current) imageInput.current.value = ''
      toast.success('Post created successfully.')
    },
    onError: (error) => toast.error(getApiErrorMessage(error, 'Post creation failed. Please try again.')),
  })

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) setPreview(URL.createObjectURL(file))
  }

  const handleCreate = () => {
    const body = textInput.current?.value.trim()
    const image = imageInput.current?.files?.[0]
    if (!body && !image) {
      toast.error('Write something or choose an image before posting.')
      return
    }

    const formData = new FormData()
    if (body) formData.append('body', body)
    if (image) formData.append('image', image)
    formData.append('privacy', privacy)
    mutate(formData)
  }

  const firstName = currentUser?.name?.split(' ')[0]

  return (
    <>
      <div className="rp-card p-4">
        <div className="flex items-center gap-3">
          <Avatar src={currentUser?.photo} name={currentUser?.name ?? 'Account'} size="md" />
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="flex h-11 flex-1 items-center rounded-full border border-[var(--rp-border)] bg-[var(--rp-surface-2)] px-4 text-left text-sm text-[var(--rp-text-muted)] transition hover:border-[var(--rp-border-strong)] hover:bg-[var(--rp-surface-hover)]"
          >
            {firstName ? `What's on your mind, ${firstName}?` : "What's on your mind?"}
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-[var(--rp-border)] pt-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold text-[var(--rp-text-muted)] transition hover:bg-[var(--rp-surface-hover)] hover:text-[var(--rp-text)]"
            >
              <FaPen aria-hidden="true" className="text-[var(--rp-accent)]" />
              Write post
            </button>
            <button
              type="button"
              onClick={() => {
                setIsOpen(true)
                setTimeout(() => imageInput.current?.click(), 120)
              }}
              className="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold text-[var(--rp-text-muted)] transition hover:bg-[var(--rp-surface-hover)] hover:text-[var(--rp-text)]"
            >
              <FaImage aria-hidden="true" className="text-emerald-500" />
              Add photo
            </button>
          </div>
          <span className="hidden items-center gap-1.5 text-[11px] font-medium text-[var(--rp-text-subtle)] sm:inline-flex">
            {privacy === 'public' ? (
              <FaGlobe aria-hidden="true" />
            ) : privacy === 'following' ? (
              <FaUsers aria-hidden="true" />
            ) : (
              <FaLock aria-hidden="true" />
            )}
            {privacy === 'public' ? 'Public' : privacy === 'following' ? 'Followers' : 'Only me'}
          </span>
        </div>
      </div>

      <Modal isOpen={isOpen} onOpenChange={setIsOpen}>
        <Modal.Backdrop isDismissable={!isPending}>
          <Modal.Container>
            <Modal.Dialog>
              <Modal.CloseTrigger />
              <Modal.Header>
                <Modal.Heading>Create a post</Modal.Heading>
              </Modal.Header>
              <Modal.Body>
                <div className="mb-3 flex items-center gap-3">
                  <Avatar src={currentUser?.photo} name={currentUser?.name ?? 'Account'} size="md" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[var(--rp-text)]">
                      {currentUser?.name ?? 'Your account'}
                    </p>
                    <label htmlFor={privacySelectId} className="sr-only">
                      Who can see this post?
                    </label>
                    <select
                      id={privacySelectId}
                      value={privacy}
                      onChange={(event) => setPrivacy(event.target.value as 'public' | 'following' | 'only_me')}
                      className="rp-input mt-0.5 h-7 w-auto rounded-full px-2.5 text-xs font-semibold"
                      disabled={isPending}
                    >
                      <option value="public">Public</option>
                      <option value="following">Followers</option>
                      <option value="only_me">Only me</option>
                    </select>
                  </div>
                </div>

                <textarea
                  ref={textInput}
                  placeholder="Share a thought, update, or question..."
                  className="rp-input min-h-36 resize-y p-3.5 text-sm leading-relaxed"
                />

                {preview && (
                  <div className="relative mt-3 overflow-hidden rounded-2xl border border-[var(--rp-border)] bg-[var(--rp-surface-2)]">
                    <img src={preview} alt="Post preview" className="max-h-80 w-full object-cover" />
                    <button
                      type="button"
                      aria-label="Remove selected image"
                      onClick={() => {
                        setPreview(null)
                        if (imageInput.current) imageInput.current.value = ''
                      }}
                      className="absolute right-2.5 top-2.5 rounded-full bg-[var(--rp-surface)] text-2xl text-[var(--rp-text)] shadow-md transition hover:scale-105"
                    >
                      <IoIosCloseCircle aria-hidden="true" />
                    </button>
                  </div>
                )}
              </Modal.Body>
              <Modal.Footer className="flex items-center justify-between gap-3">
                <label
                  htmlFor={imageInputId}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--rp-border)] bg-[var(--rp-success-soft)] px-3.5 py-2 text-xs font-bold text-[var(--rp-success)] transition hover:opacity-90"
                >
                  <FaImage aria-hidden="true" />
                  Photo
                </label>
                <input
                  ref={imageInput}
                  id={imageInputId}
                  type="file"
                  accept="image/*"
                  hidden
                  disabled={isPending}
                  onChange={handleImageChange}
                />
                <Button onClick={handleCreate} isDisabled={isPending} className="rp-btn-primary h-10 px-6 text-sm">
                  {isPending ? 'Posting...' : 'Publish'}
                </Button>
              </Modal.Footer>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
    </>
  )
}
