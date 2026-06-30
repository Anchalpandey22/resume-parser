import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const api = axios.create({ baseURL: BASE_URL })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('talenta-access')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

let isRefreshing = false
let queue = []

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const { config, response } = error
    if (response?.status !== 401 || config._retried) {
      return Promise.reject(error)
    }
    const refreshToken = localStorage.getItem('talenta-refresh')
    if (!refreshToken) return Promise.reject(error)

    config._retried = true
    if (isRefreshing) {
      return new Promise((resolve, reject) => queue.push({ resolve, reject, config }))
    }
    isRefreshing = true
    try {
      const { data } = await axios.post(`${BASE_URL}/auth/refresh`, null, {
        headers: { Authorization: `Bearer ${refreshToken}` },
      })
      localStorage.setItem('talenta-access', data.access_token)
      queue.forEach((p) => p.resolve(api(p.config)))
      queue = []
      config.headers.Authorization = `Bearer ${data.access_token}`
      return api(config)
    } catch (refreshErr) {
      queue.forEach((p) => p.reject(refreshErr))
      queue = []
      localStorage.removeItem('talenta-access')
      localStorage.removeItem('talenta-refresh')
      localStorage.removeItem('talenta-user')
      window.location.href = '/login'
      return Promise.reject(refreshErr)
    } finally {
      isRefreshing = false
    }
  },
)

export default api
