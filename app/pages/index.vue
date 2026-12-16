<script setup lang="ts">
import { RUPA, RUPA_LABEL, LIMITS, type Rupa } from '#shared/portfolio'
import { LOOK, SCENES } from '~/rupa/scenes'
import type { StageState, View } from '~/rupa/stage'

useSeoMeta({
  title: 'Rupa: bikin website portofoliomu sendiri',
  description: 'Alat pembuat portofolio online. Unggah karyamu, pilih gaya 3D-nya, lalu bagikan satu tautan. Tanpa kode.',
})

// Real pages rendered by Rupa; the screenshots come from `npm run tangkap`.
const CONTOH = [
  { slug: 'contoh', nama: 'Laras Wening', peran: 'Desainer produk' },
  { slug: 'contoh-fotografer', nama: 'Bagas Pratama', peran: 'Fotografer dokumenter' },
  { slug: 'contoh-ilustrator', nama: 'Nadia Sari', peran: 'Ilustrator buku dan poster' },
]
const art = ['perahu', 'harimau', 'bangku', 'atap', 'lampu', 'sawah', 'mangga', 'cangkir', 'gerobak'].map(n => `/contoh/kecil/${n}.webp`)
const page = { image: '/contoh/halaman/layar.webp', title: 'Portofolio Laras Wening' }

const draft = useDraft()
const sections = useTemplateRef('sections')
const progress = ref(0)
const active = computed(() => Math.round(progress.value))

// Each section stays pinned for a while, then the object travels during the one screen it takes to leave.
function measure() {
  const els = sections.value
  if (!els?.length) return
  const y = scrollY
  let p = 0
  for (let i = 0; i < els.length - 1; i++) {
    const end = els[i + 1]!.offsetTop
    p += Math.min(1, Math.max(0, (y - (end - innerHeight)) / innerHeight))
  }
  progress.value = p
}
onMounted(() => {
  measure()
  addEventListener('scroll', measure, { passive: true })
  addEventListener('resize', measure)
})
onBeforeUnmount(() => {
  removeEventListener('scroll', measure)
  removeEventListener('resize', measure)
})

// The wall rewrites itself when typing pauses, not on every key.
const wallText = ref(draft.value.name.trim() || 'Namamu')
let typing: ReturnType<typeof setTimeout> | undefined
watch(() => draft.value.name, (n) => {
  clearTimeout(typing)
  typing = setTimeout(() => { wallText.value = n.trim() || 'Namamu' }, 280)
})

const view = (i: number): View => {
  const s = SCENES[i]!
  return s.id === 'pilih' ? { ...s, shape: draft.value.rupa, ...LOOK[draft.value.rupa] } : s
}
function read(): StageState {
  const i = Math.min(Math.floor(progress.value), SCENES.length - 2)
  return { from: view(i), to: view(i + 1), t: progress.value - i, text: wallText.value, art, page }
}

let paper: HTMLAudioElement | undefined
const sound = ref(false)
function rustle() {
  if (!sound.value || !paper) return
  paper.currentTime = 0
  paper.playbackRate = 0.9 + Math.random() * 0.25
  paper.play().catch(() => {})
}
function toggleSound() {
  sound.value = !sound.value
  if (!paper) {
    paper = new Audio('/suara/kertas.mp3')
    paper.volume = 0.4
  }
  if (sound.value) rustle()
  else paper.pause()
}
watch(active, rustle)

function choose(r: Rupa) {
  draft.value.rupa = r
  rustle()
}
// The wordmark's letter width follows the object.
const stretch = computed(() => [112, 75, 88, 100, 112, 125][active.value])
</script>

<template>
  <div class="halaman">
    <div class="panggung"><RupaKanvas :read="read" /></div>

    <header :class="{ ramai: SCENES[active]!.id === 'tercecer' }">
      <NuxtLink to="/" class="merek" :style="{ fontStretch: `${stretch}%` }">Rupa</NuxtLink>
      <nav>
        <button type="button" class="polos" :aria-pressed="sound" @click="toggleSound">Suara {{ sound ? 'nyala' : 'mati' }}</button>
        <a href="#contoh" class="ke-contoh">Contoh</a>
        <NuxtLink to="/masuk">Masuk</NuxtLink>
      </nav>
    </header>

    <main>
      <template v-for="(s, i) in SCENES" :key="s.id">
      <section v-if="s.id === 'nama'" id="contoh" class="contoh">
        <div class="pembuka">
          <h2>Begini hasil jadinya.</h2>
          <p>Tiga halaman ini tampil persis seperti portofolio yang nanti kamu terbitkan. Orang dan karyanya rekaan, halamannya bisa kamu buka.</p>
        </div>
        <ul>
          <li v-for="c in CONTOH" :key="c.slug">
            <NuxtLink :to="`/p/${c.slug}`">
              <span class="jendela"><img :src="`/contoh/halaman/${c.slug}.webp`" :alt="`Halaman portofolio ${c.nama}`" loading="lazy"></span>
              <strong>{{ c.nama }}</strong>
              <span>{{ c.peran }}</span>
            </NuxtLink>
          </li>
        </ul>
      </section>

      <section :id="s.id" ref="sections" class="adegan">
        <div class="isi">
          <component :is="i ? 'h2' : 'h1'">{{ s.title }}</component>
          <p>{{ s.body }}</p>

          <div v-if="s.id === 'mekar'" class="aksi">
            <NuxtLink to="/masuk?baru" class="tombol">Buat portofolio</NuxtLink>
            <a href="#contoh" class="tombol tombol-garis">Lihat contoh hasil</a>
          </div>

          <div v-else-if="s.id === 'bagikan'" class="aksi">
            <NuxtLink to="/p/contoh" class="tombol tombol-garis">Buka portofolio ini</NuxtLink>
          </div>

          <div v-else-if="s.id === 'pilih'" class="aksi" role="group" aria-label="Rupa portofolio">
            <button
              v-for="r in RUPA" :key="r" type="button" class="tombol tombol-garis"
              :aria-pressed="draft.rupa === r" @click="choose(r)"
            >{{ RUPA_LABEL[r] }}</button>
          </div>

          <form v-else-if="s.id === 'nama'" class="nama" @submit.prevent="navigateTo('/masuk?baru')">
            <label class="isian">
              Nama
              <input v-model="draft.name" type="text" autocomplete="name" :maxlength="LIMITS.name">
            </label>
            <button class="tombol">Buat portofolio ini</button>
          </form>
        </div>
      </section>
      </template>
    </main>
  </div>
</template>

<style scoped>
.panggung { position: fixed; inset: 0; background: var(--latar); }
header {
  position: fixed; inset: 0 0 auto; z-index: 2; padding: 20px var(--tepi);
  display: flex; justify-content: space-between; align-items: center;
}
.merek { font-size: 1.7rem; font-weight: 800; letter-spacing: -0.03em; text-decoration: none; transition: font-stretch 0.7s cubic-bezier(0.2, 0.8, 0.2, 1); }
nav { display: flex; gap: 24px; align-items: center; font-weight: 600; }
nav a { text-decoration: none; padding: 10px 0; }
nav a:hover, .polos:hover { text-decoration: underline; }
.polos { background: none; border: 0; padding: 10px 0; font-weight: 600; cursor: pointer; text-underline-offset: 0.2em; }

/* Photos fly behind the words in this scene, so the words get paper of their own. */
.ramai :is(.merek, nav) { background: var(--kertas); outline: 10px solid var(--kertas); }

main { position: relative; z-index: 1; }
.adegan { min-height: 160svh; }
.adegan:last-child { min-height: 100svh; }
.isi {
  position: sticky; top: 0; height: 100svh; padding: 96px var(--tepi);
  display: flex; flex-direction: column; justify-content: center; align-items: flex-start; gap: 24px;
}
h1, h2 { font-size: clamp(2.8rem, min(6vw, 11svh), 6.4rem); max-width: 9ch; }
.isi p { font-size: 1.22rem; max-width: 34ch; }
.aksi { display: flex; flex-wrap: wrap; gap: 12px; max-width: 600px; margin-top: 8px; }

#mekar h1 { font-stretch: 112%; }
#tercecer .isi { gap: 0; }
#tercecer h2 { font-stretch: 75%; max-width: 12ch; }
#tercecer :is(h2, p) { background: var(--kertas); padding: 18px 24px; }
#kumpul .isi { align-items: flex-start; padding-left: 52%; }
#kumpul h2 { font-stretch: 88%; }

#bagikan .isi { max-width: 52%; }

.contoh { background: var(--kertas); padding: clamp(80px, 11vw, 170px) var(--tepi) clamp(110px, 13vw, 200px); display: grid; gap: clamp(40px, 5vw, 72px); }
.pembuka { display: grid; gap: 20px; }
.contoh h2 { max-width: none; }
.pembuka p { font-size: 1.22rem; max-width: 52ch; }
.contoh ul { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: clamp(20px, 3vw, 48px); align-items: start; }
.contoh li:nth-child(2) { margin-top: clamp(0px, 6vw, 96px); }
.contoh li:nth-child(3) { margin-top: clamp(0px, 3vw, 48px); }
.contoh a { display: grid; text-decoration: none; }
.contoh strong { font-size: 1.35rem; margin-top: 16px; }
.contoh a:hover strong { text-decoration: underline; }
.jendela { display: block; aspect-ratio: 4 / 5; border: 2px solid var(--tinta); overflow: hidden; }
/* Hovering scrolls through the whole page inside its window. */
.jendela img { width: 100%; height: 100%; object-fit: cover; object-position: top; transition: object-position 4s cubic-bezier(0.4, 0, 0.3, 1); }
.contoh a:is(:hover, :focus-visible) img { object-position: bottom; }

#nama .isi { justify-content: flex-end; padding-bottom: clamp(28px, 6svh, 64px); gap: 14px; }
#nama h2 { font-size: clamp(2.4rem, 4.6vw, 4.6rem); max-width: none; font-stretch: 112%; }
#nama p { max-width: none; }
.nama { display: flex; align-items: flex-end; gap: 12px; width: min(100%, 620px); }
.nama label { flex: 1; }
.nama input { min-height: 52px; }

/* Tall screens: the object takes the top half, the words the bottom half. */
@media (max-aspect-ratio: 95/100) {
  .isi, #kumpul .isi { justify-content: flex-end; padding: 88px var(--tepi) 40px; gap: 16px; }
  h1, h2 { font-size: clamp(2.2rem, min(10vw, 5svh), 6rem); }
  #mekar h1 { max-width: 14ch; font-stretch: 100%; }
  #tercecer .isi { justify-content: center; gap: 0; }
  .isi p { font-size: 1.08rem; }
  .ke-contoh { display: none; }
  #bagikan .isi { max-width: none; }
  .contoh ul { grid-template-columns: 1fr; gap: 56px; }
  .contoh li:nth-child(n) { margin-top: 0; }
}
@media (max-width: 520px) {
  .nama { flex-direction: column; align-items: stretch; }
}
</style>
