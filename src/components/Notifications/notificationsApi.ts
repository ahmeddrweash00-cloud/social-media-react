import axiosInstance from '../Register/AxiosInstance'

export interface NotificationItem {
  _id?: string
  id?: string
  message?: string
  type?: string
  createdAt: string
  isRead?: boolean
  read?: boolean
  user?: {
    _id?: string
    name: string
    photo?: string
  }
  sender?: {
    _id?: string
    name: string
    photo?: string
  }
  notificationCreator?: {
    _id?: string
    name: string
    photo?: string
  }
  actor?: {
    _id?: string
    name: string
    photo?: string
  }
  content?: string
  comment?: {
    content?: string
  }
  post?: {
    body?: string
    content?: string
  }
}

interface NotificationsResponse {
  data?: {
    notifications?: NotificationItem[]
  }
  notifications?: NotificationItem[]
}

export async function getNotifications(): Promise<NotificationItem[]> {
  const { data } = await axiosInstance.get<NotificationsResponse>('/notifications', {
    params: { unread: false, page: 1, limit: 10 },
  })
  const notifications = data?.data?.notifications ?? data?.notifications

  if (!Array.isArray(notifications)) {
    throw new Error('The notifications response does not contain a notifications array.')
  }

  return notifications
}

export async function getUnreadCount(): Promise<number | null> {
  const { data } = await axiosInstance.get<unknown>('/notifications/unread-count')

  if (data === undefined || data === null || data === '') return null
  if (typeof data === 'number' && Number.isFinite(data)) return data

  if (typeof data === 'object') {
    const body = data as Record<string, unknown>
    const nested = typeof body.data === 'object' && body.data !== null
      ? body.data as Record<string, unknown>
      : undefined
    const count = body.unreadCount ?? body.count ?? nested?.unreadCount ?? nested?.count
    if (typeof count === 'number' && Number.isFinite(count)) return count
  }

  throw new Error('The unread-count response does not contain a numeric count.')
}

export function markNotificationAsRead(notificationId: string) {
  return axiosInstance.patch(`/notifications/${notificationId}/read`)
}

export function markAllNotificationsAsRead() {
  return axiosInstance.patch('/notifications/read-all')
}
