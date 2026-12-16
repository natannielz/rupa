<script setup lang="ts">
import { SCENES } from '~/rupa/scenes'
import type { StageState, View } from '~/rupa/stage'

const { anggota: ANGGOTA } = usePortofolio()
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
let calm: MediaQueryList | undefined
onMounted(() => {
  calm = matchMedia('(prefers-reduced-motion: reduce)')
  if (calm.matches) jeda.value = true
  // The first name also waits for the pile of paper to open.
  mulai = performance.now() + 2000
})

function read(): StageState {
  const now = performance.now()
  const s = (now - mulai) / 1000
  const pindah = (f: typeof fase) => { fase = f; mulai = now }
  const ganti = sorot.value !== undefined ? sorot.value !== aktif.value : !jeda.value && s > DIAM
  const berikut = () => { aktif.value = sorot.value ?? (aktif.value + 1) % ANGGOTA.length }
  if (fase === 'diam' && ganti) {
    if (calm?.matches) berikut()
    else pindah('lepas')
  }
  else if (fase === 'lepas' && s >= LEPAS) { berikut(); pindah('susun') }
  else if (fase === 'susun' && s >= SUSUN) pindah('diam')

  const a = ANGGOTA[aktif.value]!
  const look = { ink: a.colors.ink, bg: null }
  // The wall sits halfway between the menu and the names, whatever the screen shape.
  const atas = utama.value?.offsetTop ?? 0
  const wall = { ...DINDING, ...look, ...(atas && { y: 1 - (atas + 68) / innerHeight }) }
  const loose = { ...TERCECER, ...look }
  const t = fase === 'diam' ? 0 : Math.min(1, (performance.now() - mulai) / 1000 / (fase === 'lepas' ? LEPAS : SUSUN))
  return { from: fase === 'susun' ? loose : wall, to: fase === 'lepas' ? loose : wall, t, text: a.name, art: karya(a) }
}
</script>

<template>
  <!-- Z-pattern: brand, then menu; across the names; then the explanation, ending at the main button. -->
  <div class="layar" :style="{ '--bg': warna.bg }">
    <RupaKanvas :read="read" />
    <NavSitus />
    <main id="isi" ref="utama">
      <nav aria-label="Anggota kelompok" @mouseleave="sorot = undefined">
        <NuxtLink
          v-for="(a, i) in ANGGOTA" :key="a.slug" :to="`/p/${a.slug}`" :class="{ aktif: aktif === i }"
          @mouseenter="sorot = i" @focus="sorot = i" @blur="sorot = undefined"
        >{{ a.name }}</NuxtLink>
      </nav>
      <div class="bawah">
        <h1>Portofolio enam orang untuk mata kuliah UI Lanjut.</h1>
        <button type="button" class="jeda" @click="jeda = !jeda">{{ jeda ? 'Jalankan animasi' : 'Jeda animasi' }}</button>
        <NuxtLink to="/showcase" class="tombol">Lihat proyek kami</NuxtLink>
      </div>
    </main>
  </div>
</template>

<style scoped>
.layar { position: relative; height: 100svh; min-height: 320px; overflow: hidden; background: var(--bg); transition: background 1.1s; display: flex; flex-direction: column; justify-content: space-between; }
/* Solid ground, so flying sheets never cover the words. */
.layar > .situs, main { background: inherit; }
main { position: relative; padding: 0 var(--tepi) clamp(14px, 3svh, 32px); }
nav { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 0 clamp(12px, 1.6vw, 28px); }
nav a { position: relative; padding: 12px 0; min-height: 60px; font-size: clamp(1rem, 1.35vw, 1.5rem); font-weight: 600; line-height: 1.15; letter-spacing: -0.015em; text-decoration: none; border-top: 2px solid var(--tinta); }
nav a::before { content: ''; position: absolute; inset: -2px 0 auto; height: 8px; background: var(--tinta); transform: scaleX(0); transform-origin: left; transition: transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1); }
nav a.aktif::before { transform: scaleX(1); }
.bawah { display: flex; align-items: center; gap: 12px 32px; }
h1 { font-size: 1.05rem; font-weight: 500; letter-spacing: 0; line-height: 1.35; }
.jeda { min-height: 44px; padding: 0; border: 0; background: none; font-weight: 600; text-decoration: underline; text-underline-offset: 0.2em; cursor: pointer; white-space: nowrap; }
.tombol { margin-left: auto; white-space: nowrap; }
@media (max-width: 900px) and (min-height: 521px) {
  nav { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  nav a { min-height: 52px; font-size: 1.1rem; }
  .bawah { flex-wrap: wrap; column-gap: 12px; }
  h1 { width: 100%; }
}
@media (max-height: 520px) {
  .layar { --nav: 52px; }
  nav a { min-height: 44px; font-size: 0.85rem; padding: 8px 0 0; }
  .bawah { padding-top: 4px; }
  .bawah .tombol { min-height: 44px; }
}
</style>
