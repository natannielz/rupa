<script setup lang="ts">
import { WARNA, type PortfolioData } from '#shared/portfolio'

// Top of a portfolio. The public page and the previews share it; sizes follow the container, not the window.
const props = defineProps<{ data: PortfolioData, scatter?: number, tag?: string }>()
const warna = computed(() => WARNA[props.data.warna])
// A long word shrinks the name instead of breaking in the middle.
const huruf = computed(() => Math.max(...(props.data.name || 'Namamu').split(/\s+/).map(k => k.length)))
// Without 3D the name fills the space; longer names get smaller letters so every line fits.
const besar = computed(() => Math.min(17, 150 / huruf.value, 60 / Math.sqrt((props.data.name || 'Namamu').length)))
const art = computed(() => props.data.projects.map(p => p.image).filter(Boolean))
</script>

<template>
  <header class="kepala" :class="{ polos: data.polos }" :style="{ background: warna.bg }">
    <RupaObjek v-if="!data.polos" :shape="data.rupa" :ink="warna.ink" :scatter="scatter" :art="art" />
    <div class="judul">
      <component :is="tag ?? 'p'" class="nama" :style="{ '--huruf': huruf, '--besar': besar }">{{ data.name || 'Namamu' }}</component>
      <p v-if="data.role" class="peran">{{ data.role }}</p>
    </div>
  </header>
</template>

<style scoped>
.kepala { position: relative; overflow: hidden; container-type: size; }
.judul { position: relative; height: 100%; padding: 5cqw; display: flex; flex-direction: column; justify-content: center; gap: 1.6cqw; }
.nama { font-size: min(8.6cqw, 62cqw / var(--huruf)); font-weight: 700; line-height: 0.98; letter-spacing: -0.03em; max-width: 39cqw; overflow-wrap: anywhere; }
.peran { font-size: max(0.8rem, min(1.65cqw, 1.5rem)); max-width: 26ch; }
.polos .judul { justify-content: flex-end; }
.polos .nama { font-size: min(var(--besar) * 1cqw, var(--besar) * 1.6cqh); letter-spacing: -0.04em; max-width: none; }
@container (max-aspect-ratio: 95/100) {
  .judul { justify-content: flex-end; gap: 14px; }
  .nama { font-size: min(14cqw, 118cqw / var(--huruf)); max-width: 78cqw; }
  .polos .nama { font-size: min(20cqw, 140cqw / var(--huruf)); }
  .peran { font-size: 1.2rem; }
}
</style>
