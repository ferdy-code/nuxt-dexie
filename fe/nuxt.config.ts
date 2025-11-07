// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  devtools: { enabled: true },
  ssr: false,
  devServer: {
    port: 3003
  },
  modules: ['@nuxt/ui'],

  future: {
    compatibilityVersion: 4,
  },

  ui: {
    fonts: true,
    colorMode: true,
  },

  css: ['~/assets/css/tailwind.css'],

  postcss: {
    plugins: {
      '@tailwindcss/postcss': {},
    },
  },

  imports: {
    dirs: [
      'composables',
      'features/*/composables'
    ]
  },

  app: {
    head: {
      title: 'Patient Management System',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Offline-first patient management system' }
      ]
    }
  },

  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || 'http://localhost:4000'
    }
  },

  compatibilityDate: '2024-11-03'
})
