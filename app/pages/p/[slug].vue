<script setup lang="ts">
import { WARNA } from '#shared/portfolio'

const slug = useRoute().params.slug as string
const { data, error } = await useFetch(`/api/p/${encodeURIComponent(slug)}`)
if (error.value || !data.value) throw createError({ statusCode: error.value?.statusCode ?? 404, fatal: true })

const p = data.value
const warna = WARNA[p.warna]
const cover = p.projects.find(x => x.image)?.image
const origin = useRequestURL().origin
useSeoMeta({
  title: p.role ? `${p.name}, ${p.role}` : p.name,
  description: p.bio.slice(0, 160),
  ogTitle: p.name,
  ogDescription: p.bio.slice(0, 160),
  ogImage: cover && origin + cover,
})

const scatter = ref(0)
const onScroll = () => { scatter.value = Math.min(1, Math.max(0, scrollY / innerHeight - 0.1)) }
onMounted(() => { onScroll(); addEventListener('scroll', onScroll, { passive: true }) })
onBeforeUnmount(() => removeEventListener('scroll', onScroll))
</script>

<template>
  <main :style="{ '--bg': warna.bg, '--ink': warna.ink }">
    <header>
      <RupaObjek side :shape="p.rupa" :ink="warna.ink" :scatter="scatter" />
      <div class="judul">
        <h1>{{ p.name }}</h1>
        <p v-if="p.role">{{ p.role }}</p>
      </div>
    </header>

    <p v-if="p.bio" class="bio">{{ p.bio }}</p>

    <article v-for="(k, i) in p.projects" :key="i" :class="{ tanpa: !k.image }">
      <img v-if="k.image" :src="k.image" :alt="k.title" :loading="i ? 'lazy' : 'eager'">
      <div>
        <h2>{{ k.title }}</h2>
        <p v-if="k.description">{{ k.description }}</p>
        <a v-if="k.url" :href="k.url" target="_blank" rel="noopener">Buka karya ini</a>
      </div>
    </article>

    <footer v-if="p.email || p.links.length">
      <h2>Hubungi {{ p.name.split(' ')[0] }}</h2>
      <a v-if="p.email" class="surel" :href="`mailto:${p.email}`">{{ p.email }}</a>
      <ul v-if="p.links.length">
        <li v-for="l in p.links" :key="l.url"><a :href="l.url" target="_blank" rel="noopener">{{ l.label || l.url }}</a></li>
      </ul>
    </footer>
    <p class="asal"><NuxtLink to="/">Dibuat dengan Rupa</NuxtLink></p>
  </main>
</template>

<style scoped>
main { background: #fff; }
header { position: relative; height: 100svh; background: var(--bg); overflow: hidden; }
.judul { position: relative; height: 100%; padding: var(--tepi); display: flex; flex-direction: column; justify-content: center; gap: 20px; }
h1 { font-size: clamp(3rem, 8.6vw, 9rem); font-stretch: 100%; max-width: 8ch; overflow-wrap: anywhere; }
.judul p { font-size: 1.3rem; max-width: 26ch; }
.bio { padding: clamp(72px, 12vw, 160px) var(--tepi); max-width: calc(44ch + 2 * var(--tepi)); font-size: clamp(1.4rem, 2.5vw, 2.1rem); line-height: 1.35; white-space: pre-line; }

article { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); gap: clamp(20px, 3vw, 48px); align-items: end; padding: 0 var(--tepi) clamp(64px, 9vw, 130px) 0; }
article img { width: 100%; }
article.tanpa { grid-template-columns: 1fr; padding-left: var(--tepi); }
article div { display: grid; gap: 12px; justify-items: start; }
article h2 { font-size: clamp(1.7rem, 3vw, 2.8rem); }
article p { white-space: pre-line; max-width: 60ch; }
article a { font-weight: 600; }

footer { background: var(--bg); padding: clamp(64px, 10vw, 140px) var(--tepi); display: grid; gap: 24px; justify-items: start; }
footer h2 { font-size: 1.5rem; }
.surel { font-size: clamp(1.5rem, 5vw, 4.4rem); font-weight: 700; letter-spacing: -0.03em; line-height: 1.1; overflow-wrap: anywhere; }
footer ul { display: flex; flex-wrap: wrap; gap: 8px 28px; font-weight: 600; }
.asal { padding: 24px var(--tepi); font-size: 0.9rem; }

@media (max-width: 760px), (max-aspect-ratio: 95/100) {
  .judul { justify-content: flex-end; }
  article { grid-template-columns: 1fr; padding-right: 0; }
  article div { padding: 0 var(--tepi); }
  article.tanpa div { padding-left: 0; }
}
</style>
