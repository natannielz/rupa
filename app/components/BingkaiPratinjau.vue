<script setup lang="ts">
import type { PortfolioData } from '#shared/portfolio'

defineProps<{ data: PortfolioData, slug: string }>()
</script>

<template>
  <div class="bingkai">
    <p class="alamat"><span aria-hidden="true" /><span aria-hidden="true" /><span aria-hidden="true" />/p/{{ slug || '…' }}</p>
    <PortofolioKepala :data="data" class="layar" />
  </div>
</template>

<style scoped>
.bingkai { border: 2px solid var(--tinta); background: var(--kertas); }
.alamat { display: flex; align-items: center; gap: 7px; padding: 8px 14px; background: var(--tinta); color: var(--kertas); font-size: 0.85rem; overflow-wrap: anywhere; }
.alamat span { width: 9px; height: 9px; border-radius: 50%; background: currentColor; flex: none; }
.alamat span:nth-child(3) { margin-right: 10px; }
.layar { aspect-ratio: 16 / 10; }
</style>
