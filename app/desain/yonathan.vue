<script setup lang="ts">
import { WARNA, type Warna } from '#shared/portfolio'
import type { AnggotaLengkap, ProyekLengkap } from '~/composables/usePortofolio'
import type { Lembar } from '~/rupa/papan'

const { p } = defineProps<{ p: AnggotaLengkap }>()
const emit = defineEmits<{ lihat: [proyek: ProyekLengkap] }>()
// Opening, introduction, then one section and one sheet of paper per project.
const LATAR: Warna[] = ['kuning', 'mint', 'langit', 'jambon', 'jingga']
const warna = [WARNA.kobalt, WARNA.kobalt, ...p.projects.map((_, i) => WARNA[LATAR[i % LATAR.length]!])]
const lembar: Lembar[] = [
  { title: p.name, note: 'Web developer', image: p.photo, potret: true, ...WARNA.kobalt },
  ...p.projects.map((k, i) => ({ title: k.title, note: k.tech?.join(', ') ?? '', points: k.points, image: k.image, ...warna[i + 2]! })),
]

const cerita = useTemplateRef('cerita')
const bagian = useTemplateRef('bagian')
/** Which section is being read; fractions are between two of them. */
const posisi = ref(0)
const pengalaman = useTemplateRef('pengalaman')
/** The owl flaps while it flies in and folds its wings once it has landed. */
const kepak = ref(0)
const halus = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k) }

function ukur() {
  kepak.value = pengalaman.value!.getBoundingClientRect().top < innerHeight * 0.42 || matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : Math.floor(scrollY / 45) % 4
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

onMounted(() => {
  ukur()
  addEventListener('scroll', ukur, { passive: true })
  addEventListener('resize', ukur)
})
onBeforeUnmount(() => {
  removeEventListener('scroll', ukur)
  removeEventListener('resize', ukur)
})
</script>

<template>
  <div class="akar">
    <div class="musik"><TombolMusik /></div>

    <div ref="cerita" class="cerita" :style="{ '--bg': latar }">
      <div class="papan">
        <ClientOnly>
          <PapanJepit :lembar="lembar" :posisi="posisi">
            <div class="datar">
              <FotoAnggota v-if="posisi < 1.5" :data="p" />
              <img v-else :src="p.projects[Math.round(posisi) - 2]?.image" alt="">
            </div>
          </PapanJepit>
          <template #fallback><div class="datar"><FotoAnggota :data="p" /></div></template>
        </ClientOnly>
        <!-- Index tabs on the edge of the board, one per project. -->
        <nav aria-label="Lompat ke proyek">
          <a v-for="(k, i) in p.projects" :key="k.alamat" :href="`#${k.alamat}`" :style="{ '--tab': warna[i + 2]!.bg, '--garis': warna[i + 2]!.ink }" :aria-current="Math.round(posisi) === i + 2 ? 'true' : undefined">{{ k.title }}</a>
        </nav>
      </div>

      <div ref="bagian" class="bagian">
        <section class="buka">
          <h1><HurufNama :teks="p.name" /></h1>
          <p>{{ p.role }}</p>
          <div class="aksi"><a :href="`#${p.projects[0]?.alamat}`" class="tombol">Lihat proyek</a></div>
        </section>
        <section class="tentang"><p><template v-for="(kata, i) in p.bio.split(/(\s+)/)" :key="i"><span v-if="kata.trim()">{{ kata }}</span><template v-else>{{ kata }}</template></template></p></section>
        <section v-for="(k, n) in p.projects" :id="k.alamat" :key="k.alamat" class="proyek" :style="{ '--garis': warna[n + 2]!.ink }">
          <h2 class="tulis">{{ k.title }}</h2>
          <svg class="coret" viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M4 12C60 2 120 18 180 9S270 6 296 12" /></svg>
          <p>{{ k.description }}</p>
          <ul><li v-for="(t, j) in k.tech" :key="t" :style="{ '--i': j }">{{ t }}</li></ul>
          <div class="aksi">
            <NuxtLink :to="`/showcase/${k.alamat}`" class="tombol">Buka {{ k.title }}</NuxtLink>
            <button type="button" class="tombol kedua" @click="emit('lihat', k)">Lihat cepat</button>
          </div>
        </section>
      </div>
    </div>

    <section ref="pengalaman" class="pengalaman">
      <h2 class="tulis">Pengalaman</h2>
      <div>
        <div class="hantu"><MaskotKertas nama="yonathan" :frame="kepak" /></div>
        <ul>
          <li v-for="e in p.experience" :key="e.role + e.period">
            <span>{{ e.period }}</span>
            <h3>{{ e.role }}</h3>
            <p v-if="e.place || e.description">{{ [e.place, e.description].filter(Boolean).join('. ') }}</p>
          </li>
        </ul>
      </div>
    </section>

    <section v-if="p.sertifikat?.length" class="pengalaman sertifikat">
      <div>
        <h2 class="tulis">Sertifikat</h2>
        <svg class="cap" viewBox="-60 -60 120 150" aria-hidden="true">
          <path d="M-26 30-40 86-18 74-4 88 4 36ZM26 30 40 86 18 74 4 88-4 36Z" fill="#E2347C" />
          <g><rect v-for="n in 6" :key="n" x="-38" y="-38" width="76" height="76" :transform="`rotate(${n * 15})`" fill="var(--biru)" /></g>
          <circle r="33" fill="#FFD649" /><path d="M-15 1-4 12 17-12" fill="none" stroke="var(--tinta)" stroke-width="7" />
        </svg>
      </div>
      <ul>
        <li v-for="s in p.sertifikat" :key="s.nama">
          <span>{{ s.tahun }}</span>
          <h3>{{ s.nama }}</h3>
          <p>{{ s.penerbit }}<template v-if="s.berlaku">, berlaku sampai {{ s.berlaku }}</template></p>
        </li>
      </ul>
    </section>

    <section class="repo">
      <h2 class="tulis">Kode saya di GitHub</h2>
      <slot name="repo" />
    </section>

    <footer>
      <h2>Mari kerja bareng.</h2>
      <ul><li v-for="l in p.links" :key="l.url"><a :href="l.url" target="_blank" rel="noopener" class="tombol">{{ l.label }}</a></li></ul>
    </footer>
  </div>
</template>

<style scoped>
.akar { background: var(--kertas); }
.musik { position: fixed; right: 18px; bottom: 18px; z-index: 5; padding: 0 18px; background: var(--kertas); border: 2px solid var(--tinta); }

.cerita { display: grid; grid-template-columns: minmax(0, 6fr) minmax(0, 7fr); background: var(--bg); }
.bagian { grid-area: 1 / 1; }
.papan { grid-area: 1 / 2; position: sticky; top: 0; height: 100svh; }
.papan nav { position: absolute; right: 0; top: 43%; transform: translateY(-50%); display: grid; gap: 4px; justify-items: end; }
.papan nav a { padding: 10px 8px; writing-mode: vertical-rl; font-size: 0.82rem; font-weight: 650; text-decoration: none; background: var(--tab); border: 2px solid var(--tinta); border-right: 0; border-radius: 10px 0 0 10px; transition: padding 0.3s; }
.papan nav a:hover, .papan nav a[aria-current] { padding-right: 26px; }
.papan nav a[aria-current] { background: var(--garis); color: #fff; }
.datar { height: 100%; display: grid; place-items: center; padding: 80px var(--tepi); }
.datar > * { width: 100%; max-height: 100%; max-width: 460px; object-fit: contain; }

.bagian section { min-height: 100svh; padding: 96px 0 64px var(--tepi); display: grid; align-content: center; justify-items: start; gap: 26px; }
h1 { font-size: clamp(3.4rem, 8.2vw, 9rem); font-weight: 780; font-stretch: 112%; letter-spacing: -0.045em; line-height: 0.9; }
.buka p { font-size: clamp(1.15rem, 1.6vw, 1.7rem); line-height: 1.35; max-width: 26ch; }
.tentang p { font-size: clamp(1.3rem, 2vw, 2.1rem); line-height: 1.35; max-width: 30ch; white-space: pre-line; letter-spacing: -0.01em; }
/* Words take ink as they reach the middle of the screen; without support they are simply there. */
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .tentang span { display: inline-block; animation: tinta linear both; animation-timeline: view(); animation-range: cover 18% cover 42%; }
    .pengalaman li { animation: tulis linear both; animation-timeline: view(); animation-range: entry 0% entry 100%; }
  }
}
@keyframes tinta { from { opacity: 0.2; } }
@keyframes tulis { from { opacity: 0.2; translate: 0 40px; } }
.proyek h2 { font-size: clamp(2.8rem, 5.6vw, 6.4rem); font-weight: 760; font-stretch: 108%; letter-spacing: -0.04em; line-height: 0.94; }
.proyek p { font-size: clamp(1.1rem, 1.45vw, 1.5rem); max-width: 34ch; line-height: 1.4; }
.proyek ul { display: flex; flex-wrap: wrap; gap: 8px; }
.proyek li { padding: 5px 12px; background: var(--kertas); font-size: 0.95rem; font-weight: 550; }

.pengalaman { display: grid; grid-template-columns: minmax(0, 6fr) minmax(0, 7fr); gap: 40px 0; padding: clamp(72px, 8vw, 128px) var(--tepi); }
.pengalaman h2, footer h2 { font-size: clamp(2.4rem, 4.8vw, 5rem); letter-spacing: -0.035em; }
/* The owl perches on the first line of the list. */
.hantu { width: 340px; margin: 0 0 -3px auto; }
.pengalaman li { display: grid; grid-template-columns: clamp(5.5rem, 10vw, 8rem) minmax(0, 1fr); padding: 22px 0; align-items: baseline; }
.pengalaman h3 { font-size: clamp(1.3rem, 1.9vw, 1.9rem); font-weight: 650; line-height: 1.15; letter-spacing: -0.02em; }
.pengalaman p { grid-column: 2; margin-top: 8px; max-width: 58ch; }
.sertifikat { padding-top: 0; }

.repo { --ink: var(--biru); background: var(--latar); padding: clamp(72px, 8vw, 128px) var(--tepi); display: grid; gap: 40px; }
.repo h2 { font-size: clamp(2.2rem, 4.4vw, 4.6rem); letter-spacing: -0.035em; max-width: 14ch; }

footer { background: var(--biru); color: #fff; padding: clamp(72px, 8vw, 128px) var(--tepi); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 28px 48px; }
footer ul { display: flex; flex-wrap: wrap; gap: 12px; }
footer .tombol { background: #fff; color: var(--tinta); border-color: #fff; }
footer .tombol:hover { background: transparent; color: #fff; }
footer :focus-visible { outline-color: #fff; }

/* Tall screens: the board keeps the top half and the words pass below it. */
@media (max-width: 760px), (max-aspect-ratio: 95/100) {
  .cerita { grid-template-columns: minmax(0, 1fr); }
  .papan { grid-area: auto; height: 48svh; z-index: 2; background: var(--bg); }
  .papan nav { display: none; }
  .bagian { grid-area: auto; }
  .bagian section { min-height: 56svh; align-content: start; padding: 12px var(--tepi) 40px; gap: 16px; scroll-margin-top: 48svh; }
  .bagian .tombol { padding: 0 18px; }
  /* Only the icon, so the button never covers the words. */
  .musik { right: 12px; bottom: 12px; padding: 0 12px; }
  .musik :deep(.teks) { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  h1 { font-size: clamp(3rem, 15vw, 8rem); }
  .proyek h2 { font-size: min(2.8rem, 12.6vw); }
  .tentang p { font-size: 1.2rem; }
  .pengalaman { grid-template-columns: minmax(0, 1fr); }
  .hantu { width: 200px; margin-top: -24px; margin-right: calc(var(--tepi) * -1); }
}
/* Phones on their side. */
@media (min-aspect-ratio: 95/100) and (max-height: 520px) {
  .bagian section { padding-block: 56px 20px; gap: 12px; }
  h1, .proyek h2 { font-size: 2.6rem; }
  .papan nav { display: none; }
  .tentang p, .proyek p { font-size: 1rem; }
}
.pengalaman li { position: relative; }
.pengalaman li::before { content: ''; position: absolute; inset: 0 0 auto; height: 2px; background: var(--tinta); transform-origin: left; }
/* Each line is ruled before its words arrive. */
@media (prefers-reduced-motion: no-preference) { @supports (animation-timeline: view()) {
  .pengalaman li { view-timeline: --baris; }
  .pengalaman li::before { animation: garis linear both; animation-timeline: --baris; animation-range: entry 0% cover 30%; }
} }
@keyframes garis { from { transform: scaleX(0); } }
.hantu > * { width: 100%; }
.coret { width: min(100%, 440px); height: 22px; margin: -18px 0 -6px; overflow: visible; fill: none; stroke: var(--garis); stroke-width: 7; stroke-linecap: round; stroke-dasharray: 1; }
.cap { display: block; width: clamp(120px, 15vw, 220px); margin-top: 32px; overflow: visible; }
@media (prefers-reduced-motion: no-preference) {
  h1 :deep(.huruf) { animation: ketik 0.5s cubic-bezier(0.2, 1.5, 0.4, 1) calc(0.2s + var(--i) * 45ms) backwards; }
  @supports (animation-timeline: view()) {
    /* Marker line under the title, then the labels are stuck on one by one. */
    .coret { animation: coret linear both; animation-timeline: view(); animation-range: cover 18% cover 42%; }
    .proyek li { animation: tempel linear both; animation-timeline: view(); animation-range: cover calc(8% + var(--i) * 4%) cover calc(22% + var(--i) * 4%); }
    .hantu { animation: hinggap linear both; animation-timeline: view(); animation-range: entry 0% cover 42%; }
    .cap { animation: cap linear both; animation-timeline: view(); animation-range: entry 30% cover 42%; }
    .cap g { transform-origin: center; transform-box: fill-box; animation: gerigi linear both; animation-timeline: scroll(root); }
  }
}
@keyframes ketik { from { translate: 0 -0.5em; rotate: -12deg; opacity: 0; } }
@keyframes coret { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@keyframes tempel { from { scale: 0.4; rotate: -14deg; opacity: 0; } 70% { scale: 1.08; rotate: 3deg; opacity: 1; } }
@keyframes hinggap { from { translate: -46vw -24vh; rotate: -16deg; } 55% { translate: -12vw -19vh; rotate: 10deg; } to { translate: 0 0; rotate: 0deg; } }
@keyframes cap { from { scale: 2.2; rotate: 40deg; opacity: 0; } 75% { scale: 0.94; opacity: 1; } }
@keyframes gerigi { to { rotate: 720deg; } }
</style>
