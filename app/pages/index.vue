<script setup lang="ts">
import { SCENES } from '~/rupa/scenes'
import type { ProyekLengkap } from '~/composables/usePortofolio'
import type { StageState, View } from '~/rupa/stage'

const { anggota: ANGGOTA, proyek } = usePortofolio()
useSeoMeta({
  title: 'Rupa: portofolio kelompok',
  description: `Portofolio ${ANGGOTA.map(a => a.name).join(', ')}.`,
})

const [DINDING, TERCECER] = SCENES as unknown as [View, View]
// Seconds: the name forms, stays, then scatters.
const SUSUN = 1.5
const DIAM = 3.4
const LEPAS = 1

const utama = useTemplateRef('utama')
const aktif = ref(0)
const jeda = ref(false)
/** The member the visitor points at; the wall goes there next and stays. */
const sorot = ref<number>()
/** Colours change as soon as the old name lets go. */
const warna = computed(() => ANGGOTA[aktif.value]!.colors)

let fase: 'susun' | 'diam' | 'lepas' = 'diam'
let mulai = 0
/** How far the wall has come apart because the visitor scrolls down, 0-1. */
let gulir = 0
let calm: MediaQueryList | undefined
const dilihat = ref<ProyekLengkap>()
const kenalan = useTemplateRef('kenalan')
/** The animals take a step every 70 px of scrolling. */
const langkah = ref(0)
const hitung = () => { if (!calm?.matches) langkah.value = Math.floor(scrollY / 70) }
function turun() {
  kenalan.value!.scrollIntoView({ behavior: calm?.matches ? 'auto' : 'smooth' })
  kenalan.value!.focus({ preventScroll: true })
}
onMounted(() => {
  calm = matchMedia('(prefers-reduced-motion: reduce)')
  if (calm.matches) jeda.value = true
  // The first name also waits for the pile of paper to open.
  mulai = performance.now() + 2000
  addEventListener('scroll', hitung, { passive: true })
})
onBeforeUnmount(() => removeEventListener('scroll', hitung))

function read(): StageState {
  const now = performance.now()
  const s = (now - mulai) / 1000
  const pindah = (f: typeof fase) => { fase = f; mulai = now }
  const ganti = sorot.value !== undefined ? sorot.value !== aktif.value : !jeda.value && s > DIAM && gulir < 0.01
  const berikut = () => { aktif.value = sorot.value ?? (aktif.value + 1) % ANGGOTA.length }
  if (fase === 'diam' && ganti) {
    if (calm?.matches) berikut()
    // Let go from wherever scrolling has already brought the sheets.
    else { pindah('lepas'); mulai -= gulir * LEPAS * 1000; gulir = 0 }
  }
  else if (fase === 'lepas' && s >= LEPAS) { berikut(); pindah('susun') }
  else if (fase === 'susun' && s >= SUSUN) pindah('diam')

  if (fase === 'diam' && !calm?.matches) gulir += (Math.min(1, scrollY / innerHeight / 0.8) - gulir) * 0.15

  const a = ANGGOTA[aktif.value]!
  const look = { ink: a.colors.ink, bg: null }
  // The wall sits halfway between the menu and the names, whatever the screen shape.
  const atas = utama.value?.offsetTop ?? 0
  const wall = { ...DINDING, ...look, ...(atas && { y: 1 - (atas + 68) / innerHeight }) }
  const loose = { ...TERCECER, ...look }
  const t = fase === 'diam' ? gulir : Math.min(1, (performance.now() - mulai) / 1000 / (fase === 'lepas' ? LEPAS : SUSUN))
  return { from: fase === 'susun' ? loose : wall, to: fase === 'susun' ? wall : loose, t, text: a.name, art: karya(a) }
}
</script>

<template>
  <!-- Z-pattern: brand, then menu; across the names; then the explanation, ending at the main button. -->
  <main class="beranda">
  <div class="layar" :style="{ '--bg': warna.bg }">
    <RupaKanvas :read="read" />
    <NavSitus />
    <div id="isi" ref="utama" class="utama">
      <nav aria-label="Anggota kelompok" @mouseleave="sorot = undefined">
        <NuxtLink
          v-for="(a, i) in ANGGOTA" :key="a.slug" :to="`/p/${a.slug}`" :class="{ aktif: aktif === i }"
          @mouseenter="sorot = i" @focus="sorot = i" @blur="sorot = undefined"
        >{{ a.name }}</NuxtLink>
      </nav>
      <div class="bawah">
        <h1>Portofolio enam orang untuk mata kuliah UI Lanjut.</h1>
        <a href="#kenalan" class="turun" @click.prevent="turun"><span>Kenalan dulu</span><svg viewBox="0 0 20 24" aria-hidden="true"><path d="M10 2v19M2 13l8 8 8-8" /></svg></a>
        <button type="button" class="jeda" @click="jeda = !jeda">{{ jeda ? 'Jalankan animasi' : 'Jeda animasi' }}</button>
        <NuxtLink to="/showcase" class="tombol">Lihat proyek kami</NuxtLink>
      </div>
    </div>
  </div>

  <div>
    <section id="kenalan" ref="kenalan" class="kenalan" tabindex="-1">
      <div class="taburan" aria-hidden="true"><i v-for="n in 14" :key="n" class="lembar" :style="{ ...serpih(n), '--i': n, '--bg': ANGGOTA[n % ANGGOTA.length]!.colors.bg, '--ink': ANGGOTA[n % ANGGOTA.length]!.colors.ink }" /></div>
      <h2 class="tulis">Enam orang, enam cara bercerita</h2>
      <p>Datanya satu sumber, tetapi tiap orang merancang halamannya sendiri.</p>
      <ul>
        <li v-for="(a, i) in ANGGOTA" :key="a.slug" :style="{ '--bg': a.colors.bg, '--i': i }">
          <NuxtLink :to="`/p/${a.slug}`">
            <span class="panggung"><MaskotKertas :nama="a.slug" :frame="langkah + i" class="hewan" /></span>
            <strong>{{ a.name }}</strong>
            <span>{{ a.konsep }}</span>
          </NuxtLink>
        </li>
      </ul>
    </section>

    <section class="cuplikan">
      <div class="atas">
        <h2 class="tulis">Yang sudah kami buat</h2>
        <NuxtLink to="/showcase">Semua proyek di Showcase</NuxtLink>
      </div>
      <div class="karya"><KartuProyek v-for="p in proyek.slice(0, 3)" :key="p.alamat" :proyek="p" @lihat="dilihat = $event" /></div>
    </section>

    <section class="ajakan">
      <svg viewBox="0 0 200 120" aria-hidden="true"><path d="M4 58 196 4 118 116 84 78Z" fill="#fff" /><path d="M196 4 84 78v34l20-24Z" fill="#E2347C" /><path d="M4 58 196 4 84 78Z" fill="#fff" stroke="#141b34" stroke-width="1.5" /></svg>
      <h2>Ada yang mau ditanyakan?</h2>
      <div class="aksi">
        <NuxtLink to="/kontak" class="tombol">Kirim pesan</NuxtLink>
        <NuxtLink to="/tim" class="tombol kedua">Lihat siapa kami</NuxtLink>
      </div>
    </section>
  </div>
  <PratinjauProyek v-model="dilihat" />
  </main>
</template>

<style scoped>
.layar { position: relative; height: 100svh; min-height: 320px; overflow: hidden; background: var(--bg); transition: background 1.1s; display: flex; flex-direction: column; justify-content: space-between; }
/* Solid ground, so flying sheets never cover the words. */
.layar > .situs, .utama { background: inherit; }
.utama { position: relative; padding: 0 var(--tepi) clamp(14px, 3svh, 32px); }
.utama nav { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 0 clamp(12px, 1.6vw, 28px); }
nav a { position: relative; padding: 12px 0; min-height: 60px; font-size: clamp(1rem, 1.35vw, 1.5rem); font-weight: 600; line-height: 1.15; letter-spacing: -0.015em; text-decoration: none; border-top: 2px solid var(--tinta); }
nav a::before { content: ''; position: absolute; inset: -2px 0 auto; height: 8px; background: var(--tinta); transform: scaleX(0); transform-origin: left; transition: transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1); }
nav a.aktif::before { transform: scaleX(1); }
.bawah { display: flex; align-items: center; gap: 12px 32px; }
h1 { font-size: 1.05rem; font-weight: 500; letter-spacing: 0; line-height: 1.35; }
.jeda { min-height: 44px; padding: 0; border: 0; background: none; font-weight: 600; text-decoration: underline; text-underline-offset: 0.2em; cursor: pointer; white-space: nowrap; }
.turun { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; font-weight: 600; white-space: nowrap; }
.turun svg { width: 16px; fill: none; stroke: currentColor; stroke-width: 3; }
.bawah .tombol { margin-left: auto; white-space: nowrap; }
@media (max-width: 900px) and (min-height: 521px) {
  .utama nav { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  nav a { min-height: 52px; font-size: 1.1rem; }
  .bawah { flex-wrap: wrap; column-gap: 12px; }
  h1 { flex: 1 1 calc(100% - 60px); }
  .bawah .tombol { padding: 0 20px; }
  .turun { min-width: 44px; justify-content: center; }
  .turun span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
}
@media (max-height: 520px) {
  .layar { --nav: 52px; }
  nav a { min-height: 44px; font-size: 0.85rem; padding: 8px 0 0; }
  .bawah { padding-top: 4px; }
  .bawah .tombol { min-height: 44px; }
}

/* Clip, not hidden: a hidden box would become the scroller that view() listens to. */
.beranda { overflow-x: clip; }
section { padding: clamp(72px, 8vw, 128px) var(--tepi); }
section h2 { font-size: clamp(2.5rem, 5.6vw, 6rem); font-weight: 780; letter-spacing: -0.045em; line-height: 0.95; }
.kenalan { background: var(--kertas); outline: none; }
.kenalan > p { margin-top: 18px; font-size: 1.15rem; max-width: 44ch; }
/* The animals stand on one line, like a parade. */
.kenalan ul { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 40px clamp(12px, 1.6vw, 28px); margin-top: clamp(28px, 4vw, 56px); }
.kenalan li a { display: grid; gap: 6px; text-decoration: none; line-height: 1.35; }
.panggung { display: grid; grid-template-rows: 100%; align-items: end; height: clamp(130px, 13vw, 210px); margin-bottom: 10px; border-bottom: 2px solid var(--tinta); background: linear-gradient(var(--bg) 0 0) bottom / 100% 34% no-repeat; transition: background-size 0.5s cubic-bezier(0.2, 0.8, 0.2, 1); }
.kenalan a:is(:hover, :focus-visible) .panggung { background-size: 100% 100%; }
.hewan { width: min(94%, 170px * (var(--rasio))); margin: 0 auto -2px; }
.kenalan strong { font-size: 1.2rem; line-height: 1.15; letter-spacing: -0.015em; }
.kenalan a:hover strong { text-decoration: underline; }
.cuplikan { background: var(--latar); }
.atas { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: 18px 40px; margin-bottom: clamp(28px, 4vw, 56px); }
.atas a { display: flex; align-items: center; min-height: 44px; font-weight: 600; }
.karya { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); gap: 44px clamp(20px, 2.6vw, 44px); }
.ajakan { position: relative; display: grid; gap: 28px; background: #FFD649; }
.ajakan h2 { max-width: 11ch; }
.ajakan svg { position: absolute; right: var(--tepi); top: 18%; width: clamp(110px, 26vw, 400px); }
@media (max-width: 900px) {
  .kenalan ul { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .hewan { width: min(94%, 130px * (var(--rasio))); }
  .lembar { width: calc(28px * var(--besar)); }
  .ajakan { padding-top: 150px; }
  .ajakan svg { top: 44px; }
}
@media (prefers-reduced-motion: no-preference) {
  .turun svg { animation: turun 1.6s ease-in-out 4s 4; }
  @supports (animation-timeline: view()) {
    .ajakan svg { animation: lewat linear both; animation-timeline: view(); animation-range: entry 0% entry 100%; }
  }
}
@keyframes turun { 50% { translate: 0 6px; } }
@keyframes lewat { from { translate: -70vw 120px; rotate: 14deg; } 60% { translate: -12vw -20px; rotate: -12deg; } to { translate: 0 0; rotate: -4deg; } }
/* Sheets that came loose from the wall keep falling into the next section. */
.kenalan { position: relative; view-timeline: --kenalan; }
.kenalan > :not(.taburan) { position: relative; }
.lembar { position: absolute; left: var(--x); top: 0; width: calc(46px * var(--besar)); aspect-ratio: 5 / 7; background: var(--bg); opacity: 0; }
.lembar:nth-child(3n) { background: var(--ink); }
@media (prefers-reduced-motion: no-preference) {
  .kenalan a:hover .hewan { animation: lompat 0.5s cubic-bezier(0.3, 0.7, 0.3, 1); }
  @supports (animation-timeline: view()) {
    .lembar { animation: jatuh linear both; animation-timeline: --kenalan; animation-range: entry 0% cover calc(48% + var(--i) * 2%); }
    .kenalan li { animation: datang linear both; animation-timeline: --kenalan; animation-range: entry calc(20% + var(--i) * 6%) entry calc(60% + var(--i) * 7%); }
  }
}
@keyframes lompat { 40% { translate: 0 -22px; rotate: -4deg; } 75% { translate: 0 3px; } }
@keyframes jatuh { from { opacity: 1; transform: translateY(-80px) rotate(var(--putar)); } 85% { opacity: 1; } to { opacity: 0; transform: translate(60px, 90svh) rotate(calc(var(--putar) + 260deg)) rotateY(400deg); } }
@keyframes datang { from { translate: 12vw 0; opacity: 0; } }
</style>
