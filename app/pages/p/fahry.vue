<script setup lang="ts">
// Halaman Fahry: poster simetris, foto bulat di tengah bola kertas.
// Isinya dari app/anggota/fahry.ts. Tampilan di file ini bebas kamu ubah.
const p = useAnggota('fahry')
</script>

<template>
  <main :style="{ '--bg': p.colors.bg, '--ink': p.colors.ink }">
    <header>
      <NuxtLink to="/">Semua anggota</NuxtLink>
      <div class="bola">
        <RupaObjek :shape="p.rupa" :ink="p.colors.ink" />
        <div class="bulat"><FotoAnggota :data="p" /></div>
      </div>
      <h1>{{ p.name }}</h1>
      <p v-if="p.role">{{ p.role }}</p>
    </header>

    <section class="bio">
      <p v-if="p.bio">{{ p.bio }}</p>
      <SlotIsi v-else>Tempat cerita singkat tentang Fahry</SlotIsi>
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
          <SlotIsi>Proyek ketiga</SlotIsi>
        </template>
      </div>
    </section>

    <section class="bio">
      <h2>Pengalaman</h2>
      <p v-for="e in p.experience" :key="e.role"><strong>{{ e.role }}</strong><br>{{ e.place }} {{ e.period }}</p>
      <SlotIsi v-if="!p.experience.length">Organisasi, kepanitiaan, atau magang</SlotIsi>
      <h2>Kontak</h2>
      <p v-if="p.links.length"><a v-for="l in p.links" :key="l.url" :href="l.url" target="_blank" rel="noopener">{{ l.label }} </a></p>
      <SlotIsi v-else>GitHub atau LinkedIn</SlotIsi>
    </section>
  </main>
</template>

<style scoped>
main { background: var(--bg); text-align: center; padding-bottom: 120px; }
header { min-height: 100svh; padding: 20px var(--tepi) 36px; display: grid; grid-template-rows: auto 1fr auto auto; justify-items: center; gap: 12px; font-weight: 600; }
.bola { position: relative; width: 100%; min-height: 340px; display: grid; place-items: center; }
.bulat { position: relative; width: min(30svh, 46vw); aspect-ratio: 1; border-radius: 50%; overflow: hidden; border: 8px solid var(--kertas); }
.bulat :deep(.foto) { height: 100%; aspect-ratio: 1; }
.bulat :deep(span) { font-size: 0.75rem; bottom: 12%; }
h1 { color: var(--ink); font-size: min(19vw, 30svh); font-weight: 900; font-stretch: 125%; letter-spacing: -0.06em; line-height: 0.8; padding-bottom: 0.12em; }
h2 { color: var(--ink); font-size: clamp(2.4rem, 5vw, 5rem); font-weight: 900; font-stretch: 125%; letter-spacing: -0.05em; }
h3 { font-size: 1.5rem; }
.bio { max-width: 720px; margin: 0 auto; padding: 72px var(--tepi); display: grid; gap: 24px; }
.bio p { font-size: 1.3rem; white-space: pre-line; }
.proyek { background: var(--ink); color: #fff; padding: 88px var(--tepi); }
.proyek h2 { color: var(--bg); margin-bottom: 44px; }
.proyek > div { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); gap: 28px; }
article { display: grid; gap: 12px; align-content: start; justify-items: center; }
</style>
