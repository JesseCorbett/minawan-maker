// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  ssr: false,
  compatibilityDate: '2024-04-03',
  devtools: {
    enabled: true,

    timeline: {
      enabled: true
    }
  },

  modules: ['@nuxtjs/google-fonts'],

  app: {
    head: {
      title: 'Make a Minawan!!',
      script: [{ src: '/jscolor.min.js' }],
      link: [{ rel: 'icon', type: 'image/png', href: '/orby.png' }],
      meta: [
        { property: 'og:title', content: 'Minawan.me' },
        { property: 'og:image', content: '/minawan.png' },
        { property: 'og:description', content: 'Make and share your own custom Minasona!' },
        { name: 'description', content: 'Make and share your own custom Minasona!' }
      ]
    }
  },

  googleFonts: {
    families: {
      DynaPuff: [400, 500, 600, 700]
    }
  },

  runtimeConfig: {
    public: {
      cardbugsApiUrl: process.env.CARDBUGS_API_URL || 'https://mascot.mounthoodsoftware.club'
    }
  }
});