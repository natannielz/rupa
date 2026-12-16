<script setup lang="ts">
import type { ProyekLengkap } from '~/composables/usePortofolio'

const { anggota, cari, kategori, hasil, bersihkan, daftarKategori } = usePortofolio()
useSeoMeta({ title: 'Showcase proyek Rupa', description: 'Proyek dan repo GitHub anggota kelompok, bisa dicari dan disaring.' })

const tab = ref<'proyek' | 'repo'>('proyek')
const pemilik = ref(anggota[0]!.slug)
const dipilih = computed(() => anggota.find(a => a.slug === pemilik.value)!)
const dilihat = ref<ProyekLengkap>()
</script>

<template>
  <div class="hal">
    <NavSitus />
    <main id="isi">
      <header>
        <h1><HurufNama teks="Showcase" /></h1>
        <label class="cari">
          <span>{{ tab === 'proyek' ? 'Cari proyek' : 'Cari repo' }}</span>
          <input v-model="cari" type="search" placeholder="Misalnya Laravel" autocomplete="off">
        </label>
      </header>

      <TabPilihan id="showcase" v-model="tab" label="Jenis karya" :tabs="[{ key: 'proyek', label: 'Proyek pilihan' }, { key: 'repo', label: 'Repo GitHub' }]" />

      <section v-if="tab === 'proyek'" id="showcase-panel-proyek" role="tabpanel" aria-labelledby="showcase-tab-proyek">
        <div class="saring" role="group" aria-label="Kategori">
          <button type="button" class="pil" :aria-pressed="!kategori" @click="kategori = ''">Semua</button>
          <button v-for="k in daftarKategori" :key="k" type="button" class="pil" :aria-pressed="kategori === k" @click="kategori = k">{{ k }}</button>
          <span role="status">{{ hasil.length }} proyek</span>
        </div>
        <TransitionGroup v-if="hasil.length" tag="div" name="kartu" class="grid" :class="{ penuh: hasil.length > 3 }">
          <KartuProyek v-for="p in hasil" :key="p.alamat" :proyek="p" @lihat="dilihat = $event">
            <p class="meta">{{ p.kategori }}, oleh {{ p.pemilik.name }}</p>
          </KartuProyek>
        </TransitionGroup>
        <div v-else class="kosong">
          <svg viewBox="0 0 120 90" aria-hidden="true"><path pathLength="1" d="M18 22h84v58H18z" /><path pathLength="1" d="M18 22 34 8h52l16 14M46 46l28 18M74 46 46 64" /></svg>
          <h2>Tidak ada proyek yang cocok</h2>
          <p>Coba kata lain, atau tampilkan semuanya lagi.</p>
          <button type="button" class="tombol" @click="bersihkan">Tampilkan semua proyek</button>
        </div>
      </section>

      <section v-else id="showcase-panel-repo" role="tabpanel" aria-labelledby="showcase-tab-repo">
        <div class="saring" role="group" aria-label="Pemilik repo">
          <button v-for="a in anggota" :key="a.slug" type="button" class="pil" :aria-pressed="pemilik === a.slug" @click="pemilik = a.slug">{{ a.name }}</button>
        </div>
        <RepoGithub :anggota="dipilih" :cari="cari" :style="{ '--ink': dipilih.colors.ink }" />
      </section>
    </main>
    <PratinjauProyek v-model="dilihat" />
  </div>
</template>

<style scoped>
.hal { min-height: 100svh; background: var(--kertas); }
main { padding: clamp(20px, 3vw, 44px) var(--tepi) clamp(64px, 9vw, 140px); }
header { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: end; gap: 24px; margin-bottom: 32px; }
h1 { font-size: clamp(3.2rem, 9vw, 9.4rem); font-weight: 800; font-stretch: 112%; letter-spacing: -0.055em; line-height: 0.85; padding-bottom: 0.06em; }
.cari { display: grid; gap: 6px; width: min(100%, 360px); font-weight: 600; }
input { height: 54px; padding: 0 18px; border: 2px solid var(--tinta); background: var(--kertas); font-weight: 450; width: 100%; border-radius: 0; }
.saring { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin: 24px 0 32px; }
.saring span { margin-left: auto; }
/* Columns appear and disappear with the room there is; the newest project takes two when a row can hold three. */
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 330px), 1fr)); gap: 52px clamp(20px, 2.6vw, 44px); }
@media (min-width: 1180px) {
  .penuh > :first-child { grid-column: span 2; }
  .penuh > :first-child :deep(.mat) { aspect-ratio: 32 / 10.1; }
}
.meta { font-size: 0.95rem; font-weight: 600; }
.kosong { display: grid; justify-items: center; gap: 14px; padding: 48px 20px; text-align: center; }
.kosong svg { width: 150px; fill: none; stroke: var(--biru); stroke-width: 4; stroke-linejoin: round; stroke-linecap: round; }
.kartu-move, .kartu-enter-active { transition: transform 0.45s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.3s; }
.kartu-enter-from { opacity: 0; transform: scale(0.96); }
/* The crossed-out box draws itself when a search finds nothing. */
@media (prefers-reduced-motion: no-preference) { .kosong path { stroke-dasharray: 1; animation: gambar 0.9s ease-out backwards; } .kosong path + path { animation-delay: 0.35s; } }
@keyframes gambar { from { stroke-dashoffset: 1; } }
.kartu-enter-from { transform: scale(0.9) rotate(-3deg); }
@media (prefers-reduced-motion: no-preference) { h1 :deep(.huruf) { animation: balik 0.7s cubic-bezier(0.2, 0.9, 0.3, 1) calc(var(--i) * 60ms) backwards; transform-origin: 50% 100%; } }
/* Letters flip up like index cards. */
@keyframes balik { from { transform: perspective(600px) rotateX(-100deg); opacity: 0; } }
</style>
