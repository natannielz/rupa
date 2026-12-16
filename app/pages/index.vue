<script setup lang="ts">
import { RUPA, RUPA_LABEL, LIMITS, type Rupa } from '#shared/portfolio'
import { LOOK, SCENES } from '~/rupa/scenes'
import type { StageState, View } from '~/rupa/stage'

useSeoMeta({
  title: 'Rupa: buat portofolio dengan objek 3D pilihanmu',
  description: 'Buat portofolio satu halaman yang dibuka oleh objek 3D pilihanmu. Tanpa kode.',
})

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
  return { from: view(i), to: view(i + 1), t: progress.value - i, text: wallText.value }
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
const stretch = computed(() => [112, 75, 88, 100, 125][active.value])
</script>

<template>
  <div class="halaman">
    <div class="panggung"><RupaKanvas :read="read" /></div>

    <header>
      <NuxtLink to="/" class="merek" :style="{ fontStretch: `${stretch}%` }">Rupa</NuxtLink>
      <nav>
        <button type="button" class="polos" :aria-pressed="sound" @click="toggleSound">Suara {{ sound ? 'nyala' : 'mati' }}</button>
        <NuxtLink to="/masuk">Masuk</NuxtLink>
      </nav>
    </header>

    <main>
      <section v-for="(s, i) in SCENES" :id="s.id" :key="s.id" ref="sections">
        <div class="isi">
          <component :is="i ? 'h2' : 'h1'">{{ s.title }}</component>
          <p>{{ s.body }}</p>

          <div v-if="s.id === 'mekar'" class="aksi">
            <NuxtLink to="/masuk?baru" class="tombol">Buat portofolio</NuxtLink>
            <NuxtLink to="/p/contoh" class="tombol tombol-garis">Lihat contoh</NuxtLink>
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

main { position: relative; z-index: 1; }
section { min-height: 160svh; }
section:last-child { min-height: 100svh; }
.isi {
  position: sticky; top: 0; height: 100svh; padding: 96px var(--tepi);
  display: flex; flex-direction: column; justify-content: center; align-items: flex-start; gap: 24px;
}
h1, h2 { font-size: clamp(3rem, 7.2vw, 7.4rem); max-width: 7.5ch; }
p { font-size: 1.22rem; max-width: 32ch; }
.aksi { display: flex; flex-wrap: wrap; gap: 12px; max-width: 600px; margin-top: 8px; }

#mekar h1 { font-stretch: 112%; }
#tercecer h2 { font-stretch: 75%; max-width: 9ch; }
#tersusun .isi { align-items: flex-start; padding-left: 52%; }
#tersusun h2 { font-stretch: 88%; }

#nama .isi { justify-content: flex-end; padding-bottom: clamp(28px, 6svh, 64px); gap: 14px; }
#nama h2 { font-size: clamp(2.4rem, 4.6vw, 4.6rem); max-width: none; font-stretch: 112%; }
#nama p { max-width: none; }
.nama { display: flex; align-items: flex-end; gap: 12px; width: min(100%, 620px); }
.nama label { flex: 1; }
.nama input { min-height: 52px; }

/* Tall screens: the object takes the top half, the words the bottom half. */
@media (max-aspect-ratio: 95/100) {
  .isi, #tersusun .isi { justify-content: flex-end; padding: 88px var(--tepi) 40px; gap: 16px; }
  h1, h2 { font-size: clamp(2.7rem, 12.5vw, 6rem); }
  #tercecer .isi { justify-content: center; }
  p { font-size: 1.08rem; }
}
@media (max-width: 520px) {
  .nama { flex-direction: column; align-items: stretch; }
}
</style>
