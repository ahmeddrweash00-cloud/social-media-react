import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { FaCheck, FaUserPlus } from 'react-icons/fa'
import axiosInstance from '../Register/AxiosInstance'
import { getApiErrorMessage } from '../Post/post'

interface FollowButtonProps {
  userId: string
  initialFollowing?: boolean
  compact?: boolean
}

export default function FollowButton({
  userId,
  initialFollowing = false,
  compact = false,
}: FollowButtonProps) {
  const queryClient = useQueryClient()
  const [isFollowing, setIsFollowing] = useState(initialFollowing)
  const { mutate, isPending } = useMutation({
    mutationFn: () => axiosInstance.put(`/users/${userId}/follow`),
    onSuccess: () => {
      setIsFollowing((following) => !following)
      void queryClient.invalidateQueries({ queryKey: ['posts'] })
      toast.success(isFollowing ? 'You unfollowed this user.' : 'You are now following this user.')
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Could not update follow status. Please try again.'))
    },
  })

  return (
    <button
      type="button"
      onClick={() => mutate()}
      disabled={isPending}
      aria-pressed={isFollowing}
      className={`shrink-0 rounded-full font-semibold transition disabled:opacity-60 ${
        isFollowing ? 'rp-btn-secondary' : 'rp-btn-soft'
      } ${compact ? 'px-3 py-1.5 text-[11px]' : 'px-4 py-2 text-xs'}`}
    >
      {isFollowing ? (
        <FaCheck aria-hidden="true" className="text-[10px]" />
      ) : (
        <FaUserPlus aria-hidden="true" className="text-[10px]" />
      )}
      {isPending ? '...' : isFollowing ? 'Following' : 'Follow'}
    </button>
  )
}
