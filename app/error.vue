<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const missing = computed(() => props.error.statusCode === 404)
</script>

<template>
  <main>
    <h1>{{ missing ? 'Halaman ini tidak ada.' : 'Halaman ini gagal dibuka.' }}</h1>
    <p>{{ missing ? 'Alamatnya mungkin salah ketik, atau pemiliknya belum menerbitkan portofolionya.' : 'Muat ulang halaman, atau coba lagi beberapa menit lagi.' }}</p>
    <button class="tombol" @click="clearError({ redirect: '/' })">Ke beranda</button>
  </main>
</template>

<style scoped>
main { min-height: 100svh; padding: var(--tepi); display: grid; align-content: center; justify-items: start; gap: 24px; }
h1 { font-size: clamp(2.4rem, 7vw, 5rem); max-width: 12ch; }
</style>
