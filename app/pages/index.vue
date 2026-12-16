<script setup lang="ts">
import { WARNA } from '#shared/portfolio'
import { SCENES } from '~/rupa/scenes'
import type { StageState, View } from '~/rupa/stage'

useSeoMeta({
  title: 'Rupa: portofolio kelompok',
  description: `Portofolio ${ANGGOTA.map(a => a.name).join(', ')}.`,
})

const [DINDING, TERCECER] = SCENES as unknown as [View, View]
// Seconds: the name forms, stays, then scatters.
const SUSUN = 1.5
const DIAM = 3.4
const LEPAS = 1

const aktif = ref(0)
const jeda = ref(false)
/** The member the visitor points at; the wall goes there next and stays. */
const sorot = ref<number>()
/** Colours change as soon as the old name lets go. */
const warna = computed(() => WARNA[ANGGOTA[aktif.value]!.warna])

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
  const look = { ink: WARNA[a.warna].ink, bg: null }
  const wall = { ...DINDING, ...look }
  const loose = { ...TERCECER, ...look }
  const t = fase === 'diam' ? 0 : Math.min(1, (performance.now() - mulai) / 1000 / (fase === 'lepas' ? LEPAS : SUSUN))
  return { from: fase === 'susun' ? loose : wall, to: fase === 'lepas' ? loose : wall, t, text: a.name, art: karya(a) }
}
</script>

<template>
  <main :style="{ '--bg': warna.bg }">
    <RupaKanvas :read="read" />
    <header>
      <h1><strong>Rupa</strong> Portofolio kelompok UI Lanjut</h1>
      <button type="button" @click="jeda = !jeda">{{ jeda ? 'Jalankan' : 'Jeda' }}</button>
    </header>
    <nav aria-label="Anggota kelompok" @mouseleave="sorot = undefined">
      <NuxtLink
        v-for="(a, i) in ANGGOTA" :key="a.slug" :to="`/p/${a.slug}`" :class="{ aktif: aktif === i }"
        @mouseenter="sorot = i" @focus="sorot = i" @blur="sorot = undefined"
      >{{ a.name }}</NuxtLink>
    </nav>
  </main>
</template>

<style scoped>
main { position: relative; height: 100svh; min-height: 320px; overflow: hidden; background: var(--bg); transition: background 1.1s; display: flex; flex-direction: column; justify-content: space-between; }
/* Solid ground, so flying sheets never cover the words. */
header, nav { background: inherit; }
header { position: relative; display: flex; justify-content: space-between; align-items: center; gap: 20px; padding: 16px var(--tepi); }
h1 { font-size: 1rem; font-weight: 550; letter-spacing: 0; line-height: 1.3; }
h1 strong { font-size: 1.6rem; font-weight: 800; font-stretch: 112%; letter-spacing: -0.03em; margin-right: 14px; }
@media (max-width: 480px) { h1 strong { display: block; } }
button { min-height: 44px; padding: 0; border: 0; background: none; font-weight: 550; cursor: pointer; }
button:hover { text-decoration: underline; text-underline-offset: 0.2em; }
nav { position: relative; display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 0 clamp(12px, 1.6vw, 28px); padding: 0 var(--tepi) clamp(22px, 4svh, 44px); }
nav a { position: relative; padding: 14px 0; min-height: 76px; font-size: clamp(1rem, 1.35vw, 1.5rem); font-weight: 600; line-height: 1.15; letter-spacing: -0.015em; text-decoration: none; border-top: 2px solid var(--tinta); }
nav a::before { content: ''; position: absolute; inset: -2px 0 auto; height: 8px; background: var(--tinta); transform: scaleX(0); transform-origin: left; transition: transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1); }
nav a.aktif::before { transform: scaleX(1); }
@media (max-width: 900px) {
  nav { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  nav a { min-height: 62px; font-size: 1.1rem; }
}
@media (max-height: 520px) {
  header { padding-block: 6px; }
  nav { grid-template-columns: repeat(6, minmax(0, 1fr)); padding-bottom: 8px; }
  nav a { min-height: 48px; font-size: 0.85rem; padding: 10px 0 0; }
}
</style>
