<script setup lang="ts">
import { WARNA, type Warna } from '#shared/portfolio'
import type { Lembar } from '~/rupa/papan'

const p = useAnggota('yonathan')
// Opening, introduction, then one section and one sheet of paper per project.
const LATAR: Warna[] = ['kuning', 'mint', 'langit', 'jambon', 'jingga']
const warna = [WARNA.kobalt, WARNA.kobalt, ...p.projects.map((_, i) => WARNA[LATAR[i % LATAR.length]!])]
const lembar: Lembar[] = [
  { title: p.name, note: 'Web developer', image: p.photo, potret: true, ...WARNA.kobalt },
  ...p.projects.map((k, i) => ({ title: k.title, note: k.tech?.join(', ') ?? '', points: k.points, image: k.image, ...warna[i + 2]! })),
]

const cerita = useTemplateRef('cerita')
const bagian = useTemplateRef('bagian')
const canvas = useTemplateRef('canvas')
const datar = ref(false)
/** Which section is being read; fractions are between two of them. */
const posisi = ref(0)
const halus = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k) }

function ukur() {
  const els = [...bagian.value!.children] as HTMLElement[]
  const y = -els[0]!.getBoundingClientRect().top + (els[0]!.offsetTop - cerita.value!.offsetTop)
  const tops = els.map(e => e.offsetTop - els[0]!.offsetTop)
  const i = Math.max(0, tops.findLastIndex(t => t <= y))
  const span = (tops[i + 1] ?? Infinity) - tops[i]!
  posisi.value = i + halus(((y - tops[i]!) / span - 0.25) / 0.5)
}
const latar = computed(() => {
  const i = Math.floor(posisi.value)
  return `color-mix(in srgb, ${(warna[i + 1] ?? warna[i]!).bg} ${((posisi.value - i) * 100).toFixed(1)}%, ${warna[i]!.bg})`
})

let dispose: (() => void) | undefined
let gone = false
onMounted(async () => {
  ukur()
  addEventListener('scroll', ukur, { passive: true })
  addEventListener('resize', ukur)
  try {
    const { createPapan } = await import('~/rupa/papan')
    if (gone) return
    dispose = createPapan(canvas.value!, lembar, () => ({
      page: Math.max(0, posisi.value - 1),
      yaw: -0.28 + Math.sin(posisi.value * 1.9) * 0.2,
    }))
  }
  catch (e) {
    console.warn('3D clipboard unavailable', e)
    datar.value = true
  }
})
onBeforeUnmount(() => {
  gone = true
  dispose?.()
  removeEventListener('scroll', ukur)
  removeEventListener('resize', ukur)
})
</script>

<template>
  <main>
    <header class="atas"><NuxtLink to="/">Semua anggota</NuxtLink><TombolMusik /></header>

    <div ref="cerita" class="cerita" :style="{ '--bg': latar }">
      <div class="papan">
        <div v-if="datar" class="datar">
          <FotoAnggota v-if="posisi < 1.5" :data="p" />
          <img v-else :src="p.projects[Math.round(posisi) - 2]?.image" alt="">
        </div>
        <canvas v-else ref="canvas" aria-hidden="true" />
      </div>

      <div ref="bagian" class="bagian">
        <section class="buka">
          <h1>{{ p.name }}</h1>
          <p>{{ p.role }}</p>
          <div class="aksi"><a href="#proyek" class="tombol">Lihat proyek</a></div>
        </section>
        <section class="tentang"><p>{{ p.bio }}</p></section>
        <section v-for="(k, i) in p.projects" :id="i ? undefined : 'proyek'" :key="k.title" class="proyek">
          <h2>{{ k.title }}</h2>
          <p>{{ k.description }}</p>
          <ul><li v-for="t in k.tech" :key="t">{{ t }}</li></ul>
          <div class="aksi"><NuxtLink :to="`/p/yonathan/${alamatProyek(k)}`" class="tombol">Buka {{ k.title }}</NuxtLink></div>
        </section>
      </div>
    </div>

    <section class="pengalaman">
      <h2>Pengalaman</h2>
      <ul>
        <li v-for="e in p.experience" :key="e.role + e.period">
          <span>{{ e.period }}</span>
          <h3>{{ e.role }}</h3>
          <p v-if="e.place || e.description">{{ [e.place, e.description].filter(Boolean).join('. ') }}</p>
        </li>
      </ul>
    </section>

    <footer>
      <h2>Mari kerja bareng.</h2>
      <ul><li v-for="l in p.links" :key="l.url"><a :href="l.url" target="_blank" rel="noopener" class="tombol">{{ l.label }}</a></li></ul>
    </footer>
  </main>
</template>

<style scoped>
main { background: var(--kertas); }
.atas { position: absolute; inset: 0 0 auto; z-index: 3; display: flex; justify-content: space-between; align-items: center; padding: 14px var(--tepi); font-weight: 600; }

.cerita { display: grid; grid-template-columns: minmax(0, 6fr) minmax(0, 7fr); background: var(--bg); }
.bagian { grid-area: 1 / 1; }
.papan { grid-area: 1 / 2; position: sticky; top: 0; height: 100svh; }
.papan canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.datar { height: 100%; display: grid; place-items: center; padding: 80px var(--tepi); }
.datar > * { max-height: 100%; max-width: 460px; object-fit: contain; }

.bagian section { min-height: 100svh; padding: 96px 0 64px var(--tepi); display: grid; align-content: center; justify-items: start; gap: 26px; }
h1 { font-size: clamp(3.4rem, 8.2vw, 9rem); font-weight: 780; font-stretch: 112%; letter-spacing: -0.045em; line-height: 0.9; }
.buka p { font-size: clamp(1.15rem, 1.6vw, 1.7rem); line-height: 1.35; max-width: 26ch; }
.tentang p { font-size: clamp(1.3rem, 2vw, 2.1rem); line-height: 1.35; max-width: 30ch; white-space: pre-line; letter-spacing: -0.01em; }
.proyek h2 { font-size: clamp(2.8rem, 5.6vw, 6.4rem); font-weight: 760; font-stretch: 108%; letter-spacing: -0.04em; line-height: 0.94; }
.proyek p { font-size: clamp(1.1rem, 1.45vw, 1.5rem); max-width: 34ch; line-height: 1.4; }
.proyek ul { display: flex; flex-wrap: wrap; gap: 8px; }
.proyek li { padding: 5px 12px; background: var(--kertas); font-size: 0.95rem; font-weight: 550; }

.pengalaman { display: grid; grid-template-columns: minmax(0, 6fr) minmax(0, 7fr); gap: 40px 0; padding: clamp(80px, 11vw, 170px) var(--tepi); }
.pengalaman h2, footer h2 { font-size: clamp(2.4rem, 4.8vw, 5rem); letter-spacing: -0.035em; }
.pengalaman li { display: grid; grid-template-columns: 5.5rem minmax(0, 1fr); padding: 22px 0; border-top: 2px solid var(--tinta); align-items: baseline; }
.pengalaman h3 { font-size: clamp(1.3rem, 1.9vw, 1.9rem); font-weight: 650; line-height: 1.15; letter-spacing: -0.02em; }
.pengalaman p { grid-column: 2; margin-top: 8px; }

footer { background: var(--biru); color: #fff; padding: clamp(80px, 11vw, 170px) var(--tepi); display: grid; gap: 36px; }
footer ul { display: flex; flex-wrap: wrap; gap: 12px; }
footer .tombol { background: #fff; color: var(--tinta); border-color: #fff; }
footer .tombol:hover { background: transparent; color: #fff; }
footer :focus-visible { outline-color: #fff; }

/* Tall screens: the board keeps the top half and the words pass below it. */
@media (max-width: 760px), (max-aspect-ratio: 95/100) {
  .cerita { grid-template-columns: minmax(0, 1fr); }
  .papan { grid-area: auto; height: 56svh; z-index: 2; background: var(--bg); }
  .bagian { grid-area: auto; }
  .bagian section { min-height: 78svh; align-content: start; padding: 12px var(--tepi) 48px; gap: 16px; }
  h1 { font-size: clamp(3rem, 15vw, 8rem); }
  .tentang p { font-size: 1.2rem; }
  .pengalaman { grid-template-columns: minmax(0, 1fr); }
}
/* Phones on their side. */
@media (min-aspect-ratio: 95/100) and (max-height: 520px) {
  .bagian section { padding-block: 56px 20px; gap: 12px; }
  h1, .proyek h2 { font-size: 2.6rem; }
  .tentang p, .proyek p { font-size: 1rem; }
}
</style>
