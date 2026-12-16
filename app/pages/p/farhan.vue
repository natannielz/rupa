<script setup lang="ts">
// Halaman Farhan: papan mosaik, semua bagian terlihat sekaligus seperti meja kerja dari atas.
// Isinya dari app/anggota/farhan.ts. Tampilan di file ini bebas kamu ubah.
const p = useAnggota('farhan')
</script>

<template>
  <main :style="{ '--bg': p.colors.bg, '--ink': p.colors.ink }">
    <section class="nama">
      <NuxtLink to="/">Semua anggota</NuxtLink>
      <h1>{{ p.name }}</h1>
      <p v-if="p.role">{{ p.role }}</p>
    </section>
    <section class="foto"><FotoAnggota :data="p" /></section>
    <section class="objek"><RupaObjek :shape="p.rupa" :ink="p.colors.ink" /></section>
    <section class="bio">
      <p v-if="p.bio">{{ p.bio }}</p>
      <SlotIsi v-else>Tempat cerita singkat tentang Farhan</SlotIsi>
    </section>
    <section class="proyek">
      <h2>Proyek</h2>
      <div>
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
      </div>
    </section>
    <section class="pengalaman">
      <h2>Pengalaman</h2>
      <p v-for="e in p.experience" :key="e.role"><strong>{{ e.role }}</strong><br>{{ e.place }} {{ e.period }}</p>
      <SlotIsi v-if="!p.experience.length">Organisasi, kepanitiaan, atau magang</SlotIsi>
    </section>
    <section class="kontak">
      <h2>Kontak</h2>
      <a v-for="l in p.links" :key="l.url" :href="l.url" target="_blank" rel="noopener">{{ l.label }}</a>
      <SlotIsi v-if="!p.links.length">GitHub atau LinkedIn</SlotIsi>
    </section>
  </main>
</template>

<style scoped>
main {
  min-height: 100svh; padding: 14px; background: var(--ink); display: grid; gap: 14px;
  grid-template-columns: 4fr 3fr 5fr; grid-template-rows: minmax(300px, 1fr) auto auto;
  grid-template-areas: 'nama foto objek' 'bio foto proyek' 'kontak pengalaman proyek';
}
section { position: relative; min-width: 0; padding: 24px; border-radius: 26px; background: var(--kertas); overflow: hidden; display: grid; gap: 14px; align-content: start; }
.nama { grid-area: nama; background: var(--bg); align-content: space-between; font-weight: 600; }
.foto { grid-area: foto; padding: 0; }
.foto :deep(.foto) { position: absolute; inset: 0; height: 100%; aspect-ratio: auto; }
.objek { grid-area: objek; background: var(--bg); }
.bio { grid-area: bio; white-space: pre-line; }
.proyek { grid-area: proyek; }
.proyek > div { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr)); gap: 14px; }
.pengalaman { grid-area: pengalaman; }
.kontak { grid-area: kontak; background: #ffd649; }
h1 { color: var(--ink); font-size: clamp(3.4rem, 7vw, 8rem); font-weight: 600; letter-spacing: -0.06em; }
h2 { font-size: 1.5rem; font-weight: 650; }
h3 { font-size: 1.15rem; }
article { display: grid; gap: 8px; align-content: start; }
article img { border-radius: 14px; }
@media (max-width: 900px) {
  main { grid-template-columns: 1fr 1fr; grid-template-rows: none; grid-template-areas: 'nama nama' 'foto objek' 'bio bio' 'proyek proyek' 'pengalaman pengalaman' 'kontak kontak'; }
  .nama { min-height: 220px; }
  .foto, .objek { min-height: 240px; }
}
</style>
