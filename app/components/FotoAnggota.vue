<script setup lang="ts">
import { WARNA, type Anggota } from '#shared/portfolio'

const props = defineProps<{ data: Anggota }>()
const warna = computed(() => WARNA[props.data.warna])
</script>

<template>
  <img v-if="data.photo" class="foto" :src="data.photo" :alt="`Foto ${data.name}`">
  <div v-else class="foto kosong" :style="{ background: warna.bg, color: warna.ink }">
    <svg viewBox="0 0 80 100" aria-hidden="true" preserveAspectRatio="xMidYMax slice"><circle cx="40" cy="40" r="15" fill="currentColor" /><ellipse cx="40" cy="93" rx="30" ry="32" fill="currentColor" /></svg>
    <span>Foto menyusul</span>
  </div>
</template>

<style scoped>
.foto { display: block; width: 100%; aspect-ratio: 4 / 5; object-fit: cover; }
.kosong { position: relative; overflow: hidden; }
.kosong svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.kosong span { position: absolute; inset: auto 0 7%; text-align: center; color: #fff; font-weight: 600; font-size: 1rem; }
</style>
