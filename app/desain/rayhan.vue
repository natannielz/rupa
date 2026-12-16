<script setup lang="ts">
import type { AnggotaLengkap, ProyekLengkap } from '~/composables/usePortofolio'

// Halaman M Rayhan Garci: laut. Paus kertas berenang di antara tiga lapis gelombang, di bawah nama raksasa.
// Isinya dari app/anggota/rayhan.ts. Tampilan di file ini bebas kamu ubah.
// Yang tetap: prop `p`, emit `lihat` untuk lihat cepat proyek, dan slot `repo` untuk repo GitHub.
defineProps<{ p: AnggotaLengkap }>()
const emit = defineEmits<{ lihat: [proyek: ProyekLengkap] }>()
</script>

<template>
  <div>
    <header>
      <h1>{{ p.name }}</h1>
      <!-- Each wave is twice as wide as it needs to be, so sliding it by half loops without a seam. -->
      <svg v-for="n in 3" :key="n" class="ombak" :class="`o${n}`" viewBox="0 0 2400 120" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 50Q150 0 300 50T600 50T900 50T1200 50T1500 50T1800 50T2100 50T2400 50V120H0Z" />
      </svg>
      <div class="paus"><MaskotKertas nama="rayhan" /></div>
    </header>

    <div class="kolom">
      <section>
        <FotoAnggota :data="p" />
        <p v-if="p.role" class="peran">{{ p.role }}</p>
        <p v-if="p.bio" class="bio">{{ p.bio }}</p>
        <SlotIsi v-else>Tempat cerita singkat tentang Rayhan</SlotIsi>
      </section>
      <section>
        <h2>Proyek</h2>
        <KartuProyek v-for="k in p.projects" :key="k.alamat" :proyek="k" @lihat="emit('lihat', k)" />
        <template v-if="!p.projects.length">
          <SlotIsi>Proyek pertama</SlotIsi>
          <SlotIsi>Proyek kedua</SlotIsi>
        </template>
      </section>
      <section>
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
  </div>
</template>

<style scoped>
header { --paus: min(40vw, 66svh); position: relative; height: max(94svh - var(--nav), 440px); background: var(--bg); overflow: hidden; }
h1 { position: absolute; left: var(--tepi); bottom: calc(var(--paus) * 0.53 + 64px); color: var(--ink); font-size: min(17.5vw, 46svh); font-weight: 900; font-stretch: 75%; letter-spacing: -0.045em; line-height: 0.82; white-space: nowrap; }
.ombak { position: absolute; left: 0; bottom: -1px; width: 200%; height: 150px; fill: var(--ink); opacity: 0.35; animation: hanyut 22s linear infinite; }
/* Swims between the waves: behind the front two, in front of the far one. */
.paus { position: absolute; right: 12vw; bottom: 46px; width: var(--paus); animation: ayun 7s ease-in-out infinite alternate; }
@keyframes ayun { from { transform: translate(5vw, 8px) rotate(-2.5deg); } to { transform: translate(-5vw, -6px) rotate(2deg); } }
.o2, .o3 { z-index: 1; }
.o2 { height: 110px; opacity: 0.8; animation-duration: 15s; animation-direction: reverse; }
.o3 { height: 62px; fill: #06402c; opacity: 1; animation-duration: 10s; }
@keyframes hanyut { to { transform: translateX(-50%); } }
.kolom { display: grid; grid-template-columns: 4fr 5fr 3fr; gap: 64px clamp(24px, 4vw, 64px); padding: clamp(56px, 7vw, 110px) var(--tepi); background: #06402c; color: #fff; }
section { display: grid; gap: 18px; align-content: start; min-width: 0; }
.lebar { grid-column: 1 / -1; }
h2 { color: var(--bg); font-size: 2.6rem; font-weight: 850; font-stretch: 75%; }
h2:not(:first-child) { margin-top: 28px; }
h3 { font-size: 1.3rem; }
.peran { font-size: 1.3rem; font-weight: 650; }
.bio { white-space: pre-line; }
.kolom :focus-visible { outline-color: var(--bg); }
@media (max-width: 900px) { .kolom { grid-template-columns: minmax(0, 1fr); } }
@media (max-width: 900px) and (orientation: portrait) { header { --paus: 74vw; height: 56svh; } .ombak { width: 400%; } }
@media (prefers-reduced-motion: reduce) { .ombak, .paus { animation: none; } }
/* Scrolling makes the whale dive and the columns surface at different depths. */
@media (prefers-reduced-motion: no-preference) { @supports (animation-timeline: view()) {
  .paus { animation: ayun 7s ease-in-out infinite alternate, selam linear both; animation-timeline: auto, scroll(root); animation-range: normal, 0 90svh; }
  .kolom section { animation: naik linear both; animation-timeline: view(); animation-range: entry 0% entry 100%; }
  .kolom section:nth-child(2) { --dalam: 120px; }
  .kolom section:nth-child(3) { --dalam: 180px; }
} }
@keyframes selam { to { translate: -14vw 24svh; rotate: -14deg; } }
@keyframes naik { from { translate: 0 var(--dalam, 60px); opacity: 0.3; } }
</style>
