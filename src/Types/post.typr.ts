export interface User {
  _id: string
  name: string
  username: string
  photo: string
  isFollowing?: boolean
  followersCount?: number
}

export type CommentCreator = User

export interface TopComment {
  _id: string
  content: string
  image?: string
  commentCreator: User
  createdAt?: string | null
  parentComment: TopComment | string | null
  postId: string
  likes: unknown[]
  repliesCount?: number
  id: string
}

export interface Root {
  _id: string
  content: string
  image: string
  commentCreator: CommentCreator
  post: string
  parentComment: Root | string | null
  likes: unknown[]
  createdAt: string
  repliesCount: number
}

export interface PostType {
  _id: string
  image: string
  body: string
  privacy: string
  user: User
  sharedPost: PostType | string | null
  likes: unknown[]
  createdAt?: string | null
  commentsCount: number
  topComment: TopComment | null
  sharesCount: number
  likesCount: number
  isShare: boolean
  id: string
  bookmarked: boolean
}
