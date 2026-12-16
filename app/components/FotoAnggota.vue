<script setup lang="ts">
import { WARNA, type Anggota } from '#shared/portfolio'

const props = defineProps<{ data: Anggota }>()
const warna = computed(() => WARNA[props.data.warna])
const inisial = computed(() => props.data.name.split(/\s+/).slice(0, 2).map(k => k[0]).join(''))
</script>

<template>
  <img v-if="data.photo" class="foto" :src="data.photo" :alt="`Foto ${data.name}`">
  <span v-else class="foto kosong" role="img" :aria-label="`Foto ${data.name} menyusul`" :style="{ background: warna.ink, color: warna.bg }">{{ inisial }}</span>
</template>

<style scoped>
.foto { display: block; width: 100%; aspect-ratio: 4 / 5; object-fit: cover; }
.kosong { display: grid; place-items: center; container-type: inline-size; font-size: clamp(5rem, 12vw, 11rem); font-weight: 800; letter-spacing: -0.04em; line-height: 1; }
</style>
