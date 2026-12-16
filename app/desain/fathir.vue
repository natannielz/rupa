<script setup lang="ts">
import type { AnggotaLengkap, ProyekLengkap } from '~/composables/usePortofolio'

// Halaman Fathir: layar terbelah. Sisi kiri diam dan menunjukkan bagian yang sedang dibaca di sisi kanan.
// Isinya dari app/anggota/fathir.ts. Tampilan di file ini bebas kamu ubah.
// Yang tetap: prop `p`, emit `lihat` untuk lihat cepat proyek, dan slot `repo` untuk repo GitHub.
const { p } = defineProps<{ p: AnggotaLengkap }>()
const emit = defineEmits<{ lihat: [proyek: ProyekLengkap] }>()

const BAGIAN = [['kenalan', 'Kenalan'], ['proyek', 'Proyek'], ['pengalaman', 'Pengalaman'], ['repo', 'Repo GitHub'], ['kontak', 'Kontak']] as const
const aktif = ref('kenalan')
let pantau: IntersectionObserver | undefined
onMounted(() => {
  // A section is "being read" while it crosses the middle of the screen.
  pantau = new IntersectionObserver((lihat) => { for (const e of lihat) if (e.isIntersecting) aktif.value = e.target.id }, { rootMargin: '-45% 0px -50%' })
  for (const [id] of BAGIAN) pantau.observe(document.getElementById(id)!)
})
onBeforeUnmount(() => pantau?.disconnect())
</script>

<template>
  <div class="belah">
    <header>
      <div class="objek"><RupaObjek :shape="p.rupa" ink="#E2347C" /></div>
      <nav aria-label="Bagian halaman">
        <a v-for="[id, label] in BAGIAN" :key="id" :href="`#${id}`" :aria-current="aktif === id ? 'true' : undefined">{{ label }}</a>
      </nav>
      <div class="nama">
        <h1>{{ p.name }}</h1>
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
        <h2>Proyek</h2>
        <KartuProyek v-for="k in p.projects" :key="k.alamat" :proyek="k" @lihat="emit('lihat', k)" />
        <template v-if="!p.projects.length">
          <SlotIsi>Proyek pertama</SlotIsi>
          <SlotIsi>Proyek kedua</SlotIsi>
        </template>
      </section>
      <section id="pengalaman">
        <h2>Pengalaman</h2>
        <div v-for="e in p.experience" :key="e.role + e.period"><h3>{{ e.role }}</h3><p>{{ [e.place, e.period].filter(Boolean).join(', ') }}</p><p v-if="e.description">{{ e.description }}</p></div>
        <SlotIsi v-if="!p.experience.length">Organisasi, kepanitiaan, atau magang</SlotIsi>
      </section>
      <section id="repo">
        <h2>Repo GitHub</h2>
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
.objek { position: absolute; inset: 0 -8% 20% 18%; }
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
@media (max-width: 760px) {
  .belah { grid-template-columns: minmax(0, 1fr); }
  header { position: relative; height: 78svh; mask: none; }
  nav a[aria-current] { transform: none; }
}
</style>
