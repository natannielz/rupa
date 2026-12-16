<script setup lang="ts">
import { WARNA, type PortfolioData } from '#shared/portfolio'

// Top of a portfolio. The public page and the previews share it; sizes follow the container, not the window.
const props = defineProps<{ data: PortfolioData, scatter?: number, tag?: string }>()
const warna = computed(() => WARNA[props.data.warna])
const art = computed(() => props.data.projects.map(p => p.image).filter(Boolean))
</script>

<template>
  <header class="kepala" :style="{ background: warna.bg }">
    <RupaObjek :shape="data.rupa" :ink="warna.ink" :scatter="scatter" :art="art" />
    <div class="judul">
      <component :is="tag ?? 'p'" class="nama">{{ data.name || 'Namamu' }}</component>
      <p v-if="data.role" class="peran">{{ data.role }}</p>
    </div>
  </header>
</template>

<style scoped>
.kepala { position: relative; overflow: hidden; container-type: size; }
.judul { position: relative; height: 100%; padding: 5cqw; display: flex; flex-direction: column; justify-content: center; gap: 1.6cqw; }
.nama { font-size: 8.6cqw; font-weight: 700; line-height: 0.98; letter-spacing: -0.03em; max-width: 37cqw; overflow-wrap: anywhere; }
.peran { font-size: max(0.8rem, min(1.65cqw, 1.5rem)); max-width: 26ch; }
@container (max-aspect-ratio: 95/100) {
  .judul { justify-content: flex-end; gap: 14px; }
  .nama { font-size: 14cqw; max-width: 8ch; }
  .peran { font-size: 1.2rem; }
}
</style>
