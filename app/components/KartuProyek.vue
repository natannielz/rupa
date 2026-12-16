<script setup lang="ts">
import type { ProyekLengkap } from '~/composables/usePortofolio'

// Shared by the showcase and every member design; the design colours it through --mat.
defineProps<{ proyek: ProyekLengkap }>()
const emit = defineEmits<{ lihat: [proyek: ProyekLengkap] }>()
function miring(e: PointerEvent) {
  const el = e.currentTarget as HTMLElement
  const r = el.getBoundingClientRect()
  el.style.setProperty('--mx', `${(e.clientX - r.left) / r.width * 2 - 1}`)
  el.style.setProperty('--my', `${(e.clientY - r.top) / r.height * 2 - 1}`)
}
</script>

<template>
  <article @pointermove="miring">
    <div class="mat" :style="{ '--mat': proyek.pemilik.colors.bg, '--ink': proyek.pemilik.colors.ink }">
      <img v-if="proyek.image" :src="proyek.image" :alt="`Tampilan ${proyek.title}`" :style="{ viewTransitionName: `karya-${proyek.alamat}` }" loading="lazy">
      <strong v-else aria-hidden="true">{{ proyek.title }}</strong>
    </div>
    <h3><NuxtLink :to="`/showcase/${proyek.alamat}`">{{ proyek.title }}</NuxtLink></h3>
    <p>{{ proyek.description }}</p>
    <slot />
    <button type="button" :aria-label="`Lihat cepat ${proyek.title}`" @click="emit('lihat', proyek)">Lihat cepat</button>
  </article>
</template>

<style scoped>
article { position: relative; display: grid; gap: 10px; align-content: start; justify-items: start; text-align: left; min-width: 0; }
.mat { width: 100%; aspect-ratio: 16 / 10.5; padding: 7% 7% 0; background: var(--mat); overflow: hidden; margin-bottom: 6px; }
.mat img { width: 100%; height: 100%; object-fit: cover; object-position: top left; box-shadow: 0 10px 34px rgb(20 27 52 / 0.25); transition: transform 0.45s cubic-bezier(0.2, 0.8, 0.2, 1); }
.mat strong { color: var(--ink); font-size: 2.6rem; line-height: 1; letter-spacing: -0.04em; }
article:hover .mat img { transform: translateY(-3%) rotate(-1.2deg); }
h3 { font-size: 1.5rem; font-weight: 700; line-height: 1.1; letter-spacing: -0.02em; }
h3 a { text-decoration: none; }
h3 a:hover { text-decoration: underline; }
/* The whole card opens the detail page; the button stays on top of it. */
h3 a::after { content: ''; position: absolute; inset: 0; }
button { position: relative; min-height: 44px; padding: 0; border: 0; background: none; font-weight: 600; text-decoration: underline; text-underline-offset: 0.2em; cursor: pointer; }
/* The picture is pulled out of its mat as the card scrolls in. The timeline sits on the card because the mat clips. */
@media (prefers-reduced-motion: no-preference) { @supports (animation-timeline: view()) {
  article { view-timeline: --kartu; }
  .mat img { animation: tarik linear both; animation-timeline: --kartu; animation-range: entry 0% cover 30%; }
} }
@keyframes tarik { from { translate: 0 55%; rotate: 3deg; } }
@media (prefers-reduced-motion: no-preference) {
  article:hover .mat img { transform: perspective(900px) translateY(-3%) rotateX(calc(var(--my, 0) * -9deg)) rotateY(calc(var(--mx, 0) * 12deg)); transition-duration: 0.18s; }
}
</style>
