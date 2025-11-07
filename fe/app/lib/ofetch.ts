import { ofetch } from 'ofetch'

/**
 * Configured ofetch instance for API calls
 * Following INSTRUCTIONS.md pattern (line 69)
 * Provides baseURL, interceptors, and auth handling
 */
const config = useRuntimeConfig()

export const api = ofetch.create({
  baseURL: config.public.apiBase,

  async onRequest({ options }) {
    // Add any auth headers here if needed
    // const token = localStorage.getItem('token')
    // if (token) {
    //   options.headers = {
    //     ...options.headers,
    //     Authorization: `Bearer ${token}`,
    //   }
    // }
  },

  async onResponseError({ response }) {
    console.error('API Error:', response.status, response._data)
  },
})
