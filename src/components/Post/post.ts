import axiosInstance from '../Register/AxiosInstance'
import { isAxiosError } from 'axios'
import type { PostType, TopComment, User } from '../../Types/post.typr'

interface PostsResponse {
  data?: {
    posts?: PostType[]
  }
}

interface CommentsResponse {
  data?: {
    comments?: TopComment[]
  }
}

interface RepliesResponse {
  data?: {
    replies?: TopComment[]
    comments?: TopComment[]
  }
  replies?: TopComment[]
}

export async function getPosts(): Promise<PostType[]> {
  const { data } = await axiosInstance.get<PostsResponse>('/posts')
  if (!Array.isArray(data?.data?.posts)) {
    throw new Error('The posts response does not contain a posts array.')
  }
  return data.data.posts
}

export async function getPostComments(postId: string, limit: number): Promise<TopComment[]> {
  const { data } = await axiosInstance.get<CommentsResponse>(`/posts/${postId}/comments`, {
    params: { page: 1, limit },
  })
  if (!Array.isArray(data?.data?.comments)) {
    throw new Error('The comments response does not contain a comments array.')
  }
  return data.data.comments
}

export async function getCommentReplies(
  postId: string,
  commentId: string,
  limit: number,
): Promise<TopComment[]> {
  const { data } = await axiosInstance.get<RepliesResponse>(
    `/posts/${postId}/comments/${commentId}/replies`,
    { params: { page: 1, limit } },
  )
  const replies = data?.data?.replies ?? data?.data?.comments ?? data?.replies
  if (!Array.isArray(replies)) {
    throw new Error('The replies response does not contain a replies array.')
  }
  return replies
}

export function getApiErrorMessage(error: unknown, fallback: string) {
  if (isAxiosError<{ message?: unknown }>(error)) {
    const message = error.response?.data?.message
    if (typeof message === 'string' && message.trim()) return message
    if (error.response) return `${fallback} (HTTP ${error.response.status}).`
    if (error.code === 'ECONNABORTED') return 'The request timed out. Please try again.'
    return error.message || fallback
  }
  return error instanceof Error ? error.message : fallback
}

export function createPost(formData: FormData) {
  return axiosInstance.post('/posts', formData)
}

export function isPublicPost(post: PostType) {
  return post.privacy?.trim().toLowerCase() === 'public'
}

export function privacyLabel(privacy: string) {
  const value = privacy.trim().toLowerCase().replace(/[\s_-]/g, '')
  if (value === 'private' || value === 'onlyme') return 'Only me'
  if (value === 'followers' || value === 'following') return 'Followers'
  return privacy
}

export function getUsersFromPosts(posts: PostType[]): User[] {
  const users = new Map<string, User>()
  const addUser = (user?: User) => {
    if (user?._id) users.set(user._id, user)
  }

  for (const post of posts) {
    addUser(post.user)
    addUser(post.topComment?.commentCreator)
    if (typeof post.sharedPost === 'object' && post.sharedPost) {
      addUser(post.sharedPost.user)
    }
  }
  return Array.from(users.values())
}
