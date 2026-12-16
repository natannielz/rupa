<script setup lang="ts">
import type { NuxtError } from '#app'
import { WARNA } from '#shared/portfolio'
import { SCENES } from '~/rupa/scenes'
import type { View } from '~/rupa/stage'

const props = defineProps<{ error: NuxtError }>()
const hilang = computed(() => props.error.statusCode === 404)
useSeoMeta({ title: () => hilang.value ? 'Halaman tidak ditemukan' : 'Halaman gagal dibuka' })
// The same paper wall as the landing, writing the error code.
const { bg, ink } = WARNA.jambon
const dinding = { ...SCENES[0], ink, bg: null } as unknown as View
const lepas = { ...SCENES[1], ink, bg: null } as unknown as View
let calm = false
onMounted(() => { calm = matchMedia('(prefers-reduced-motion: reduce)').matches })
// Twice, a gust loosens the sheets and the code puts itself back together.
const read = () => {
  const s = performance.now() / 1000 % 7 - 5
  const t = calm || s < 0 || performance.now() > 21000 ? 0 : Math.sin(s / 2 * Math.PI) * 0.22
  return { from: dinding, to: lepas, t, text: String(props.error.statusCode ?? 500) }
}
</script>

<template>
  <div class="hal" :style="{ '--bg': bg }">
    <RupaKanvas :read="read" />
    <NavSitus />
    <main id="isi">
      <div>
        <h1 class="tulis-awal">{{ hilang ? 'Lembar ini tidak ada di tumpukan kami.' : 'Halaman ini gagal dibuka.' }}</h1>
        <p>{{ hilang ? 'Alamatnya mungkin salah ketik, atau halamannya sudah pindah.' : 'Coba lagi beberapa menit lagi.' }}</p>
      </div>
      <div class="aksi">
        <button class="tombol" @click="clearError({ redirect: '/' })">Ke beranda</button>
        <button class="tombol kedua" @click="clearError({ redirect: '/showcase' })">Lihat proyek</button>
      </div>
    </main>
  </div>
</template>

<style scoped>
.hal { position: relative; min-height: 100svh; display: flex; flex-direction: column; justify-content: space-between; background: var(--bg); }
main { position: relative; display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: 20px 40px; padding: 0 var(--tepi) clamp(24px, 5svh, 48px); }
h1 { font-size: clamp(1.7rem, 3vw, 2.8rem); margin-bottom: 8px; }
</style>
