export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  css: ['@fontsource-variable/mona-sans/wdth.css', '~/assets/main.css'],
  // Pages cross-fade, and a project picture grows from its card into the detail page. Off with reduced motion.
  experimental: { viewTransition: true },
  app: {
    head: {
      htmlAttrs: { lang: 'id' },
      title: 'Rupa: portofolio kelompok',
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/icon.svg' }],
    },
  },
})
