<script setup lang="ts">
// Halaman Charles Prayoga: pameran yang berjalan ke samping, satu panel untuk tiap bagian.
// Isinya dari app/anggota/charles.ts. Tampilan di file ini bebas kamu ubah.
const p = useAnggota('charles')
</script>

<template>
  <main tabindex="0" :aria-label="`Portofolio ${p.name}, geser ke samping`" :style="{ '--bg': p.colors.bg, '--ink': p.colors.ink }">
    <section class="buka">
      <NuxtLink to="/">Semua anggota</NuxtLink>
      <div class="objek"><RupaObjek :shape="p.rupa" :ink="p.colors.ink" :art="karya(p)" /></div>
      <div>
        <h1>{{ p.name }}</h1>
        <p>{{ p.role || 'Geser ke samping untuk berkeliling.' }}</p>
      </div>
    </section>

    <section class="potret">
      <FotoAnggota :data="p" />
      <div>
        <h2>Tentang</h2>
        <p v-if="p.bio">{{ p.bio }}</p>
        <SlotIsi v-else>Tempat cerita singkat tentang Charles</SlotIsi>
      </div>
    </section>

    <section v-for="k in p.projects" :key="k.title" class="karya">
      <img v-if="k.image" :src="k.image" :alt="`Tampilan ${k.title}`">
      <h2>{{ k.title }}</h2>
      <p>{{ k.description }}</p>
      <a v-if="k.url" :href="k.url" target="_blank" rel="noopener">Buka {{ k.title }}</a>
    </section>
    <section v-if="!p.projects.length" class="karya">
      <h2>Proyek</h2>
      <SlotIsi>Tiap proyek mendapat satu panel sebesar ini</SlotIsi>
    </section>

    <section class="akhir">
      <h2>Pengalaman</h2>
      <ul v-if="p.experience.length">
        <li v-for="e in p.experience" :key="e.role"><strong>{{ e.role }}</strong> {{ e.place }} {{ e.period }}</li>
      </ul>
      <SlotIsi v-else>Organisasi, kepanitiaan, atau magang</SlotIsi>
      <h2>Kontak</h2>
      <ul v-if="p.links.length"><li v-for="l in p.links" :key="l.url"><a :href="l.url" target="_blank" rel="noopener">{{ l.label }}</a></li></ul>
      <SlotIsi v-else>GitHub atau LinkedIn</SlotIsi>
    </section>
  </main>
</template>

<style scoped>
main { height: 100svh; display: flex; overflow: auto hidden; scroll-snap-type: x proximity; background: var(--bg); }
section { flex: none; height: 100%; padding: 24px clamp(24px, 4vw, 64px); scroll-snap-align: start; overflow-y: auto; }
.buka { position: relative; width: 88vw; display: flex; flex-direction: column; justify-content: space-between; font-weight: 600; overflow: hidden; }
.buka > a { position: relative; align-self: flex-start; }
.objek { position: absolute; inset: 4% 0 20%; }
h1 { position: relative; color: var(--ink); font-size: clamp(2.8rem, 8vw, 8.6rem); font-weight: 300; letter-spacing: -0.05em; line-height: 0.95; }
.buka p { position: relative; margin-top: 12px; }
h2 { color: var(--ink); font-size: clamp(2rem, 3.4vw, 3.6rem); font-weight: 350; letter-spacing: -0.04em; }
.potret { width: min(88vw, 1000px); background: var(--kertas); display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 48px; align-items: center; }
.potret div { display: grid; gap: 20px; }
.potret p { white-space: pre-line; }
.karya { width: min(88vw, 900px); background: var(--ink); color: #fff; display: grid; gap: 20px; align-content: center; }
.karya h2 { color: var(--bg); }
.karya img { max-height: 52svh; object-fit: cover; object-position: top; }
.akhir { width: min(88vw, 620px); display: grid; gap: 18px; align-content: center; }
.akhir li { padding: 10px 0; }
@media (max-width: 760px) { .potret { grid-template-columns: minmax(0, 1fr); align-content: center; gap: 20px; } .potret :deep(.foto) { width: 60%; } }
</style>
