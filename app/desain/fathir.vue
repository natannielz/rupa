<script setup lang="ts">
import type { AnggotaLengkap, ProyekLengkap } from '~/composables/usePortofolio'

// Halaman Fathir: layar terbelah. Sisi kiri diam dan menunjukkan bagian yang sedang dibaca; rubah kertasnya ganti pose di tiap bagian.
// Isinya dari app/anggota/fathir.ts. Tampilan di file ini bebas kamu ubah.
// Yang tetap: prop `p`, emit `lihat` untuk lihat cepat proyek, dan slot `repo` untuk repo GitHub.
const { p } = defineProps<{ p: AnggotaLengkap }>()
const emit = defineEmits<{ lihat: [proyek: ProyekLengkap] }>()

const BAGIAN = [['kenalan', 'Kenalan'], ['proyek', 'Proyek'], ['pengalaman', 'Pengalaman'], ['repo', 'Repo GitHub'], ['kontak', 'Kontak']] as const
const aktif = ref<string>('kenalan')
/** The section picked in the menu; the last ones are too short to reach the top of the screen. */
let dituju: string | undefined
// The last section whose top has passed the upper third; the end of the page means the picked one, or the last.
function baca() {
  const habis = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2
  if (habis) aktif.value = dituju ?? 'kontak'
  else {
    dituju = undefined
    aktif.value = BAGIAN.findLast(([id]) => document.getElementById(id)!.getBoundingClientRect().top < innerHeight / 3)?.[0] ?? 'kenalan'
  }
}
onMounted(() => { baca(); addEventListener('scroll', baca, { passive: true }) })
onBeforeUnmount(() => removeEventListener('scroll', baca))
</script>

<template>
  <div class="belah">
    <header>
      <div class="taburan hidup" aria-hidden="true"><svg v-for="n in 12" :key="n" class="daun" viewBox="0 0 40 40" :style="serpih(n)"><path d="M2 38 8 14 26 4 38 2 36 16 26 32Z" /></svg></div>
      <div class="rubah"><MaskotKertas :key="aktif" nama="fathir" :frame="BAGIAN.findIndex(([id]) => id === aktif)" /></div>
      <nav aria-label="Bagian halaman">
        <a v-for="[id, label] in BAGIAN" :key="id" :href="`#${id}`" :aria-current="aktif === id ? 'true' : undefined" @click="dituju = aktif = id">{{ label }}</a>
      </nav>
      <div class="nama">
        <h1><HurufNama :teks="p.name" /></h1>
        <p v-if="p.role">{{ p.role }}</p>
      </div>
    </header>

    <div class="isi">
      <section id="kenalan" class="kenalan">
        <FotoAnggota :data="p" />
        <p v-if="p.bio" class="bio">{{ p.bio }}</p>
        <SlotIsi v-else>Tempat cerita singkat tentang Fathir</SlotIsi>
      </section>
      <section id="proyek">
        <h2 class="tulis">Proyek</h2>
        <KartuProyek v-for="k in p.projects" :key="k.alamat" :proyek="k" @lihat="emit('lihat', k)" />
        <template v-if="!p.projects.length">
          <SlotIsi>Proyek pertama</SlotIsi>
          <SlotIsi>Proyek kedua</SlotIsi>
        </template>
      </section>
      <section id="pengalaman">
        <h2 class="tulis">Pengalaman</h2>
        <div v-for="e in p.experience" :key="e.role + e.period"><h3>{{ e.role }}</h3><p>{{ [e.place, e.period].filter(Boolean).join(', ') }}</p><p v-if="e.description">{{ e.description }}</p></div>
        <SlotIsi v-if="!p.experience.length">Organisasi, kepanitiaan, atau magang</SlotIsi>
      </section>
      <section id="repo">
        <h2 class="tulis">Repo GitHub</h2>
        <slot name="repo" />
      </section>
      <section id="kontak">
        <h2>Kontak</h2>
        <a v-for="l in p.links" :key="l.url" :href="l.url" target="_blank" rel="noopener">{{ l.label }}</a>
        <SlotIsi v-if="!p.links.length">GitHub atau LinkedIn</SlotIsi>
      </section>
    </div>
  </div>
</template>

<style scoped>
.belah { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
/* The zigzag edge makes the dark half look cut with pinking shears. */
header { position: sticky; top: 0; height: 100svh; padding: 32px clamp(20px, 3.4vw, 52px) calc(var(--nav) + 28px); background: var(--ink); color: var(--bg); display: flex; flex-direction: column; justify-content: space-between; font-weight: 600; overflow: hidden; mask: conic-gradient(from 225deg at right, #000 90deg, #0000 0) right / 22px 44px repeat-y, linear-gradient(#000 0 0) left / calc(100% - 21px) 100% no-repeat; }
/* A paper sun, so the burgundy fox stands clear of the burgundy wall. */
.rubah { position: absolute; right: clamp(20px, 5vw, 80px); top: 43%; width: min(27vw, 46svh); aspect-ratio: 1; transform: translateY(-50%); display: grid; align-items: end; border-radius: 50%; background: var(--bg); }
.rubah > * { width: 92%; margin: 0 auto 9%; filter: drop-shadow(0 14px 12px rgb(90 10 30 / 0.35)); }
nav { position: relative; display: grid; justify-items: start; }
nav a { display: flex; align-items: center; min-height: 40px; text-decoration: none; opacity: 0.75; transition: transform 0.35s, opacity 0.35s; transform-origin: left; }
nav a:hover { opacity: 1; text-decoration: underline; }
nav a[aria-current] { opacity: 1; transform: scale(1.55); }
.nama { position: relative; }
h1 { font-size: clamp(4rem, 12.5vw, 13.5rem); font-weight: 500; font-stretch: 88%; letter-spacing: -0.065em; line-height: 0.85; }
.isi { padding: clamp(28px, 5vw, 80px) clamp(20px, 5vw, 80px) 20svh; display: grid; gap: clamp(72px, 9vw, 140px); }
section { display: grid; gap: 20px; min-width: 0; scroll-margin-top: 40px; }
.kenalan { gap: 28px; font-size: 1.25rem; white-space: pre-line; }
.kenalan :deep(.foto) { width: min(100%, 420px); border: 12px solid var(--kertas); transform: rotate(-2.5deg); box-shadow: 0 24px 50px rgb(138 28 60 / 0.3); }
h2 { color: var(--ink); font-size: clamp(2.2rem, 4vw, 4rem); font-weight: 500; letter-spacing: -0.055em; }
h3 { font-size: 1.5rem; }
header :focus-visible { outline-color: var(--bg); }
@media (max-height: 520px) and (min-width: 761px) { header { padding-top: 12px; } h1 { font-size: 3.4rem; } }
@media (max-width: 760px) {
  .belah { grid-template-columns: minmax(0, 1fr); }
  header { position: relative; height: 78svh; padding-bottom: 28px; mask: none; }
  .rubah { width: 52vw; top: 46%; }
  h1 { font-size: 26vw; }
  nav a[aria-current] { transform: none; }
}
/* The fox hops into each new pose, and the photo straightens and tilts the other way as it leaves. */
@media (prefers-reduced-motion: no-preference) {
  .rubah > * { animation: lompat 0.5s cubic-bezier(0.3, 0.7, 0.3, 1); }
  @supports (animation-timeline: view()) {
    .kenalan :deep(.foto) { animation: miring linear both; animation-timeline: view(); animation-range: contain 40% exit 100%; }
  }
}
@keyframes lompat { 45% { translate: 0 -16%; rotate: -5deg; } }
@keyframes miring { to { rotate: 6deg; } }
/* Kept to the right, clear of the menu. */
.daun { position: absolute; left: calc(38% + var(--x) * 0.6); top: -10%; width: calc(34px * var(--besar)); fill: var(--bg); opacity: 0.55; }
.daun:nth-child(3n) { fill: #ffd649; }
@media (prefers-reduced-motion: no-preference) {
  h1 :deep(.huruf) { animation: iris 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) calc(0.1s + var(--i) * 80ms) backwards; }
  h1 :deep(.huruf:nth-child(even)) { --dari: -1; }
  .daun { animation: gugur var(--lama) linear var(--tunda) infinite; }
  @supports (animation-timeline: view()) {
    /* The shears keep cutting: the zigzag runs down the edge with the scroll. */
    header { animation: gunting linear both; animation-timeline: scroll(root); }
    .isi :deep(article), .isi section > div { animation: lipat linear both; animation-timeline: view(); animation-range: entry 0% cover 25%; transform-origin: left; }
  }
}
@keyframes iris { from { clip-path: inset(0 0 100%); translate: 0 calc(var(--dari, 1) * 0.5em); } to { clip-path: inset(-20%); } }
@keyframes gugur { from { transform: rotate(var(--putar)); } 50% { transform: translate(-70px, 55svh) rotate(calc(var(--putar) + 200deg)) rotateY(180deg); } to { transform: translate(20px, 116svh) rotate(calc(var(--putar) + 340deg)) rotateY(360deg); } }
@keyframes gunting { from { mask-position: 100% 0, 0 0; } to { mask-position: 100% 880px, 0 0; } }
@keyframes lipat { from { transform: perspective(900px) rotateY(-24deg); } }
</style>
