<script setup lang="ts">
// One visitor scenario per member, read from `skenario` in app/anggota. The animal takes a step each time another one is picked.
const { anggota } = usePortofolio()
const pilih = ref(anggota[0]!.slug)
const a = computed(() => anggota.find(x => x.slug === pilih.value)!)
const pose = computed(() => anggota.indexOf(a.value))
</script>

<template>
  <section class="skenario">
    <h2 class="tulis">Untuk siapa halaman ini dibuat?</h2>
    <p>Tiap halaman dirancang untuk satu jenis pengunjung. Pilih anggota untuk melihat siapa yang dibayangkan dan langkahnya.</p>
    <TabPilihan id="skenario" v-model="pilih" label="Skenario per anggota" :tabs="anggota.map(x => ({ key: x.slug, label: x.name }))" />
    <div :id="`skenario-panel-${a.slug}`" :key="a.slug" role="tabpanel" :aria-labelledby="`skenario-tab-${a.slug}`" class="panel" :style="{ '--bg': a.colors.bg, '--ink': a.colors.ink }">
      <div class="siapa">
        <MaskotKertas :nama="a.slug" :frame="pose" class="hewan" />
        <h3>{{ a.skenario.pengunjung }}</h3>
        <p>{{ a.skenario.tujuan }}.</p>
      </div>
      <div class="jalan">
        <ol><li v-for="l in a.skenario.langkah" :key="l">{{ l }}</li></ol>
        <p v-if="a.draft">Rancangannya sudah jadi, isinya masih disiapkan {{ a.name }}.</p>
        <NuxtLink :to="`/p/${a.slug}`" class="tombol">Coba di halaman {{ a.name }}</NuxtLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
.skenario { display: grid; grid-template-columns: minmax(0, 1fr); gap: 20px; padding-top: clamp(32px, 5vw, 72px); }
h2 { font-size: clamp(2.2rem, 4.8vw, 5rem); letter-spacing: -0.04em; }
.skenario > p { font-size: 1.15rem; max-width: 52ch; }
.panel { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); background: var(--bg); overflow: hidden; }
.siapa, .jalan { padding: clamp(24px, 4vw, 56px); display: grid; gap: 14px; align-content: end; justify-items: start; }
.hewan { width: min(100%, 190px * (var(--rasio))); margin-bottom: 12px; }
h3 { font-size: clamp(1.5rem, 2.4vw, 2.3rem); line-height: 1.1; letter-spacing: -0.025em; }
.jalan { background: var(--ink); color: #fff; align-content: center; gap: 24px; }
ol { margin: 0; padding: 0; list-style: none; counter-reset: langkah; width: 100%; }
li { counter-increment: langkah; display: grid; grid-template-columns: 2.4rem minmax(0, 1fr); padding: 16px 0; font-size: 1.15rem; line-height: 1.35; border-bottom: 1px solid rgb(255 255 255 / 0.5); }
li::before { content: counter(langkah); font-weight: 750; }
.jalan .tombol { background: #fff; color: var(--tinta); border-color: #fff; }
.jalan .tombol:hover { background: transparent; color: #fff; }
.jalan :focus-visible { outline-color: #fff; }
@media (max-width: 820px) { .panel { grid-template-columns: minmax(0, 1fr); } .hewan { width: min(60%, 130px * (var(--rasio))); } }
@media (prefers-reduced-motion: no-preference) {
  .hewan { animation: masuk 0.6s cubic-bezier(0.2, 0.8, 0.2, 1) backwards; }
  li { animation: langkah 0.45s cubic-bezier(0.2, 0.8, 0.2, 1) backwards; }
  li:nth-child(2) { animation-delay: 0.12s; }
  li:nth-child(3) { animation-delay: 0.24s; }
}
@keyframes masuk { from { translate: -60px 0; rotate: -8deg; } }
@keyframes langkah { from { translate: 36px 0; opacity: 0; } }
/* A dotted path links the steps and is walked in order. */
li { position: relative; }
li:not(:last-child)::after { content: ''; position: absolute; left: 5px; top: 48px; bottom: -14px; border-left: 3px dotted #fff; }
@media (prefers-reduced-motion: no-preference) { li::after { animation: jejak 0.4s 0.45s ease-out backwards; } li:nth-child(2)::after { animation-delay: 0.75s; } }
@keyframes jejak { from { clip-path: inset(0 0 100%); } to { clip-path: inset(0); } }
</style>
