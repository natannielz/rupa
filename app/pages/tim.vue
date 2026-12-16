<script setup lang="ts">
import { MASKOT } from '#shared/portfolio'

const { anggota } = usePortofolio()
useSeoMeta({ title: 'Tim Rupa', description: `Kenalan dengan ${anggota.map(a => a.name).join(', ')}.` })
</script>

<template>
  <div class="hal">
    <NavSitus />
    <main id="isi">
      <header>
        <h1><HurufNama teks="Enam orang di balik Rupa" /></h1>
        <p>Rupa kami buat untuk mata kuliah UI Lanjut. Datanya satu sumber, tetapi tiap orang merancang halamannya sendiri, jadi keenamnya tidak ada yang sama.</p>
      </header>
      <!-- Six spines on a shelf; the one you point at opens. -->
      <ul class="rak">
        <li v-for="(a, i) in anggota" :key="a.slug" :style="{ '--bg': a.colors.bg, '--ink': a.colors.ink, '--urut': i, '--tunda': `${0.6 + i * 0.3}s` }">
          <NuxtLink :to="`/p/${a.slug}`">
            <strong>{{ a.name }}</strong>
            <span class="ket">{{ a.role || 'Portofolio sedang disiapkan' }}</span>
            <img v-if="a.photo" :src="a.photo" alt="">
            <MaskotKertas v-else-if="MASKOT[a.slug]" :nama="a.slug" class="hewan" />
            <svg v-else viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="26" r="17" /><ellipse cx="40" cy="84" rx="35" ry="36" /></svg>
          </NuxtLink>
        </li>
      </ul>
      <SkenarioTim />
      <div class="aksi">
        <NuxtLink to="/showcase" class="tombol">Lihat proyek kami</NuxtLink>
        <NuxtLink to="/kontak" class="tombol kedua">Hubungi tim</NuxtLink>
      </div>
    </main>
  </div>
</template>

<style scoped>
.hal { min-height: 100svh; background: var(--kertas); }
main { padding: clamp(24px, 4vw, 56px) var(--tepi) clamp(48px, 7vw, 96px); display: grid; gap: clamp(32px, 4vw, 56px); }
header { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); gap: 20px 48px; align-items: end; }
h1 { font-size: clamp(2.8rem, 6.6vw, 7rem); font-weight: 780; letter-spacing: -0.045em; line-height: 0.92; }
header p { font-size: 1.15rem; max-width: 44ch; }
.rak { display: flex; height: clamp(440px, 62svh, 640px); }
li { flex: 1; min-width: 0; background: var(--bg); color: var(--ink); transition: flex 0.6s cubic-bezier(0.2, 0.8, 0.2, 1); }
li:hover, li:focus-within { flex: 3.2; }
.rak a { position: relative; display: block; height: 100%; overflow: hidden; text-decoration: none; }
strong { position: absolute; top: 24px; left: 22px; writing-mode: vertical-rl; font-size: clamp(1.7rem, 3vw, 3.1rem); font-weight: 760; letter-spacing: -0.03em; line-height: 1; white-space: nowrap; z-index: 1; }
.ket { position: absolute; top: 26px; left: calc(40px + clamp(1.7rem, 3vw, 3.1rem)); width: 230px; font-weight: 550; line-height: 1.3; color: var(--tinta); opacity: 0; transition: opacity 0.25s; }
li:hover .ket, li:focus-within .ket { opacity: 1; transition-delay: 0.2s; }
svg, img { position: absolute; bottom: 0; left: 50%; transform: translateX(-50%); width: 240px; max-width: none; fill: currentColor; opacity: 0.9; }
/* At rest the spine only shows a slice of the figure, so the name stays readable. */
li:not(:hover, :focus-within) :is(svg, img) { transform: translate(-50%, 58%); }
svg, img { transition: transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1); }
/* As wide as the spine allows, but never tall enough to reach the name. */
.hewan { position: absolute; left: 50%; bottom: 20px; width: min(100% - 28px, 150px * (var(--rasio))); transform: translateX(-50%); transition: width 0.6s cubic-bezier(0.2, 0.8, 0.2, 1); }
:is(li:hover, li:focus-within) .hewan { width: min(100% - 28px, 250px * (var(--rasio))); }
.rak a:focus-visible { outline-offset: -6px; }
@media (max-width: 900px) {
  header { grid-template-columns: minmax(0, 1fr); }
  .rak { flex-direction: column; height: auto; }
  li, li:hover, li:focus-within { flex: none; height: 158px; }
  strong { writing-mode: horizontal-tb; font-size: 1.65rem; left: 20px; top: 20px; }
  .ket { top: 62px; left: 20px; width: 50%; opacity: 1; font-size: 0.95rem; }
  svg, img, li:not(:hover, :focus-within) :is(svg, img) { left: auto; right: 10px; width: 92px; transform: none; }
  .hewan, :is(li:hover, li:focus-within) .hewan { left: auto; right: 12px; bottom: 10px; width: min(132px, 104px * (var(--rasio))); transform: none; }
}
@media (prefers-reduced-motion: no-preference) { li { animation: berdiri 0.7s cubic-bezier(0.2, 0.8, 0.2, 1) calc(var(--urut) * 80ms) backwards; } }
/* The spines slide up onto the shelf one after another. */
@keyframes berdiri { from { clip-path: inset(100% 0 0); translate: 0 60px; } to { clip-path: inset(0); } }
/* Books lean away from the one being pulled out. */
.rak li { transform-origin: bottom; transition: flex 0.6s cubic-bezier(0.2, 0.8, 0.2, 1), rotate 0.5s cubic-bezier(0.3, 1.4, 0.5, 1); }
@media (min-width: 901px) and (prefers-reduced-motion: no-preference) {
  .rak li:hover + li { rotate: 1.6deg; }
  .rak li:has(+ li:hover) { rotate: -1.6deg; }
}
@media (prefers-reduced-motion: no-preference) { h1 :deep(.huruf) { animation: susun 0.6s cubic-bezier(0.2, 1.3, 0.4, 1) calc(var(--i) * 22ms) backwards; } }
@keyframes susun { from { translate: 0 0.7em; rotate: 14deg; opacity: 0; } }
</style>
