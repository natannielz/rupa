<script setup lang="ts">
import { LANGKAH, stepsDone, type Langkah } from '#shared/portfolio'

useHead({ title: 'Dasbor Rupa' })
const { data: saya, error } = await useFetch('/api/saya', { key: 'dasbor-saya' })
if (error.value?.statusCode === 401) await navigateTo('/masuk', { replace: true })

const LABEL: Record<Langkah, { judul: string, isi: string, aksi: string, ubah: string }> = {
  profil: { judul: 'Isi profil', isi: 'Nama, peran, dan bio singkat, supaya orang tahu siapa kamu.', aksi: 'Isi profil', ubah: 'Ubah profil' },
  proyek: { judul: 'Tambah proyek', isi: 'Minimal satu karya dengan judul dan gambar.', aksi: 'Tambah proyek', ubah: 'Kelola proyek' },
  tampilan: { judul: 'Pilih tampilan', isi: 'Bentuk 3D dan warna untuk bagian atas halamanmu.', aksi: 'Pilih tampilan', ubah: 'Ganti tampilan' },
  terbit: { judul: 'Terbitkan', isi: 'Tentukan alamatnya, lalu bagikan tautannya.', aksi: 'Terbitkan', ubah: 'Atur alamat' },
}
const selesai = computed(() => saya.value && stepsDone(saya.value.data, saya.value.published))
const jumlah = computed(() => LANGKAH.filter(l => selesai.value?.[l]).length)
const berikut = computed(() => LANGKAH.find(l => !selesai.value?.[l]))
const panggilan = computed(() => saya.value?.data.name.split(' ')[0])

async function keluar() {
  await $fetch('/api/keluar', { method: 'POST' }).catch(() => {})
  await navigateTo('/')
}
</script>

<template>
  <div class="dasbor">
    <header>
      <NuxtLink to="/" class="merek">Rupa</NuxtLink>
      <button type="button" class="polos" @click="keluar">Keluar</button>
    </header>

    <main v-if="saya && selesai">
      <div class="salam">
        <h1>Halo{{ panggilan ? `, ${panggilan}` : '' }}.</h1>
        <p>Di sini kamu membuat dan mengatur portofoliomu. {{ berikut ? 'Selesaikan empat langkah di bawah, lalu bagikan tautannya.' : 'Semua langkah selesai. Tinggal bagikan tautannya.' }}</p>
      </div>

      <section class="portofolio" aria-labelledby="judul-portofolio">
        <BingkaiPratinjau :data="saya.data" :slug="saya.slug" />
        <div class="info">
          <h2 id="judul-portofolio">Portofoliomu</h2>
          <p class="status" :class="{ terbit: saya.published }">{{ saya.published ? 'Terbit' : 'Draf' }}</p>
          <p v-if="saya.published">Siapa pun yang punya tautan ini bisa melihatnya.</p>
          <p v-else>Baru kamu yang bisa melihatnya. Setelah terbit, alamatnya /p/{{ saya.slug }}.</p>
          <AlamatHalaman v-if="saya.published" :slug="saya.slug" />
          <div class="aksi">
            <NuxtLink :to="{ path: '/studio', query: { langkah: berikut ?? 'profil' } }" class="tombol">Lanjut mengedit</NuxtLink>
            <a v-if="saya.published" :href="`/p/${saya.slug}`" target="_blank" rel="noopener" class="tombol tombol-garis">Lihat halaman publik</a>
          </div>
        </div>
      </section>

      <section class="langkah" aria-labelledby="judul-langkah">
        <h2 id="judul-langkah">{{ jumlah }} dari {{ LANGKAH.length }} langkah selesai</h2>
        <div class="lisan">
          <p><strong>Malas mengetik?</strong> Ceritakan karyamu, dan Rupa menyusun bio serta kartu proyeknya untuk kamu periksa.</p>
          <NuxtLink to="/cerita" class="tombol tombol-garis">Isi lewat suara</NuxtLink>
        </div>
        <ol>
          <li v-for="(l, i) in LANGKAH" :key="l" :class="{ beres: selesai[l], kini: l === berikut }">
            <span class="tanda" aria-hidden="true">{{ selesai[l] ? '✓' : i + 1 }}</span>
            <div>
              <h3>{{ LABEL[l].judul }}</h3>
              <p>{{ LABEL[l].isi }}</p>
            </div>
            <span class="keadaan">{{ selesai[l] ? 'Selesai' : l === berikut ? 'Berikutnya' : 'Belum' }}</span>
            <NuxtLink
              :to="{ path: '/studio', query: { langkah: l } }"
              class="tombol" :class="{ 'tombol-garis': l !== berikut }"
            >{{ selesai[l] ? LABEL[l].ubah : LABEL[l].aksi }}</NuxtLink>
          </li>
        </ol>
      </section>
    </main>
    <main v-else><p class="galat" role="alert">Dasbor belum bisa dimuat. Muat ulang halaman ini sebentar lagi.</p></main>
  </div>
</template>

<style scoped>
.dasbor { min-height: 100svh; background: var(--kertas); }
header, main { width: 100%; max-width: 1320px; margin: 0 auto; }
header { display: flex; justify-content: space-between; align-items: center; padding: 20px var(--tepi); }
.merek { font-size: 1.7rem; font-weight: 800; letter-spacing: -0.03em; text-decoration: none; }
.polos { padding: 10px 0; border: 0; background: none; font-weight: 600; text-decoration: underline; text-underline-offset: 0.2em; cursor: pointer; }
main { padding: 32px var(--tepi) 96px; display: grid; gap: clamp(48px, 6vw, 80px); }
.salam { display: grid; gap: 14px; }
h1 { font-size: clamp(2.6rem, 6vw, 5rem); }
.salam p { font-size: 1.15rem; max-width: 52ch; }
h2 { font-size: clamp(1.6rem, 2.6vw, 2.2rem); }

.portofolio { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); gap: clamp(24px, 4vw, 56px); align-items: center; }
.info { display: grid; gap: 16px; justify-items: start; }
.status { padding: 4px 14px; border: 2px solid var(--tinta); font-weight: 600; }
.status.terbit, .beres .tanda { background: #b9e2cd; }
.aksi { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 8px; }

.langkah { display: grid; gap: 20px; }
.lisan { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 14px 32px; padding: 20px 24px; background: var(--latar); }
.lisan p { flex: 1 1 320px; }
ol { margin: 0; padding: 0; list-style: none; border-bottom: 2px solid var(--tinta); }
li { display: grid; grid-template-columns: 48px minmax(0, 1fr) 110px 210px; gap: 20px; align-items: center; padding: 20px 0; border-top: 2px solid var(--tinta); }
.tanda { width: 44px; height: 44px; display: grid; place-items: center; border: 2px solid var(--tinta); font-weight: 700; font-size: 1.1rem; }
.kini .tanda { background: var(--tinta); color: var(--kertas); }
h3 { font-size: 1.25rem; line-height: 1.3; }
.keadaan { font-weight: 600; }

@media (max-width: 860px) {
  .portofolio { grid-template-columns: minmax(0, 1fr); }
  li { grid-template-columns: 48px minmax(0, 1fr) auto; }
  li .tombol { grid-column: 2 / -1; justify-self: start; }
}
</style>
