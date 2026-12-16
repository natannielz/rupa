<script setup lang="ts">
import { WARNA } from '#shared/portfolio'

const p = useAnggota('yonathan')
const alamat = useRoute().params.proyek
const i = p.projects.findIndex(k => alamatProyek(k) === alamat)
if (i < 0) throw createError({ statusCode: 404, fatal: true })
const k = p.projects[i]!
const lanjut = p.projects[(i + 1) % p.projects.length]!
// Same colours as the project's section on the profile.
const warna = (n: number) => WARNA[(['kuning', 'mint', 'langit', 'jambon', 'jingga'] as const)[n % 5]!]
useSeoMeta({ title: `${k.title}, proyek ${p.name}`, description: k.description })
</script>

<template>
  <main :style="{ '--bg': warna(i).bg, '--lanjut': warna((i + 1) % p.projects.length).bg }">
    <header>
      <nav><NuxtLink to="/p/yonathan#proyek">Semua proyek Yonathan</NuxtLink></nav>
      <h1>{{ k.title }}</h1>
      <p>{{ k.description }}</p>
      <div class="aksi">
        <a v-if="k.demo" :href="k.demo" target="_blank" rel="noopener" class="tombol">Buka situsnya</a>
        <a v-if="k.url" :href="k.url" target="_blank" rel="noopener" class="tombol" :class="{ kedua: k.demo }">Lihat kodenya</a>
      </div>
    </header>

    <img v-if="k.image" class="utama" :src="k.image" :alt="`Tampilan ${k.title}`">

    <section class="isi">
      <p v-if="k.detail">{{ k.detail }}</p>
      <div>
        <h2>Yang bisa dilakukan</h2>
        <ul><li v-for="x in k.points" :key="x">{{ x }}</li></ul>
        <h2>Dibuat dengan</h2>
        <p>{{ k.tech?.join(', ') }}. Tahun {{ k.year }}.</p>
      </div>
    </section>

    <img v-for="g in k.more" :key="g.src" class="lain" :src="g.src" :alt="g.alt" loading="lazy">

    <NuxtLink :to="`/p/yonathan/${alamatProyek(lanjut)}`" class="lanjut">
      <span>Proyek berikutnya</span>
      <strong>{{ lanjut.title }}</strong>
    </NuxtLink>
  </main>
</template>

<style scoped>
main { background: var(--kertas); }
header { background: var(--bg); padding: 14px var(--tepi) clamp(150px, 20vw, 320px); display: grid; gap: 26px; justify-items: start; }
nav { min-height: 44px; display: flex; align-items: center; font-weight: 600; margin-bottom: clamp(20px, 5vw, 80px); }
h1 { font-size: clamp(3rem, 9.4vw, 10.5rem); font-weight: 780; font-stretch: 112%; letter-spacing: -0.045em; line-height: 0.9; }
header p { font-size: clamp(1.2rem, 1.8vw, 1.8rem); line-height: 1.35; max-width: 40ch; }
.aksi { display: flex; flex-wrap: wrap; gap: 12px; }
.kedua { background: transparent; color: var(--tinta); }
.kedua:hover { background: var(--tinta); color: var(--kertas); }
/* The screenshot straddles the coloured header and the white page. */
.utama { width: calc(100% - 2 * var(--tepi)); margin: calc(-1 * clamp(100px, 15vw, 250px)) auto 0; box-shadow: 0 30px 70px rgb(20 27 52 / 0.22); }
.isi { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); gap: 48px clamp(32px, 7vw, 120px); padding: clamp(64px, 9vw, 140px) var(--tepi); }
.isi > p { font-size: clamp(1.2rem, 1.7vw, 1.7rem); line-height: 1.45; white-space: pre-line; max-width: 40ch; }
.isi h2 { font-size: 1.35rem; font-weight: 680; letter-spacing: -0.015em; }
.isi ul { margin: 14px 0 40px; }
.isi li { padding: 13px 0; border-top: 2px solid var(--tinta); }
.isi div > p { margin-top: 10px; }
.lain { width: calc(100% - 2 * var(--tepi)); margin: 0 auto clamp(64px, 9vw, 140px); outline: 1px solid rgb(20 27 52 / 0.14); }
.lanjut { display: grid; gap: 8px; padding: clamp(56px, 8vw, 120px) var(--tepi); background: var(--lanjut); text-decoration: none; }
.lanjut strong { font-size: clamp(2.4rem, 6.4vw, 7rem); font-weight: 760; letter-spacing: -0.04em; line-height: 0.95; }
.lanjut:hover strong { text-decoration: underline; text-decoration-thickness: 0.06em; }
@media (max-width: 760px) { .isi { grid-template-columns: minmax(0, 1fr); } }
</style>
