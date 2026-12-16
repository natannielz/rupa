<script setup lang="ts">
import type { AnggotaLengkap, ProyekLengkap } from '~/composables/usePortofolio'

// Halaman Farhan: papan widget. Semua bagian terlihat sekaligus, dan jamnya benar-benar berjalan.
// Isinya dari app/anggota/farhan.ts. Tampilan di file ini bebas kamu ubah.
// Yang tetap: prop `p`, emit `lihat` untuk lihat cepat proyek, dan slot `repo` untuk repo GitHub.
const { p } = defineProps<{ p: AnggotaLengkap }>()
const emit = defineEmits<{ lihat: [proyek: ProyekLengkap] }>()

// The clock starts in the browser, so the static HTML never shows a stale time.
const jam = ref<Date>()
let detak: ReturnType<typeof setInterval>
/** The elephant takes one step a second: four to the left, then four back. */
const langkah = ref(0)
const jarak = computed(() => { const n = langkah.value % 8; return (n < 4 ? -n : n - 8) * 3 })
const diam = useState('diam', () => false)
onMounted(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  jam.value = new Date()
  detak = setInterval(() => { jam.value = new Date(); if (!diam.value && !calm.matches) langkah.value++ }, 1000)
})
function sorot(e: PointerEvent) {
  const el = e.currentTarget as HTMLElement
  const r = el.getBoundingClientRect()
  el.style.setProperty('--mx', `${e.clientX - r.left}px`)
  el.style.setProperty('--my', `${e.clientY - r.top}px`)
}
onBeforeUnmount(() => clearInterval(detak))
const jarum = computed(() => {
  const d = jam.value
  return d ? [(d.getHours() % 12) * 30 + d.getMinutes() / 2, d.getMinutes() * 6, d.getSeconds() * 6] : [305, 60, 180]
})
</script>

<template>
  <div class="papan">
    <section class="nama" @pointermove="sorot">
      <h1><HurufNama :teks="p.name" /></h1>
      <p v-if="p.role">{{ p.role }}</p>
    </section>
    <section class="foto"><FotoAnggota :data="p" /></section>
    <section class="objek"><div class="gajah" :style="{ translate: `${jarak}% 0` }"><MaskotKertas nama="farhan" :frame="langkah" :style="{ transform: langkah % 8 < 4 ? undefined : 'scaleX(-1)' }" /></div></section>
    <section class="jam">
      <svg viewBox="-50 -50 100 100" role="img" aria-label="Jam saat ini">
        <line v-for="n in 12" :key="n" y1="-45" :y2="n % 3 ? -41 : -36" :transform="`rotate(${n * 30})`" />
        <line y2="-24" class="tebal" :transform="`rotate(${jarum[0]})`" />
        <line y2="-36" class="tebal" :transform="`rotate(${jarum[1]})`" />
        <line y1="8" y2="-40" class="detik" :transform="`rotate(${jarum[2]})`" />
        <circle class="putaran" pathLength="60" :stroke-dasharray="`${jam?.getSeconds() ?? 0} 60`" />
        <circle r="3.4" />
      </svg>
    </section>
    <section class="bio">
      <p v-if="p.bio">{{ p.bio }}</p>
        <SlotIsi v-else>Tempat cerita singkat tentang Farhan</SlotIsi>
    </section>
    <section class="proyek">
      <h2>Proyek</h2>
      <div>
        <KartuProyek v-for="k in p.projects" :key="k.alamat" :proyek="k" @lihat="emit('lihat', k)" />
        <template v-if="!p.projects.length">
          <SlotIsi>Proyek pertama</SlotIsi>
          <SlotIsi>Proyek kedua</SlotIsi>
        </template>
      </div>
    </section>
    <section class="pengalaman">
      <h2>Pengalaman</h2>
      <div v-for="e in p.experience" :key="e.role + e.period"><h3>{{ e.role }}</h3><p>{{ [e.place, e.period].filter(Boolean).join(', ') }}</p><p v-if="e.description">{{ e.description }}</p></div>
        <SlotIsi v-if="!p.experience.length">Organisasi, kepanitiaan, atau magang</SlotIsi>
    </section>
    <section class="kontak">
      <h2>Kontak</h2>
      <a v-for="l in p.links" :key="l.url" :href="l.url" target="_blank" rel="noopener">{{ l.label }}</a>
        <SlotIsi v-if="!p.links.length">GitHub atau LinkedIn</SlotIsi>
    </section>
    <section class="repo">
      <h2>Repo GitHub</h2>
      <slot name="repo" />
    </section>
  </div>
</template>

<style scoped>
.papan {
  padding: 14px; background: var(--ink); display: grid; gap: 14px;
  grid-template-columns: repeat(12, minmax(0, 1fr)); grid-template-rows: minmax(300px, 44svh);
  grid-template-areas:
    'nama nama nama nama nama foto foto foto objek objek objek objek'
    'jam jam jam bio bio foto foto foto proyek proyek proyek proyek'
    'kontak kontak kontak pengalaman pengalaman pengalaman pengalaman pengalaman proyek proyek proyek proyek'
    'repo repo repo repo repo repo repo repo repo repo repo repo';
}
section { position: relative; min-width: 0; padding: 24px; border-radius: 26px; background: var(--kertas); overflow: clip; display: grid; gap: 14px; align-content: start; }
.nama { grid-area: nama; background: #ffd649; align-content: end; }
/* Dot grid, like the paper a wireframe starts on. */
.nama::before { content: ''; position: absolute; inset: 0; background: radial-gradient(var(--ink) 1.6px, transparent 2px) 0 0 / 22px 22px; mask: linear-gradient(#000, transparent 70%); }
.foto { grid-area: foto; padding: 0; background: var(--bg); }
.foto :deep(.foto) { position: absolute; inset: 0; height: 100%; aspect-ratio: auto; }
.objek { grid-area: objek; background: var(--bg); align-content: end; justify-items: center; padding-bottom: 12px; }
.objek > * { width: min(100%, 60svh); filter: drop-shadow(0 12px 12px rgb(20 48 140 / 0.3)); }
.jam { grid-area: jam; background: #e2347c; place-items: center; align-content: center; }
.jam svg { width: min(100%, 230px); stroke: #fff; stroke-width: 2; stroke-linecap: round; fill: #fff; }
.tebal { stroke-width: 5; }
.detik { stroke: #ffd649; }
.bio { grid-area: bio; white-space: pre-line; }
.proyek { grid-area: proyek; }
.proyek > div { display: grid; gap: 20px; }
.pengalaman { grid-area: pengalaman; }
.kontak { grid-area: kontak; background: #b9e2cd; }
.repo { grid-area: repo; background: var(--bg); }
h1 { position: relative; color: var(--ink); font-size: clamp(4rem, 10vw, 11rem); font-weight: 600; letter-spacing: -0.07em; line-height: 0.85; }
h2 { font-size: 1.5rem; font-weight: 650; }
h3 { font-size: 1.15rem; }
@media (max-width: 900px) {
  .papan { grid-template-columns: 1fr 1fr; grid-template-rows: none; grid-template-areas: 'nama nama' 'foto objek' 'foto jam' 'bio bio' 'proyek proyek' 'pengalaman pengalaman' 'kontak kontak' 'repo repo'; }
  .nama { min-height: 240px; }
  .objek, .jam { min-height: 170px; }
  .objek { padding: 12px; }
}
/* Widgets snap onto the board: the first rows on load, the rest while scrolling. */
@media (prefers-reduced-motion: no-preference) {
  section { animation: pasang 0.5s cubic-bezier(0.2, 1.2, 0.4, 1) backwards; }
  .foto { animation-delay: 0.08s; }
  .objek { animation-delay: 0.16s; }
  .jam { animation-delay: 0.24s; }
  .bio { animation-delay: 0.32s; }
  @supports (animation-timeline: view()) {
    .proyek, .pengalaman, .kontak, .repo { animation: pasang linear both; animation-timeline: view(); animation-range: entry 0% entry 60%; }
  }
}
@keyframes pasang { from { scale: 0.86; opacity: 0; } }
/* Dots grow under the pointer. */
.nama::after { content: ''; position: absolute; inset: 0; background: radial-gradient(var(--ink) 5px, transparent 5.5px) 0 0 / 22px 22px; mask: radial-gradient(circle 150px at var(--mx, 78%) var(--my, 22%), #000 20%, transparent); pointer-events: none; }
.nama p { position: relative; }
.gajah > * { transition: transform 0.35s; }
.jam circle.putaran { r: 47px; fill: none; stroke: #ffd649; stroke-width: 3; transform: rotate(-90deg); }
section { transition: translate 0.3s cubic-bezier(0.2, 0.8, 0.2, 1), border-radius 0.3s; }
section:hover { border-radius: 14px; }
@media (prefers-reduced-motion: no-preference) {
  .gajah { transition: translate 1s linear; }
  h1 :deep(.huruf) { animation: jatuh 0.55s cubic-bezier(0.3, 1.6, 0.5, 1) calc(0.3s + var(--i) * 70ms) backwards; }
  .nama::after { animation: sorot 2.4s cubic-bezier(0.3, 0, 0.2, 1) 0.6s backwards; }
}
@keyframes jatuh { from { translate: 0 -1.4em; opacity: 0; } }
@keyframes sorot { from { mask-position: -70% 60%; opacity: 0; } }
</style>
