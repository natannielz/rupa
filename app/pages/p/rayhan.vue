<script setup lang="ts">
// Halaman M Rayhan Garci: spanduk lebar dengan nama raksasa, lalu isi berjajar seperti kolom koran.
// Isinya dari app/anggota/rayhan.ts. Tampilan di file ini bebas kamu ubah.
const p = useAnggota('rayhan')
</script>

<template>
  <main :style="{ '--bg': p.colors.bg, '--ink': p.colors.ink }">
    <header>
      <NuxtLink to="/">Semua anggota</NuxtLink>
      <div class="objek"><RupaObjek :shape="p.rupa" :ink="p.colors.ink" /></div>
      <h1>{{ p.name }}</h1>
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
        <article v-for="e in p.experience" :key="e.role">
          <h3>{{ e.role }}</h3>
          <p>{{ e.place }} {{ e.period }}</p>
          <p v-if="e.description">{{ e.description }}</p>
        </article>
        <SlotIsi v-if="!p.experience.length">Organisasi, kepanitiaan, atau magang</SlotIsi>
        <h2>Kontak</h2>
        <a v-for="l in p.links" :key="l.url" :href="l.url" target="_blank" rel="noopener">{{ l.label }}</a>
        <SlotIsi v-if="!p.links.length">GitHub atau LinkedIn</SlotIsi>
      </section>
    </div>
  </main>
</template>

<style scoped>
main { background: var(--kertas); }
header { position: relative; height: 92svh; padding: 20px var(--tepi); background: var(--bg); overflow: hidden; display: flex; flex-direction: column; justify-content: space-between; font-weight: 600; }
.objek { position: absolute; inset: 6% -10% 24%; }
header a, h1 { position: relative; align-self: flex-start; }
h1 { color: var(--ink); font-size: min(17.5vw, 46svh); font-weight: 900; font-stretch: 75%; letter-spacing: -0.045em; line-height: 1; margin-bottom: 0.04em; white-space: nowrap; }
.kolom { display: grid; grid-template-columns: 4fr 5fr 3fr; gap: 56px clamp(24px, 4vw, 64px); padding: clamp(56px, 7vw, 110px) var(--tepi); }
section, article { display: grid; gap: 16px; align-content: start; }
article { padding-bottom: 28px; }
h2 { color: var(--ink); font-size: 2.2rem; font-weight: 800; font-stretch: 75%; }
h3 { font-size: 1.4rem; line-height: 1.15; }
.peran { font-size: 1.3rem; font-weight: 650; }
.bio { white-space: pre-line; }
@media (max-width: 900px) { .kolom { grid-template-columns: minmax(0, 1fr); } header { height: 70svh; } }
</style>
