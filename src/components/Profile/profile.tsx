import { useContext, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { FaAt, FaBookmark, FaCamera, FaImage, FaRegNewspaper, FaUsers } from 'react-icons/fa'
import { MdOutlineArticle } from 'react-icons/md'
import axiosInstance from '../Register/AxiosInstance'
import { getPosts } from '../Post/post'
import CardPost from '../CardPost/CardPost'
import IsLoding from '../IsLoding/IsLoding'
import { UserContext } from '../Context/UserContext'
import { Button, Modal } from '@heroui/react'
import { toast } from 'react-toastify'
import Avatar from '../UI/Avatar'

export default function Profile() {
  const { myid } = useContext(UserContext)
  const [activeTab, setActiveTab] = useState<'posts' | 'saved'>('posts')

  const { data, isLoading, isError } = useQuery({
    queryKey: ['posts'],
    queryFn: getPosts,
  })

  const posts = data ?? []
  const myPosts = posts.filter((post) => post.user._id === myid)
  const savedPosts = posts.filter((post) => post.bookmarked)
  const profileUser = myPosts[0]?.user
  const displayName = profileUser?.name || 'Orbit member'
  const username = profileUser?.username
  const photo = profileUser?.photo
  const visiblePosts = activeTab === 'posts' ? myPosts : savedPosts

  const queryClient = useQueryClient()
  const imageInput = useRef<HTMLInputElement>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)

  const clearSelectedPhoto = () => {
    setSelectedPhoto(null)
    setPhotoPreview(null)
    if (imageInput.current) imageInput.current.value = ''
  }

  const { mutate: uploadPhoto, isPending } = useMutation({
    mutationFn: (file: File) => {
      const formData = new FormData()
      formData.append('photo', file)
      return axiosInstance.put('/users/upload-photo', formData)
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['posts'] })
      void queryClient.invalidateQueries({ queryKey: ['postDetails'] })
      clearSelectedPhoto()
      setIsOpen(false)
      toast.success('Profile photo changed successfully.')
    },
    onError: (error) => {
      const message = isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message ?? error.message
        : 'Profile photo upload failed. Please try again.'
      toast.error(message)
    },
  })

  const handlePhotoSelection = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file.')
      event.target.value = ''
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        toast.error('Could not preview the selected photo.')
        return
      }

      setSelectedPhoto(file)
      setPhotoPreview(reader.result)
    }
    reader.onerror = () => {
      toast.error('Could not read the selected photo.')
      event.target.value = ''
    }
    reader.readAsDataURL(file)
  }

  const handleModalChange = (open: boolean) => {
    setIsOpen(open)
    if (!open && !isPending) clearSelectedPhoto()
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6">
      {/* Profile Hero Card */}
      <section className="rp-card rp-fade-up overflow-hidden">
        <div
          className="relative h-36 overflow-hidden sm:h-48"
          style={{ background: 'var(--rp-cover-gradient)' }}
        >
          <div className="pointer-events-none absolute -right-12 -top-12 size-56 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-16 left-1/3 size-60 rounded-full bg-indigo-400/20 blur-3xl" />
        </div>

        <div className="relative z-10 px-5 pb-6 sm:px-8 sm:pb-7">
          <div className="flex flex-col gap-5 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-start gap-4">
              <div className="relative -mt-16 shrink-0 self-start sm:-mt-[72px]">
                <Avatar
                  src={photo}
                  name={displayName}
                  size="xl"
                  className="ring-4 ring-[var(--rp-surface)] shadow-[var(--rp-shadow-md)]"
                />
                <button
                  type="button"
                  aria-label="Change profile photo"
                  onClick={() => setIsOpen(true)}
                  className="rp-brand-mark absolute bottom-1 right-1 flex size-9 items-center justify-center rounded-full border-2 border-[var(--rp-surface)] text-white transition hover:scale-105"
                >
                  <FaCamera aria-hidden="true" className="text-xs" />
                </button>
              </div>

              <div className="min-w-0 pt-0.5">
                <h1 className="font-display truncate text-2xl font-extrabold tracking-tight text-[var(--rp-text)] sm:text-3xl">
                  {displayName}
                </h1>
                {username && (
                  <p className="mt-0.5 flex items-center gap-1 text-sm font-medium text-[var(--rp-text-muted)]">
                    <FaAt aria-hidden="true" className="text-xs" />
                    {username}
                  </p>
                )}
                <span className="rp-badge-accent mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold">
                  <FaUsers aria-hidden="true" />
                  Orbit member
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
              <StatCard label="Posts" value={myPosts.length} />
              <StatCard label="Saved" value={savedPosts.length} />
              <StatCard label="Followers" value={profileUser?.followersCount ?? 0} />
            </div>
          </div>

          <div className="rp-surface-subtle mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-5 py-4">
            <div className="flex items-center gap-3 text-sm text-[var(--rp-text-muted)]">
              <span className="flex size-9 items-center justify-center rounded-xl bg-[var(--rp-accent-soft)] text-[var(--rp-accent-text)]">
                <FaUsers aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--rp-text-subtle)]">
                  About
                </p>
                <p className="font-medium text-[var(--rp-text)]">
                  Active member on Orbit
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              className="rp-btn-secondary px-4 py-2 text-xs"
            >
              <FaCamera aria-hidden="true" />
              Change photo
            </button>
          </div>
        </div>
      </section>

      {/* Change Photo Modal */}
      <Modal isOpen={isOpen} onOpenChange={handleModalChange}>
        <Modal.Backdrop isDismissable={!isPending}>
          <Modal.Container>
            <Modal.Dialog>
              <Modal.CloseTrigger />
              <Modal.Header>
                <Modal.Heading>Change profile photo</Modal.Heading>
              </Modal.Header>
              <Modal.Body>
                <div className="flex flex-col items-center gap-4 py-3">
                  <div className="flex size-44 items-center justify-center overflow-hidden rounded-full border-4 border-[var(--rp-border)] bg-[var(--rp-surface-2)] shadow-[var(--rp-shadow-md)]">
                    {photoPreview || photo ? (
                      <img
                        src={photoPreview ?? photo}
                        alt="Profile photo preview"
                        className="size-full object-cover"
                      />
                    ) : (
                      <FaUsers className="text-5xl text-[var(--rp-text-subtle)]" aria-hidden="true" />
                    )}
                  </div>
                  <p className="max-w-xs text-center text-sm text-[var(--rp-text-muted)]">
                    Choose a clear square image to represent you across Orbit.
                  </p>
                </div>
              </Modal.Body>
              <Modal.Footer className="flex items-center justify-between gap-3">
                <input
                  ref={imageInput}
                  onChange={handlePhotoSelection}
                  accept="image/*"
                  id="profile-photo-file"
                  type="file"
                  hidden
                />
                <Button
                  variant="secondary"
                  onClick={() => imageInput.current?.click()}
                  isDisabled={isPending}
                  className="rp-btn-secondary h-10 px-4 text-sm"
                >
                  <FaImage aria-hidden="true" />
                  Choose photo
                </Button>
                <Button
                  onClick={() => {
                    if (selectedPhoto) uploadPhoto(selectedPhoto)
                  }}
                  isDisabled={!selectedPhoto || isPending}
                  className="rp-btn-primary h-10 px-6 text-sm"
                >
                  {isPending ? 'Uploading...' : 'Save photo'}
                </Button>
              </Modal.Footer>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>

      {/* Posts Tabs */}
      <section className="rp-card mt-5 overflow-hidden">
        <div className="flex items-center justify-between border-b border-[var(--rp-border)] px-4 py-3 sm:px-5">
          <div className="flex gap-1.5 rounded-xl bg-[var(--rp-surface-2)] p-1">
            <button
              type="button"
              onClick={() => setActiveTab('posts')}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
                activeTab === 'posts'
                  ? 'bg-[var(--rp-surface)] text-[var(--rp-accent-text)] shadow-[var(--rp-shadow-xs)]'
                  : 'text-[var(--rp-text-muted)] hover:text-[var(--rp-text)]'
              }`}
            >
              <MdOutlineArticle aria-hidden="true" className="text-base" />
              My Posts
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('saved')}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
                activeTab === 'saved'
                  ? 'bg-[var(--rp-surface)] text-[var(--rp-accent-text)] shadow-[var(--rp-shadow-xs)]'
                  : 'text-[var(--rp-text-muted)] hover:text-[var(--rp-text)]'
              }`}
            >
              <FaBookmark aria-hidden="true" className="text-xs" />
              Saved
            </button>
          </div>

          <span className="rp-badge-accent rounded-full px-3 py-1 text-xs font-bold">
            {visiblePosts.length}
          </span>
        </div>

        <div className="p-4 sm:p-5">
          {isLoading && (
            <div className="flex min-h-48 items-center justify-center">
              <IsLoding />
            </div>
          )}
          {isError && (
            <div
              role="alert"
              className="rounded-xl border border-[var(--rp-danger-border)] bg-[var(--rp-danger-soft)] py-8 text-center text-sm font-medium text-[var(--rp-danger)]"
            >
              Could not load profile posts.
            </div>
          )}
          {!isLoading && !isError && visiblePosts.length === 0 && (
            <div className="flex flex-col items-center justify-center py-14 text-center">
              <span className="mb-3 flex size-14 items-center justify-center rounded-2xl bg-[var(--rp-surface-2)] text-2xl text-[var(--rp-text-subtle)]">
                <FaRegNewspaper aria-hidden="true" />
              </span>
              <p className="text-base font-bold text-[var(--rp-text)]">
                {activeTab === 'posts' ? 'No posts yet' : 'No saved posts'}
              </p>
              <p className="mt-1 text-sm text-[var(--rp-text-muted)]">
                {activeTab === 'posts'
                  ? 'Posts you create will appear here.'
                  : 'Posts you bookmark will appear here.'}
              </p>
            </div>
          )}
          {!isLoading && !isError && visiblePosts.length > 0 && (
            <div className="space-y-4">
              {visiblePosts.map((post) => (
                <CardPost key={post._id} post={post} />
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  )
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rp-surface-subtle flex min-w-[82px] flex-col items-center justify-center rounded-2xl px-3.5 py-2.5 text-center sm:min-w-[104px]">
      <strong className="font-display text-lg font-extrabold text-[var(--rp-text)] sm:text-xl">
        {value}
      </strong>
      <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--rp-text-muted)]">
        {label}
      </span>
    </div>
  )
}
