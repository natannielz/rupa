<script setup lang="ts">
import { RUPA, RUPA_LABEL, LIMITS, type Rupa } from '#shared/portfolio'
import { LOOK, SCENES } from '~/rupa/scenes'
import type { Letters, StageState, View } from '~/rupa/stage'

useSeoMeta({
  title: 'Rupa: bikin website portofoliomu sendiri',
  description: 'Alat pembuat portofolio online. Unggah karyamu, pilih tampilan pembukanya, lalu bagikan satu tautan. Tanpa kode.',
})
// The scenes are stacked by script; without it they simply follow each other.
useHead({ noscript: [{ innerHTML: '<style>.adegan{margin-top:0!important;height:auto!important}.adegan *{opacity:1!important;transform:none!important}</style>' }] })

// Real pages rendered by Rupa; the screenshots come from `npm run tangkap`.
const CONTOH = [
  { slug: 'contoh', nama: 'Laras Wening', peran: 'Desainer produk' },
  { slug: 'contoh-fotografer', nama: 'Bagas Pratama', peran: 'Fotografer dokumenter' },
  { slug: 'contoh-ilustrator', nama: 'Nadia Sari', peran: 'Ilustrator buku dan poster' },
]
const art = ['perahu', 'harimau', 'bangku', 'atap', 'lampu', 'sawah', 'mangga', 'cangkir', 'gerobak'].map(n => `/contoh/kecil/${n}.webp`)
const page = { image: '/contoh/halaman/layar.webp', title: 'Portofolio Laras Wening' }

const draft = useDraft()
const root = useTemplateRef('root')
const sections = useTemplateRef('sections')
const progress = ref(0)
const active = computed(() => Math.round(progress.value))
const LAST = SCENES.length - 1
/** Words with their place in the sentence (0-1), so they can turn up one after another. */
const kata = (s: string) => s.split(' ').map((t, i, all) => ({ t, w: all.length > 1 ? i / (all.length - 1) : 0 }))

// Scenes overlap: each one's words stay put while it arrives, rests and leaves. Scrolling only moves time.
interface Span { start: number, end: number }
let moves: Span[] = []
let rests: Span[] = []
let glyphs: Letters['glyphs'] = []
let type = { size: 0, weight: '700', color: '#000' }
const holds = SCENES.map(() => 0)
const share = ({ start, end }: Span, y: number) => (end > start ? Math.min(1, Math.max(0, (y - start) / (end - start))) : +(y >= end))

function measure() {
  const els = sections.value
  if (!els?.length) return
  const tall = els[0]!.querySelector<HTMLElement>('.isi')!.offsetHeight
  moves = els.slice(1).map((el) => {
    const overlaps = parseFloat(getComputedStyle(el).marginTop) < 0
    return overlaps ? { start: el.offsetTop, end: el.offsetTop + tall } : { start: el.offsetTop - tall, end: el.offsetTop }
  })
  const contoh = document.getElementById('contoh')!.offsetTop - tall
  rests = els.map((_, i) => ({ start: moves[i - 1]?.end ?? 0, end: Math.min(moves[i]?.start ?? Infinity, i < LAST ? contoh : 0) }))

  // The scattered headline is laid out by the browser; the 3D letters copy its positions.
  const h = document.querySelector<HTMLElement>('#tercecer h2')!
  const box = h.closest('.isi')!.getBoundingClientRect()
  const css = getComputedStyle(h)
  type = { size: parseFloat(css.fontSize), weight: css.fontWeight, color: getComputedStyle(root.value!).color }
  const node = h.firstChild!
  const range = document.createRange()
  glyphs = [...node.textContent!].flatMap((ch, i) => {
    if (!ch.trim()) return []
    range.setStart(node, i)
    range.setEnd(node, i + 1)
    const r = range.getBoundingClientRect()
    return [{ ch, x: r.left - box.left, y: (r.top + r.bottom) / 2 - box.top }]
  })
  apply()
}

// `y` trails the real scroll position a little, so wheel steps turn into one movement for words and sheets alike.
let y = 0
let last = 0
let frame = 0
let calm: MediaQueryList | undefined
function apply() {
  const ts = moves.map(m => share(m, y))
  progress.value = ts.reduce((a, b) => a + b, 0)
  sections.value!.forEach((el, i) => {
    const arrive = i ? ts[i - 1]! : 1
    const hold = holds[i] = share(rests[i]!, y)
    const read = i === 0 || i === LAST ? (arrive - 0.7) / 0.3 : (arrive + hold - 0.75) / 0.6
    el.style.setProperty('--in', arrive.toFixed(4))
    // The share scene is carried off by the samples below it, so its words do not leave by themselves.
    el.style.setProperty('--out', SCENES[i]!.id === 'bagikan' ? '0' : (ts[i] ?? 0).toFixed(4))
    el.style.setProperty('--baca', Math.min(1, Math.max(0, read)).toFixed(4))
  })
  const i = Math.min(Math.floor(progress.value), LAST - 1)
  const t = progress.value - i
  const k = t * t * (3 - 2 * t)
  const contoh = document.getElementById('contoh')!.getBoundingClientRect()
  root.value!.style.setProperty('--adegan', contoh.top < 40 && contoh.bottom > 40
    ? 'var(--kertas)'
    : `color-mix(in srgb-linear, ${SCENES[i + 1]!.bg} ${(k * 100).toFixed(1)}%, ${SCENES[i]!.bg})`)
}
function tick(now: number) {
  const dt = Math.min((now - last) / 1000, 0.1)
  last = now
  y += (scrollY - y) * (calm!.matches ? 1 : 1 - Math.exp(-9 * dt))
  if (Math.abs(scrollY - y) < 0.4) y = scrollY
  apply()
  frame = y === scrollY ? 0 : requestAnimationFrame(tick)
}
function onScroll() {
  if (frame) return
  last = performance.now()
  frame = requestAnimationFrame(tick)
}
// Tabbing to a button in a scene that is not showing brings that scene up.
function reveal(i: number) {
  if (i === active.value) return
  // After the browser's own focus scroll, which does not know the scenes are stacked.
  requestAnimationFrame(() => scrollTo({ top: (rests[i]!.start + Math.max(rests[i]!.start, rests[i]!.end)) / 2 }))
}
onMounted(() => {
  calm = matchMedia('(prefers-reduced-motion: reduce)')
  y = scrollY
  measure()
  document.fonts.ready.then(measure)
  addEventListener('scroll', onScroll, { passive: true })
  addEventListener('resize', measure)
  calm.addEventListener('change', measure)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  removeEventListener('scroll', onScroll)
  removeEventListener('resize', measure)
  calm?.removeEventListener('change', measure)
})

// The wall rewrites itself when typing pauses, not on every key.
const wallText = ref(draft.value.name.trim() || 'Namamu')
let typing: ReturnType<typeof setTimeout> | undefined
watch(() => draft.value.name, (n) => {
  clearTimeout(typing)
  typing = setTimeout(() => { wallText.value = n.trim() || 'Namamu' }, 280)
})

const view = (i: number, hold = 0): View => {
  const s = SCENES[i]!
  if (s.id === 'pilih') return { ...s, shape: draft.value.rupa, ...LOOK[draft.value.rupa] }
  // The screen arrives at an angle and turns to face the visitor.
  return s.id === 'bagikan' ? { ...s, yaw: s.yaw! * (1 - hold) } : s
}
/** True once the stage draws the scattered headline, so the HTML one can step back. */
const lepas = ref(false)
const CECER = SCENES.findIndex(s => s.id === 'tercecer')
function read(): StageState {
  const i = Math.min(Math.floor(progress.value), LAST - 1)
  const t = progress.value - i
  lepas.value = !calm!.matches && glyphs.length > 0
  const letters = lepas.value
    ? { ...type, glyphs, hold: holds[CECER]!, in: Math.min(1, Math.max(0, progress.value - CECER + 1)), out: Math.min(1, Math.max(0, progress.value - CECER)) }
    : undefined
  return { from: view(i, holds[i]), to: view(i + 1), t, hold: holds[i], text: wallText.value, art, page, letters }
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
  <div ref="root" class="halaman">
    <div class="panggung"><RupaKanvas :read="read" /></div>

    <header>
      <NuxtLink to="/" class="merek" :style="{ fontStretch: `${stretch}%` }">Rupa</NuxtLink>
      <nav>
        <Transition name="timbul"><NuxtLink v-if="active > 0 && active < LAST" to="/masuk?baru" class="tombol ajakan">Buat portofolio</NuxtLink></Transition>
        <button type="button" class="polos" :aria-pressed="sound" @click="toggleSound">Suara {{ sound ? 'nyala' : 'mati' }}</button>
        <a href="#contoh" class="ke-contoh">Contoh</a>
        <NuxtLink to="/masuk">Masuk</NuxtLink>
      </nav>
    </header>

    <main>
      <template v-for="(s, i) in SCENES" :key="s.id">
      <section v-if="s.id === 'nama'" id="contoh" class="contoh">
        <div class="pembuka">
          <h2><template v-for="k in kata('Begini hasil jadinya.')" :key="k.t"><span class="naik" :style="{ '--w': k.w }">{{ k.t }}</span>{{ ' ' }}</template></h2>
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

      <section :id="s.id" ref="sections" class="adegan" :class="{ aktif: active === i, lepas }" @focusin="reveal(i)">
        <div class="isi">
          <h2 v-if="s.id === 'tercecer'">{{ s.title }}</h2>
          <component :is="i ? 'h2' : 'h1'" v-else>
            <template v-for="(k, j) in kata(s.title)" :key="j"><span class="kata" :style="{ '--w': k.w }">{{ k.t }}</span>{{ ' ' }}</template>
          </component>

          <div class="rinci">
            <p v-if="s.body"><template v-for="(k, j) in kata(s.body)" :key="j"><span :style="{ '--w': k.w }">{{ k.t }}</span>{{ ' ' }}</template></p>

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
        </div>
      </section>
      </template>
    </main>
  </div>
</template>

<style scoped>
.halaman { --adegan: var(--latar); }
.panggung { position: fixed; inset: 0; background: var(--adegan); }
header {
  position: fixed; inset: 0 0 auto; z-index: 2; padding: 14px var(--tepi);
  display: flex; justify-content: space-between; align-items: center;
}
/* Frosted with the scene's own colour: invisible until a sheet passes behind it. */
header::before {
  content: ''; position: absolute; inset: 0 0 -16px; z-index: -1; pointer-events: none;
  background: color-mix(in srgb, var(--adegan) 62%, transparent); backdrop-filter: blur(14px);
  mask-image: linear-gradient(#000 60%, transparent);
}
.merek { font-size: 1.6rem; font-weight: 800; letter-spacing: -0.03em; text-decoration: none; transition: font-stretch 0.7s cubic-bezier(0.2, 0.8, 0.2, 1); }
nav { display: flex; gap: 28px; align-items: center; font-weight: 550; font-size: 0.95rem; }
nav a:not(.tombol) { text-decoration: none; padding: 10px 0; }
nav a:not(.tombol):hover, .polos:hover { text-decoration: underline; }
.ajakan { min-height: 42px; padding: 0 18px; }
.timbul-enter-active, .timbul-leave-active { transition: opacity 0.35s, background 0.2s, color 0.2s; }
.timbul-enter-from, .timbul-leave-to { opacity: 0; }
.polos { background: none; border: 0; padding: 10px 0; font-weight: inherit; cursor: pointer; text-underline-offset: 0.2em; }

main { position: relative; z-index: 1; }

/* One screen to arrive, a pause, one screen to leave. The next scene starts arriving as this one starts leaving. */
.adegan { --in: 0; --out: 0; --baca: 0; --jeda: 70svh; height: calc(300svh + var(--jeda)); margin-top: -200svh; pointer-events: none; }
.aktif .isi > * { pointer-events: auto; }
#mekar { --in: 1; --baca: 1; --jeda: 40svh; height: calc(200svh + var(--jeda)); margin-top: 0; }
#tercecer { --jeda: 170svh; }
#bagikan { --jeda: 90svh; height: calc(200svh + var(--jeda)); }
#nama { height: 100lvh; margin-top: 0; }

.isi {
  position: sticky; top: 0; height: 100svh; padding: 88px var(--tepi) clamp(28px, 5svh, 52px);
  display: flex; flex-direction: column; justify-content: center; gap: 22px;
}
.rinci { display: grid; gap: 26px; justify-items: start; }
h1, h2 { font-size: clamp(2.8rem, min(5.6vw, 10svh), 6.2rem); font-weight: 680; line-height: 1; letter-spacing: -0.035em; }
.isi p { font-size: clamp(1.2rem, 1.4vw, 1.7rem); max-width: 34ch; text-wrap: pretty; }
.aksi { display: flex; flex-wrap: wrap; gap: 12px; }

/* Each word is a sheet: it turns up off its bottom edge as the scene arrives and folds away as it leaves. */
.kata {
  --a: clamp(0, (var(--in) - 0.54 - var(--w) * 0.24) / 0.22, 1);
  --b: clamp(0, (var(--out) - var(--w) * 0.14) / 0.2, 1);
  display: inline-block; transform-origin: 50% 100%;
  opacity: calc(var(--a) * (1 - var(--b)));
  transform: perspective(7em) translateY(calc((1 - var(--a)) * 0.7em - var(--b) * 0.45em)) rotateX(calc((var(--a) - 1) * 82deg + var(--b) * 70deg));
}
.rinci { opacity: calc(clamp(0, (var(--in) - 0.66) / 0.18, 1) * (1 - clamp(0, var(--out) / 0.18, 1))); }
/* The sentence fills in at reading pace while the scene rests. */
.rinci p span { white-space: nowrap; opacity: calc(0.18 + 0.82 * clamp(0, (var(--baca) * 1.3 - var(--w)) / 0.3, 1)); }
/* First load: the headline opens together with the pile of paper. */
#mekar .kata { animation: buka 1s cubic-bezier(0.2, 0.75, 0.2, 1) backwards; animation-delay: calc(0.25s + var(--w) * 0.45s); }
#mekar .rinci { animation: muncul 0.9s ease-out 0.95s backwards; }
@keyframes buka { from { opacity: 0; transform: perspective(7em) translateY(0.7em) rotateX(-82deg); } }
@keyframes muncul { from { opacity: 0; } }

/* Object in the middle, words on the floor: statement left, detail right. */
#mekar .isi, #nama .isi { display: grid; align-content: end; align-items: end; gap: 24px 4vw; }
#mekar .isi { grid-template-columns: max-content minmax(0, 1fr); }
#mekar h1 { max-width: 9.8em; }
#mekar .rinci { justify-items: end; }
#mekar .aksi { justify-content: flex-end; }
#nama .isi { grid-template-columns: minmax(0, 1fr) minmax(280px, max(424px, 28vw)); }
/* One line across the floor; what it means and what to do next share the line under it. */
#bagikan .isi { justify-content: flex-end; gap: 26px; }
#bagikan .rinci { grid-template-columns: minmax(0, 1fr) auto; align-items: end; gap: 24px 8vw; }
#bagikan p { max-width: 52ch; }

#tercecer .isi { align-items: center; text-align: center; gap: 28px; }
#tercecer h2 { font-size: clamp(3rem, min(7.4vw, 14svh), 8.4rem); max-width: 16ch; line-height: 0.98; opacity: calc(clamp(0, (var(--in) - 0.6) / 0.25, 1) * (1 - clamp(0, var(--out) / 0.2, 1))); }
/* The stage draws these letters on the sheets; this one stays for screen readers and for selecting. */
#tercecer.lepas h2 { color: transparent; }
#tercecer .rinci { justify-items: center; }
#tercecer p { max-width: 44ch; }

#kumpul .isi { padding-left: 59%; }

#pilih .isi { align-items: center; text-align: center; justify-content: space-between; gap: 16px; }
#pilih h2 { font-size: clamp(2.6rem, min(4.8vw, 9svh), 5.4rem); }
#pilih .rinci { flex: 1; align-content: space-between; justify-items: center; }
#pilih p { max-width: 46ch; text-wrap: balance; }
#pilih .aksi { justify-content: center; gap: 0; }
#pilih .aksi .tombol + .tombol { margin-left: -2px; }

.contoh { position: relative; background: var(--kertas); padding: clamp(96px, 12vw, 190px) var(--tepi) clamp(120px, 14vw, 220px); display: grid; gap: clamp(48px, 6vw, 88px); }
.pembuka { display: grid; grid-template-columns: minmax(0, 1fr) minmax(280px, 400px); gap: 20px 8vw; align-items: end; }
.contoh h2 { max-width: 9ch; }
.naik { display: inline-block; transform-origin: 50% 100%; }
.pembuka p { font-size: clamp(1.1rem, 1.3vw, 1.5rem); }
.contoh ul { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: clamp(20px, 2.6vw, 40px); align-items: start; }
.contoh li:nth-child(1) { --geser: 60px; }
.contoh li:nth-child(2) { --geser: 190px; }
.contoh li:nth-child(3) { --geser: 120px; }
.contoh a { display: grid; text-decoration: none; }
.contoh strong { font-size: 1.25rem; font-weight: 650; margin-top: 18px; }
.contoh a:hover strong { text-decoration: underline; }
.jendela { display: block; aspect-ratio: 4 / 5; outline: 1px solid rgb(20 27 52 / 0.16); overflow: hidden; }
/* Hovering scrolls through the whole page inside its window. */
.jendela img { width: 100%; height: 100%; object-fit: cover; object-position: top; transition: object-position 4s cubic-bezier(0.4, 0, 0.3, 1); }
.contoh a:is(:hover, :focus-visible) img { object-position: bottom; }

/* Browsers without scroll timelines show this section at rest. */
@supports (animation-timeline: view()) {
  .naik { animation: buka linear backwards; animation-timeline: view(); animation-range: entry calc(20% + var(--w) * 60%) cover calc(22% + var(--w) * 8%); }
  .contoh li { animation: geser linear backwards; animation-timeline: view(); animation-range: entry 0% cover 45%; }
}
@keyframes geser { from { transform: translateY(var(--geser)); } }

#nama .isi { height: 100lvh; }
#nama h2 { max-width: 9ch; }
#nama .rinci { gap: 16px; }
#nama p { max-width: none; }
.nama { display: flex; align-items: flex-end; gap: 12px; width: min(100%, 620px); }
.nama label { flex: 1; }
.nama input { min-height: 52px; }

/* Tall screens: the object takes the top half, the words the bottom half. */
@media (max-aspect-ratio: 95/100) {
  #mekar .isi, #bagikan .isi, #nama .isi, #pilih .isi, #kumpul .isi { display: flex; align-items: flex-start; justify-content: flex-end; text-align: left; padding: 88px var(--tepi) 36px; gap: 16px; }
  .rinci { gap: 20px; }
  h1, h2, #pilih h2 { font-size: clamp(2.2rem, min(10.4vw, 5.4svh), 6rem); }
  #mekar .rinci { justify-items: start; }
  #mekar .aksi { justify-content: flex-start; }
  #bagikan .rinci { grid-template-columns: 1fr; gap: 20px; }
  #tercecer h2 { font-size: clamp(2.8rem, min(13.4vw, 7svh), 8rem); max-width: 11ch; }
  #tercecer .isi { gap: 20px; }
  .isi p { font-size: 1.08rem; }
  #pilih .rinci { flex: none; justify-items: start; }
  #pilih .aksi { justify-content: flex-start; gap: 8px; }
  #pilih .aksi .tombol { padding: 0 18px; min-height: 46px; }
  #pilih .aksi .tombol + .tombol { margin-left: 0; }
  .ke-contoh { display: none; }
  .pembuka, .contoh ul { grid-template-columns: 1fr; }
  .contoh ul { gap: 56px; }
  .contoh li:nth-child(n) { --geser: 60px; }
}
@media (max-width: 520px) {
  .ajakan { display: none; }
  .nama { flex-direction: column; align-items: stretch; }
}

/* Phones on their side: object right, words left, as the stage does at this height. */
@media (min-aspect-ratio: 95/100) and (max-height: 520px) {
  #mekar .isi, #bagikan .isi, #pilih .isi, .isi { padding-top: 64px; padding-bottom: 16px; gap: 10px; }
  #mekar .rinci { justify-items: start; }
  #bagikan .rinci { grid-template-columns: 1fr; gap: 14px; }
  #mekar .aksi { flex-wrap: nowrap; gap: 8px; }
  #mekar .tombol { white-space: nowrap; }
  .rinci { gap: 14px; }
  h1, h2, #pilih h2 { font-size: 2rem; }
  #tercecer h2 { font-size: 2.5rem; }
  #tercecer .isi { gap: 12px; }
  .isi p { font-size: 0.95rem; }
  .aksi .tombol, .nama .tombol, .nama input { min-height: 44px; padding: 0 16px; }
  #mekar .isi, #bagikan .isi, #pilih .isi { display: flex; align-items: flex-start; justify-content: center; text-align: left; padding-right: 52%; }
  #pilih .rinci { flex: none; justify-items: start; }
  #pilih .aksi { justify-content: flex-start; gap: 6px; }
  #pilih .aksi .tombol { padding: 0 12px; }
  #pilih .aksi .tombol + .tombol { margin-left: 0; }
  #nama h2 { max-width: none; }
  #nama p { display: none; }
}
@media (max-aspect-ratio: 95/100) and (max-height: 700px) {
  .isi p { font-size: 1rem; }
  #mekar .isi, #bagikan .isi, #nama .isi, #pilih .isi, #kumpul .isi { padding-bottom: 24px; gap: 12px; }
  .rinci, #nama .rinci { gap: 14px; }
  .aksi { gap: 8px; }
  .aksi .tombol { min-height: 46px; padding: 0 14px; font-size: 0.95rem; }
}

/* Reduced motion: words stay where they are and only fade. */
@media (prefers-reduced-motion: reduce) {
  .kata { transform: none; }
  .rinci p span { opacity: 1; }
  #mekar :is(.kata, .rinci), .naik, .contoh li { animation: none; }
}
</style>
