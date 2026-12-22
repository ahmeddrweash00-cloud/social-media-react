import axios from 'axios'

const axiosInstance = axios.create({
  baseURL: 'https://route-posts.routemisr.com/',
  // headers: {
  //   'Content-Type': 'application/json',
  // },
  timeout: 10000,
})

axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('userToken')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  }
)

axiosInstance.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (import.meta.env.DEV && axios.isAxiosError(error)) {
      const method = error.config?.method?.toUpperCase() ?? 'UNKNOWN'
      const url = error.config?.url ?? 'unknown endpoint'
      const status = error.response ? `HTTP ${error.response.status}` : 'network/timeout'
      const responseMessage = error.response?.data as { message?: unknown } | undefined
      const reason = typeof responseMessage?.message === 'string'
        ? responseMessage.message
        : error.message
      console.error(`[API] ${method} ${url} failed (${status}): ${reason}`)
    }

    return Promise.reject(error)
  },
)

export default axiosInstance