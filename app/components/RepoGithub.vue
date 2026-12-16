<script setup lang="ts">
import { saringRepo } from '#shared/portfolio'
import type { AnggotaLengkap } from '~/composables/usePortofolio'

// A member's repositories, live from the GitHub API, with loading, error and empty states.
const props = withDefaults(defineProps<{ anggota: AnggotaLengkap, cari?: string }>(), { cari: '' })
const { repo, muatRepo } = usePortofolio()
onMounted(() => watch(() => props.anggota, a => muatRepo(a), { immediate: true }))

const akun = computed(() => props.anggota.github)
const data = computed(() => (akun.value && repo.value[akun.value]) || { status: 'memuat' as const })
const tampil = computed(() => data.value.status === 'siap' ? saringRepo(data.value.repos, props.cari.trim()) : [])
const tanggal = (iso: string) => new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
</script>

<template>
  <div class="repo" aria-live="polite" :aria-busy="!!akun && data.status === 'memuat'">
    <SlotIsi v-if="!akun">Repo {{ anggota.name }} muncul di sini setelah username GitHub-nya diisi</SlotIsi>
    <template v-else-if="data.status === 'memuat'">
      <p class="status">Mengambil repo dari GitHub...</p>
      <ul aria-hidden="true"><li v-for="i in 3" :key="i" class="tulang"><i /><i /><i /></li></ul>
    </template>
    <div v-else-if="data.status === 'gagal'" class="status" role="alert">
      <p><strong>Repo belum bisa dimuat.</strong> {{ data.pesan }}</p>
      <button type="button" class="tombol" @click="muatRepo(anggota)">Coba lagi</button>
    </div>
    <SlotIsi v-else-if="!data.repos.length">Belum ada repo publik di akun {{ akun }}</SlotIsi>
    <SlotIsi v-else-if="!tampil.length">Tidak ada repo yang cocok dengan "{{ cari }}"</SlotIsi>
    <ul v-else>
      <li v-for="r in tampil" :key="r.name">
        <slot :repo="r">
          <a :href="r.url" target="_blank" rel="noopener">{{ r.name }}</a>
          <p v-if="r.description">{{ r.description }}</p>
          <small>{{ r.language ? `${r.language}, diperbarui` : 'Diperbarui' }} {{ tanggal(r.pushed) }}<template v-if="r.stars">, {{ r.stars }} bintang</template></small>
        </slot>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.repo { display: grid; gap: 16px; text-align: left; min-width: 0; }
ul { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 250px), 1fr)); gap: 14px; }
/* Index cards: a coloured top edge on white paper. */
li { display: flex; flex-direction: column; gap: 8px; min-height: 148px; padding: 18px; background: var(--kertas); color: var(--tinta); border-top: 10px solid var(--ink, var(--biru)); box-shadow: 0 6px 20px rgb(20 27 52 / 0.12); }
a { font-size: 1.15rem; font-weight: 680; line-height: 1.2; overflow-wrap: anywhere; }
li p { font-size: 0.92rem; line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
small { margin-top: auto; font-size: 0.85rem; }
.status { display: grid; gap: 14px; justify-items: start; }
.tulang i { height: 14px; background: #cdd5e0; animation: denyut 1.1s ease-in-out infinite alternate; }
.tulang i:first-child { height: 22px; width: 70%; }
.tulang i:last-child { width: 45%; margin-top: auto; }
@keyframes denyut { to { opacity: 0.35; } }
@media (prefers-reduced-motion: reduce) { .tulang i { animation: none; } }
</style>
