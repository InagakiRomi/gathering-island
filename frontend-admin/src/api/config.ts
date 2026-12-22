import { client } from './generated/client.gen'

client.setConfig({
  baseURL: import.meta.env.VITE_API_BASE_URL,
})

client.instance.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken')

  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`)
  }

  return config
})
