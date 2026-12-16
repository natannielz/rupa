export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  css: ['@fontsource-variable/mona-sans/wdth.css', '~/assets/main.css'],
  app: {
    head: {
      htmlAttrs: { lang: 'id' },
      title: 'Rupa: portofolio kelompok',
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/icon.svg' }],
    },
  },
})
