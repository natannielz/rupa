<script setup lang="ts">
import type { AnggotaLengkap, ProyekLengkap } from '~/composables/usePortofolio'

// Halaman Fahry: poster konser. Singa kertas di tengah sinar yang berputar; foto ada di bawahnya bersama cerita.
// Isinya dari app/anggota/fahry.ts. Tampilan di file ini bebas kamu ubah.
// Yang tetap: prop `p`, emit `lihat` untuk lihat cepat proyek, dan slot `repo` untuk repo GitHub.
defineProps<{ p: AnggotaLengkap }>()
const emit = defineEmits<{ lihat: [proyek: ProyekLengkap] }>()
</script>

<template>
  <div class="poster">
    <header>
      <div class="sinar hidup" aria-hidden="true" />
      <div class="taburan hidup" aria-hidden="true"><i v-for="n in 26" :key="n" class="konfeti" :style="serpih(n)" /></div>
      <div class="singa hidup"><MaskotKertas nama="fahry" :frame="0" /></div>
      <h1><HurufNama :teks="p.name" /></h1>
      <p v-if="p.role">{{ p.role }}</p>
    </header>

    <section class="sempit">
      <div class="bulat"><FotoAnggota :data="p" /></div>
      <p v-if="p.bio" class="bio">{{ p.bio }}</p>
        <SlotIsi v-else>Tempat cerita singkat tentang Fahry</SlotIsi>
    </section>
    <section class="proyek">
      <h2>Proyek</h2>
      <div>
        <KartuProyek v-for="k in p.projects" :key="k.alamat" :proyek="k" @lihat="emit('lihat', k)" />
        <template v-if="!p.projects.length">
          <SlotIsi>Proyek pertama</SlotIsi>
          <SlotIsi>Proyek kedua</SlotIsi>
          <SlotIsi>Proyek ketiga</SlotIsi>
        </template>
      </div>
    </section>
    <section class="sempit">
      <h2>Pengalaman</h2>
      <div v-for="e in p.experience" :key="e.role + e.period"><h3>{{ e.role }}</h3><p>{{ [e.place, e.period].filter(Boolean).join(', ') }}</p><p v-if="e.description">{{ e.description }}</p></div>
        <SlotIsi v-if="!p.experience.length">Organisasi, kepanitiaan, atau magang</SlotIsi>
    </section>
    <section class="repo">
      <h2>Repo GitHub</h2>
      <slot name="repo" />
    </section>
    <section class="sempit">
      <h2>Kontak</h2>
      <a v-for="l in p.links" :key="l.url" :href="l.url" target="_blank" rel="noopener">{{ l.label }}</a>
        <SlotIsi v-if="!p.links.length">GitHub atau LinkedIn</SlotIsi>
    </section>
  </div>
</template>

<style scoped>
.poster { text-align: center; }
header { position: relative; min-height: calc(100svh - var(--nav)); padding: 0 var(--tepi) 28px; display: grid; grid-template-rows: 1fr auto auto; justify-items: center; gap: 10px; font-weight: 600; overflow: hidden; }
.sinar { position: absolute; left: 50%; top: 38%; width: 240vmax; aspect-ratio: 1; margin: -120vmax 0 0 -120vmax; background: repeating-conic-gradient(#ffc21f 0 7.5deg, transparent 7.5deg 15deg); animation: putar 90s linear infinite; }
@keyframes putar { to { transform: rotate(1turn); } }
.singa { position: relative; align-self: center; width: min(54svh, 80vw); filter: drop-shadow(0 22px 26px rgb(120 60 0 / 0.35)); }
.bulat { position: relative; justify-self: center; width: min(260px, 60vw); aspect-ratio: 1; border-radius: 50%; overflow: hidden; border: 8px solid var(--ink); }
.bulat :deep(.foto) { height: 100%; aspect-ratio: 1; }
.bulat :deep(span) { font-size: 0.75rem; bottom: 12%; }
h1, header p { position: relative; }
h1 { color: var(--ink); font-size: min(26vw, 32svh); font-weight: 900; font-stretch: 125%; letter-spacing: -0.06em; line-height: 0.8; padding-bottom: 0.14em; text-shadow: 0.035em 0.035em 0 var(--tinta); }
h2 { color: var(--ink); font-size: clamp(2.4rem, 5.4vw, 5.4rem); font-weight: 900; font-stretch: 125%; letter-spacing: -0.05em; }
h3 { font-size: 1.4rem; }
.sempit { max-width: 760px; margin: 0 auto; padding: 76px var(--tepi); display: grid; gap: 24px; }
.bio { font-size: 1.35rem; white-space: pre-line; }
.proyek, .repo { padding: 92px var(--tepi); display: grid; gap: 44px; }
/* Torn ticket edge. */
.proyek { background: var(--ink); color: #fff; --gigi: conic-gradient(from 135deg at top, #0000, #000 1deg 89deg, #0000 90deg) top / 34px 17px repeat-x, conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) bottom / 34px 17px repeat-x, linear-gradient(#000 0 0) center / 100% calc(100% - 33px) no-repeat; mask: var(--gigi); }
.proyek h2 { color: var(--bg); }
.proyek > div { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 270px), 1fr)); gap: 32px; }
.repo { background: var(--kertas); }
@media (prefers-reduced-motion: reduce) { .sinar { animation: none; } }
/* The name is stamped on, the lion sinks behind it, and the tickets land crooked. */
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .singa { animation: turun linear both; animation-timeline: scroll(root); animation-range: 0 80svh; }
    .bulat { animation: gulung linear both; animation-timeline: view(); animation-range: entry 0% cover 45%; }
    .proyek > div > * { animation: tiket linear both; animation-timeline: view(); animation-range: entry 0% cover 35%; }
    .proyek > div > :nth-child(even) { --arah: -1; }
  }
}
@keyframes cap { from { scale: 1.5; opacity: 0; } }
@keyframes turun { to { translate: 0 22svh; scale: 0.8; } }
@keyframes gulung { from { translate: -40vw 0; rotate: -200deg; } }
@keyframes tiket { from { translate: 0 90px; rotate: calc(var(--arah, 1) * 7deg); } }
.konfeti { position: absolute; left: var(--x); top: -6%; width: calc(14px * var(--besar)); height: calc(24px * var(--besar)); background: var(--ink); }
.konfeti:nth-child(3n) { background: #fff; }
.konfeti:nth-child(3n + 1) { background: var(--tinta); border-radius: 50%; height: calc(14px * var(--besar)); }
@media (prefers-reduced-motion: no-preference) {
  h1 :deep(.huruf) { animation: cap 0.45s cubic-bezier(0.2, 1.5, 0.4, 1) calc(0.15s + var(--i) * 110ms) backwards; transition: translate 0.25s cubic-bezier(0.2, 1.8, 0.4, 1); }
  h1 :deep(.huruf:hover) { translate: 0 -0.09em; }
  .konfeti { animation: hujan var(--lama) linear var(--tunda) infinite; }
  /* The lion nods to the beat. */
  .singa > * { animation: angguk 1.2s cubic-bezier(0.4, 0, 0.3, 1) infinite alternate; transform-origin: 50% 70%; }
}
@keyframes hujan { from { transform: rotate(var(--putar)) rotateX(0); } to { transform: translate(60px, 112svh) rotate(calc(var(--putar) + 300deg)) rotateX(1080deg); } }
@keyframes angguk { from { rotate: -4deg; scale: 0.98; } to { rotate: 4deg; scale: 1.03; } }
</style>
