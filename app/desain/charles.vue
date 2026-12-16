<script setup lang="ts">
import type { AnggotaLengkap, ProyekLengkap } from '~/composables/usePortofolio'

// Halaman Charles Prayoga: galeri seni yang berjalan ke samping. Semua isi digantung di dinding dalam bingkai.
// Isinya dari app/anggota/charles.ts. Tampilan di file ini bebas kamu ubah.
// Yang tetap: prop `p`, emit `lihat` untuk lihat cepat proyek, dan slot `repo` untuk repo GitHub.
const { p } = defineProps<{ p: AnggotaLengkap }>()
const emit = defineEmits<{ lihat: [proyek: ProyekLengkap] }>()

const jalur = useTemplateRef('jalur')
/** How far along the gallery the visitor is, 0-1. */
const maju = ref(0)
/** The flamingo takes a step every 90 px. */
const langkah = ref(0)
const ukur = () => { const j = jalur.value!; maju.value = j.scrollLeft / Math.max(1, j.scrollWidth - j.clientWidth); langkah.value = Math.floor(j.scrollLeft / 90) }
const jalan = (arah: number) => jalur.value?.scrollBy({ left: arah * jalur.value.clientWidth * 0.8, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
</script>

<template>
  <div class="galeri">
    <div ref="jalur" class="jalur" tabindex="0" role="region" :aria-label="`Galeri ${p.name}, geser ke samping`" @scroll.passive="ukur">
      <section class="buka">
        <div class="objek"><RupaObjek :shape="p.rupa" :ink="p.colors.ink" :art="karya(p)" /></div>
        <h1>{{ p.name }}</h1>
        <p v-if="p.role">{{ p.role }}</p>
      </section>
      <section class="potret"><div class="bingkai"><FotoAnggota :data="p" /></div></section>
      <section class="sedang">
        <h2>Tentang</h2>
        <p v-if="p.bio" class="bio">{{ p.bio }}</p>
        <SlotIsi v-else>Tempat cerita singkat tentang Charles</SlotIsi>
      </section>
      <section v-for="k in p.projects" :key="k.alamat" class="karya"><div class="bingkai"><KartuProyek :proyek="k" @lihat="emit('lihat', k)" /></div></section>
      <template v-if="!p.projects.length">
        <section v-for="n in ['pertama', 'kedua']" :key="n" class="karya"><div class="bingkai"><SlotIsi>Proyek {{ n }} digantung di sini</SlotIsi></div></section>
      </template>
      <section class="sedang">
        <h2>Pengalaman</h2>
        <div v-for="e in p.experience" :key="e.role + e.period"><h3>{{ e.role }}</h3><p>{{ [e.place, e.period].filter(Boolean).join(', ') }}</p><p v-if="e.description">{{ e.description }}</p></div>
        <SlotIsi v-if="!p.experience.length">Organisasi, kepanitiaan, atau magang</SlotIsi>
        <h2>Kontak</h2>
        <a v-for="l in p.links" :key="l.url" :href="l.url" target="_blank" rel="noopener">{{ l.label }}</a>
        <SlotIsi v-if="!p.links.length">GitHub atau LinkedIn</SlotIsi>
      </section>
      <section class="lebar">
        <h2>Repo GitHub</h2>
        <slot name="repo" />
      </section>
    </div>
    <div class="kendali">
      <button type="button" class="pil" :disabled="maju < 0.01" @click="jalan(-1)">Mundur</button>
      <span class="rel" aria-hidden="true"><i :style="{ transform: `scaleX(${maju})` }" /><MaskotKertas nama="charles" :frame="langkah" class="tamu" :style="{ left: `${maju * 100}%` }" /></span>
      <button type="button" class="pil" :disabled="maju > 0.99" @click="jalan(1)">Lanjut</button>
    </div>
  </div>
</template>

<style scoped>
/* A wall, a skirting line and a floor. */
.galeri { height: calc(100svh - var(--nav)); min-height: 460px; display: flex; flex-direction: column; background: linear-gradient(var(--bg) 84%, var(--ink) 84% 85%, #d98aa8 85%); }
.jalur { flex: 1; min-height: 0; display: flex; overflow: auto hidden; scrollbar-width: none; }
.jalur:focus-visible { outline-offset: -6px; }
section { flex: none; height: 84svh; max-height: 92%; padding: 0 clamp(24px, 4vw, 64px); display: grid; gap: 16px; align-content: center; overflow-y: auto; scrollbar-width: thin; }
.buka { position: relative; width: 86vw; align-content: end; padding-bottom: 5svh; overflow: hidden; }
.objek { position: absolute; inset: 0 0 24%; }
h1 { position: relative; color: var(--ink); font-size: clamp(3rem, 9vw, 9.6rem); font-weight: 250; letter-spacing: -0.055em; line-height: 0.95; }
h2 { color: var(--ink); font-size: clamp(2rem, 3vw, 3.2rem); font-weight: 350; letter-spacing: -0.04em; }
h2:not(:first-child) { margin-top: 28px; }
h3 { font-size: 1.25rem; }
.sedang { width: min(86vw, 520px); }
.lebar { width: min(92vw, 980px); }
.bio { font-size: 1.2rem; white-space: pre-line; }
/* Frame with a mat, hung from a nail by two cords. */
.bingkai { position: relative; padding: clamp(18px, 2.4vw, 34px); background: #fff; border: 14px solid var(--ink); box-shadow: 0 24px 40px rgb(90 10 35 / 0.35); margin-top: 60px; }
.bingkai::before { content: ''; position: absolute; left: 50%; top: -49px; width: 74px; height: 74px; border: solid var(--ink); border-width: 3px 0 0 3px; transform: translateX(-50%) scaleX(1.9) rotate(45deg); transform-origin: center; clip-path: polygon(0 0, 100% 0, 0 100%); }
section:has(.bingkai) { overflow: visible; }
.potret { width: min(78vw, 46svh); min-width: 270px; }
.karya { width: min(84vw, 560px); }
.kendali { --tamu: clamp(76px, 8vw, 112px); display: flex; align-items: center; gap: clamp(8px, 2vw, 20px); padding: 10px var(--tepi) 14px; }
.kendali .pil { background: var(--kertas); }
.kendali .pil:disabled { opacity: 0.45; cursor: default; }
.rel { position: relative; flex: 1; margin: 0 calc(var(--tamu) / 2); height: 6px; background: rgb(255 255 255 / 0.6); }
/* The sheet faces left; the visitor walks right. */
.tamu { position: absolute; bottom: 4px; width: var(--tamu); transform: translateX(-50%) scaleX(-1); pointer-events: none; filter: drop-shadow(0 6px 5px rgb(90 10 35 / 0.3)); }
.rel i { display: block; height: 100%; background: var(--ink); transform-origin: left; }
/* Frames swing on their nail as they come into view; the gallery scrolls sideways, hence inline. */
@media (prefers-reduced-motion: no-preference) { @supports (animation-timeline: view()) {
  .bingkai { transform-origin: 50% -49px; animation: ayun linear both; animation-timeline: view(inline); animation-range: entry 0% cover 50%; }
} }
@keyframes ayun { from { transform: rotate(7deg); } 55% { transform: rotate(-3deg); } 80% { transform: rotate(1deg); } to { transform: none; } }
</style>
