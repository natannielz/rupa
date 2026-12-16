<script setup lang="ts">
// Halaman Fathir: layar terbelah. Sisi kiri diam dengan objek dan nama, sisi kanan bergulir.
// Isinya dari app/anggota/fathir.ts. Tampilan di file ini bebas kamu ubah.
const p = useAnggota('fathir')
</script>

<template>
  <main :style="{ '--bg': p.colors.bg, '--ink': p.colors.ink }">
    <header>
      <NuxtLink to="/">Semua anggota</NuxtLink>
      <div class="objek"><RupaObjek :shape="p.rupa" ink="#E2347C" /></div>
      <div>
        <h1>{{ p.name }}</h1>
        <p v-if="p.role">{{ p.role }}</p>
      </div>
    </header>

    <div class="isi">
      <section class="kenalan">
        <FotoAnggota :data="p" />
        <p v-if="p.bio">{{ p.bio }}</p>
        <SlotIsi v-else>Tempat cerita singkat tentang Fathir</SlotIsi>
      </section>
      <section>
        <h2>Proyek</h2>
        <article v-for="k in p.projects" :key="k.title">
          <img v-if="k.image" :src="k.image" :alt="`Tampilan ${k.title}`">
          <h3>{{ k.title }}</h3>
          <p>{{ k.description }}</p>
          <a v-if="k.url" :href="k.url" target="_blank" rel="noopener">Buka {{ k.title }}</a>
        </article>
        <template v-if="!p.projects.length">
          <SlotIsi>Proyek pertama</SlotIsi>
          <SlotIsi>Proyek kedua</SlotIsi>
        </template>
      </section>
      <section>
        <h2>Pengalaman</h2>
        <p v-for="e in p.experience" :key="e.role"><strong>{{ e.role }}</strong><br>{{ e.place }} {{ e.period }}</p>
        <SlotIsi v-if="!p.experience.length">Organisasi, kepanitiaan, atau magang</SlotIsi>
      </section>
      <section>
        <h2>Kontak</h2>
        <a v-for="l in p.links" :key="l.url" :href="l.url" target="_blank" rel="noopener">{{ l.label }}</a>
        <SlotIsi v-if="!p.links.length">GitHub atau LinkedIn</SlotIsi>
      </section>
    </div>
  </main>
</template>

<style scoped>
main { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); background: var(--bg); }
header { position: sticky; top: 0; height: 100svh; padding: 20px clamp(20px, 3.4vw, 52px) 36px; background: var(--ink); color: var(--bg); display: flex; flex-direction: column; justify-content: space-between; font-weight: 600; overflow: hidden; }
.objek { position: absolute; inset: 4% 0 22%; }
header > a { position: relative; align-self: flex-start; }
header > div:last-child { position: relative; }
h1 { font-size: clamp(3.6rem, 11vw, 12rem); font-weight: 500; font-stretch: 88%; letter-spacing: -0.065em; line-height: 0.85; }
.isi { padding: clamp(28px, 5vw, 80px) clamp(20px, 5vw, 80px); display: grid; gap: clamp(64px, 8vw, 120px); }
section, article { display: grid; gap: 18px; }
.kenalan { gap: 28px; font-size: 1.25rem; white-space: pre-line; }
.kenalan :deep(.foto) { width: min(100%, 380px); }
h2 { color: var(--ink); font-size: clamp(2rem, 3.4vw, 3.4rem); font-weight: 500; letter-spacing: -0.05em; }
h3 { font-size: 1.5rem; }
header :focus-visible { outline-color: var(--bg); }
@media (max-width: 760px) { main { grid-template-columns: minmax(0, 1fr); } header { position: relative; height: 74svh; } }
</style>
