<script setup lang="ts">
import { WARNA } from '#shared/portfolio'

const slug = useRoute().params.slug
const found = ANGGOTA.find(a => a.slug === slug)
if (!found) throw createError({ statusCode: 404, fatal: true })

const p = found
const warna = WARNA[p.warna]
useSeoMeta({ title: `${p.name}, ${p.role}`, description: p.bio.slice(0, 160), ogTitle: p.name, ogDescription: p.bio.slice(0, 160) })

const scatter = ref(0)
const onScroll = () => { scatter.value = Math.min(1, Math.max(0, scrollY / innerHeight - 0.1)) }
onMounted(() => { onScroll(); addEventListener('scroll', onScroll, { passive: true }) })
onBeforeUnmount(() => removeEventListener('scroll', onScroll))
</script>

<template>
  <main :style="{ '--bg': warna.bg }">
    <PortofolioKepala tag="h1" class="kepala" :data="p" :scatter="scatter" />

    <section class="tentang">
      <FotoAnggota :data="p" />
      <p>{{ p.bio }}</p>
    </section>

    <section v-if="p.projects.length" class="proyek">
      <h2>Proyek</h2>
      <article v-for="(k, i) in p.projects" :key="i" :class="{ tanpa: !k.image }">
        <img v-if="k.image" :src="k.image" :alt="`Tampilan ${k.title}`" loading="lazy">
        <h3>{{ k.title }}</h3>
        <div>
          <p>{{ k.description }}</p>
          <a v-if="k.url" :href="k.url" target="_blank" rel="noopener">Buka {{ k.title }}</a>
        </div>
      </article>
    </section>

    <section v-if="p.experience.length" class="pengalaman">
      <h2>Pengalaman</h2>
      <ul>
        <li v-for="(e, i) in p.experience" :key="i">
          <span>{{ e.period }}</span>
          <div>
            <h3>{{ e.role }}</h3>
            <p v-if="e.place">{{ e.place }}</p>
            <p v-if="e.description">{{ e.description }}</p>
          </div>
        </li>
      </ul>
    </section>

    <footer>
      <template v-if="p.email || p.links.length">
        <h2>Hubungi {{ p.name.split(' ')[0] }}</h2>
        <a v-if="p.email" class="surel" :href="`mailto:${p.email}`">{{ p.email }}</a>
        <ul>
          <li v-for="l in p.links" :key="l.url"><a :href="l.url" target="_blank" rel="noopener">{{ l.label }}</a></li>
        </ul>
      </template>
      <NuxtLink to="/#anggota" class="tombol">Lihat anggota lain</NuxtLink>
    </footer>
  </main>
</template>

<style scoped>
main { background: var(--kertas); }
.kepala { height: 100svh; }
section { padding: clamp(72px, 10vw, 150px) var(--tepi) 0; }
h2 { font-size: clamp(2.2rem, 4.4vw, 4.4rem); }
h3 { font-size: clamp(1.5rem, 2.2vw, 2.2rem); font-weight: 650; line-height: 1.1; letter-spacing: -0.02em; }

.tentang { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: clamp(28px, 6vw, 100px); align-items: end; }
.tentang p { font-size: clamp(1.3rem, 2.1vw, 1.9rem); line-height: 1.35; max-width: 34ch; white-space: pre-line; }

article { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 20px clamp(28px, 6vw, 100px); padding: clamp(28px, 3.4vw, 52px) 0; border-top: 2px solid var(--tinta); }
.proyek h2, .pengalaman h2 { margin-bottom: clamp(32px, 4vw, 64px); }
article img { grid-column: 1 / -1; width: 100%; margin-bottom: 12px; }
article div { display: grid; gap: 16px; justify-items: start; }
article p { white-space: pre-line; max-width: 58ch; }
article a { font-weight: 600; }

.pengalaman { padding-bottom: clamp(72px, 10vw, 150px); }
.pengalaman li { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 4px clamp(28px, 6vw, 100px); padding: 24px 0; border-top: 2px solid var(--tinta); }
.pengalaman p { margin-top: 8px; max-width: 58ch; white-space: pre-line; }

footer { background: var(--bg); padding: clamp(64px, 10vw, 140px) var(--tepi); display: grid; gap: 28px; justify-items: start; }
.surel { font-size: clamp(1.4rem, 3vw, 2.6rem); font-weight: 700; letter-spacing: -0.03em; overflow-wrap: anywhere; }
footer ul { display: flex; flex-wrap: wrap; gap: 8px 28px; font-size: 1.2rem; font-weight: 600; }

@media (max-width: 760px) {
  .tentang, article, .pengalaman li { grid-template-columns: minmax(0, 1fr); }
}
</style>
