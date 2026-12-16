<script setup lang="ts">
import { LANGKAH, LIMITS, WARNA, saran, stepsDone, type Langkah } from '#shared/portfolio'

useHead({ title: 'Dasbor Rupa' })
const { data: saya, error } = await useFetch('/api/saya', { key: 'dasbor-saya' })
if (error.value?.statusCode === 401) await navigateTo('/masuk', { replace: true })

const LABEL: Record<Langkah, { judul: string, ajakan: string, aksi: string, ubah: string }> = {
  profil: { judul: 'Profil', ajakan: 'Mulai dari nama, peran, dan bio singkat, supaya orang tahu siapa kamu.', aksi: 'Isi profil', ubah: 'Ubah profil' },
  proyek: { judul: 'Proyek', ajakan: 'Sekarang tambahkan karyamu. Satu proyek dengan judul dan gambar sudah cukup untuk mulai.', aksi: 'Tambah proyek', ubah: 'Kelola proyek' },
  tampilan: { judul: 'Tampilan', ajakan: 'Karyamu sudah masuk. Pilih bentuk dan warna untuk pembuka halamanmu.', aksi: 'Pilih tampilan', ubah: 'Ganti tampilan' },
  terbit: { judul: 'Terbit', ajakan: 'Semuanya siap. Tentukan alamatnya, lalu terbitkan.', aksi: 'Terbitkan', ubah: 'Atur alamat' },
}
const selesai = computed(() => saya.value && stepsDone(saya.value.data, saya.value.published))
const jumlah = computed(() => LANGKAH.filter(l => selesai.value?.[l]).length)
const berikut = computed(() => LANGKAH.find(l => !selesai.value?.[l]))
const panggilan = computed(() => saya.value?.data.name.split(' ')[0])
const proyek = computed(() => saya.value?.data.projects ?? [])
// Nothing to polish until there is something to show.
const usul = computed(() => (saya.value && proyek.value.length ? saran(saya.value.data).slice(0, 3) : []))
const studio = (langkah: Langkah) => ({ path: '/studio', query: { langkah } })

async function keluar() {
  await $fetch('/api/keluar', { method: 'POST' }).catch(() => {})
  await navigateTo('/')
}
</script>

<template>
  <div class="dasbor" :style="{ '--milikku': WARNA[saya?.data.warna ?? 'kobalt'].bg }">
    <div class="atas">
      <header>
        <NuxtLink to="/" class="merek">Rupa</NuxtLink>
        <button type="button" class="polos" @click="keluar">Keluar</button>
      </header>

      <section v-if="saya && selesai" class="pembuka">
        <div class="info">
          <h1>Halo{{ panggilan ? `, ${panggilan}` : '' }}.</h1>
          <p class="ajakan">{{ berikut ? LABEL[berikut].ajakan : 'Portofoliomu sudah terbit. Tinggal bagikan tautannya.' }}</p>
          <AlamatHalaman v-if="saya.published" :slug="saya.slug" />
          <div class="aksi">
            <NuxtLink :to="studio(berikut ?? 'profil')" class="tombol">{{ berikut ? LABEL[berikut].aksi : 'Lanjut mengedit' }}</NuxtLink>
            <a v-if="saya.published" :href="`/p/${saya.slug}`" target="_blank" rel="noopener" class="tombol tombol-garis">Lihat halaman publik</a>
            <NuxtLink v-else-if="berikut === 'profil' || berikut === 'proyek'" to="/cerita" class="tombol tombol-garis">Isi lewat suara</NuxtLink>
          </div>
        </div>
        <figure>
          <BingkaiPratinjau :data="saya.data" :slug="saya.slug" />
          <figcaption>{{ saya.published ? 'Terbit. Siapa pun yang punya tautannya bisa melihat.' : 'Draf. Baru kamu yang bisa melihat.' }}</figcaption>
        </figure>
      </section>
    </div>

    <main v-if="saya && selesai">
      <section aria-labelledby="judul-langkah">
        <h2 id="judul-langkah">{{ jumlah }} dari {{ LANGKAH.length }} langkah selesai</h2>
        <ol>
          <li v-for="(l, i) in LANGKAH" :key="l" :class="{ beres: selesai[l], kini: l === berikut }">
            <NuxtLink :to="studio(l)" :aria-current="l === berikut ? 'step' : undefined">
              <span class="tanda" aria-hidden="true">{{ selesai[l] ? '✓' : i + 1 }}</span>
              <strong>{{ LABEL[l].judul }}</strong>
              <span>{{ selesai[l] ? 'Selesai' : l === berikut ? 'Berikutnya' : 'Belum' }}</span>
              <span class="buka">{{ selesai[l] ? LABEL[l].ubah : LABEL[l].aksi }}</span>
            </NuxtLink>
          </li>
        </ol>
      </section>

      <section aria-labelledby="judul-proyek">
        <div class="kepala">
          <h2 id="judul-proyek">{{ proyek.length ? `${proyek.length} proyek` : 'Belum ada proyek' }}</h2>
          <p v-if="proyek.length">Urutannya sama dengan di halamanmu.</p>
          <p v-else>Karya yang kamu tambahkan muncul di sini.</p>
        </div>
        <ul>
          <li v-for="(p, i) in proyek" :key="i">
            <NuxtLink :to="studio('proyek')">
              <span class="gambar"><img v-if="p.image" :src="p.image" alt="" loading="lazy"><span v-else>Belum ada gambar</span></span>
              <strong>{{ p.title || 'Tanpa judul' }}</strong>
            </NuxtLink>
          </li>
          <li v-if="proyek.length < LIMITS.projects">
            <NuxtLink :to="studio('proyek')" class="tambah">
              <span class="gambar" aria-hidden="true"><span class="plus" /></span>
              <strong>Tambah proyek</strong>
            </NuxtLink>
          </li>
        </ul>
      </section>

      <section v-if="usul.length" aria-labelledby="judul-usul">
        <div class="kepala">
          <h2 id="judul-usul">Supaya makin kuat</h2>
          <p>Tidak wajib, tapi membantu orang mengenal karyamu.</p>
        </div>
        <ul class="usul">
          <li v-for="u in usul" :key="u.teks"><span>{{ u.teks }}</span><NuxtLink :to="studio(u.langkah)" :aria-label="`Lengkapi: ${u.teks}`">Lengkapi</NuxtLink></li>
        </ul>
      </section>

      <section v-if="saya.published || (berikut !== 'profil' && berikut !== 'proyek')" class="lisan">
        <p><strong>Punya cerita baru?</strong> Ceritakan karyamu, dan Rupa menyusunnya jadi bio dan kartu proyek untuk kamu periksa.</p>
        <NuxtLink to="/cerita" class="tombol tombol-garis">Isi lewat suara</NuxtLink>
      </section>
    </main>
    <main v-else><p class="galat" role="alert">Dasbor belum bisa dimuat. Muat ulang halaman ini sebentar lagi.</p></main>
  </div>
</template>

<style scoped>
.dasbor { min-height: 100svh; background: var(--kertas); }
/* The top of the dashboard wears the colour its owner picked. */
.atas { background: var(--milikku); }
header, main, .pembuka { width: 100%; max-width: 1440px; margin: 0 auto; }
header { display: flex; justify-content: space-between; align-items: center; padding: 14px var(--tepi); }
.merek { font-size: 1.6rem; font-weight: 800; letter-spacing: -0.03em; text-decoration: none; }
.polos { padding: 10px 0; border: 0; background: none; font-weight: 550; font-size: 0.95rem; text-underline-offset: 0.2em; cursor: pointer; }
.polos:hover { text-decoration: underline; }

.pembuka { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); gap: clamp(32px, 5vw, 80px); align-items: end; padding: clamp(20px, 2vw, 32px) var(--tepi) clamp(36px, 3.6vw, 56px); }
.info { display: grid; gap: 22px; justify-items: start; padding-bottom: 2.4rem; }
h1 { font-size: clamp(2.8rem, 6vw, 5.6rem); font-weight: 680; letter-spacing: -0.035em; overflow-wrap: anywhere; }
.ajakan { font-size: 1.2rem; max-width: 34ch; text-wrap: pretty; }
.aksi { display: flex; flex-wrap: wrap; gap: 12px; }
figure { min-width: 0; }
figcaption { margin-top: 12px; font-size: 0.95rem; }

main { padding: clamp(40px, 5vw, 72px) var(--tepi) 96px; display: grid; gap: clamp(56px, 6vw, 88px); }
section { min-width: 0; }
h2 { font-size: clamp(1.6rem, 2.6vw, 2.2rem); font-weight: 680; }
.kepala { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 8px 32px; }

/* Four sheets: done ones take the owner's colour, the next one is inked. */
ol { list-style: none; margin: 24px 0 0; padding: 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
ol a { height: 100%; min-height: 190px; padding: 18px 20px; display: grid; grid-template-rows: minmax(3.4rem, 1fr) auto auto auto; background: var(--latar); text-decoration: none; transition: transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1); }
ol a:hover { transform: translateY(-6px); }
.beres a { background: var(--milikku); }
.kini a { background: var(--tinta); color: var(--kertas); }
.tanda { font-weight: 680; font-size: 1.3rem; line-height: 1.2; }
ol strong { font-size: 1.45rem; font-weight: 680; letter-spacing: -0.02em; line-height: 1.2; }
.buka { margin-top: 12px; font-weight: 600; text-decoration: underline; text-underline-offset: 0.2em; }

ul { margin-top: 24px; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 250px), 1fr)); gap: 28px 20px; }
ul:not(.usul) a { display: grid; gap: 12px; text-decoration: none; }
ul:not(.usul) a:hover strong { text-decoration: underline; text-underline-offset: 0.2em; }
ul strong { font-weight: 650; overflow-wrap: anywhere; }
.gambar { aspect-ratio: 4 / 3; overflow: hidden; display: grid; place-items: center; background: var(--latar); font-size: 0.95rem; }
.gambar img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1); }
ul a:hover .gambar img { transform: scale(1.04); }
.tambah .gambar { background: none; border: 2px solid var(--tinta); }
.plus { width: 34px; height: 34px; background: linear-gradient(var(--tinta), var(--tinta)) center / 100% 2px no-repeat, linear-gradient(var(--tinta), var(--tinta)) center / 2px 100% no-repeat; }

.usul { grid-template-columns: 1fr; gap: 0; }
.usul li { display: flex; justify-content: space-between; align-items: center; gap: 24px; padding: 16px 0; border-top: 1px solid rgb(20 27 52 / 0.2); }
.usul li:last-child { border-bottom: 1px solid rgb(20 27 52 / 0.2); }
.usul span { overflow-wrap: anywhere; min-width: 0; }
.usul a { font-weight: 600; padding: 8px 0; }

.lisan { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 18px 40px; padding: clamp(24px, 3vw, 40px); background: var(--latar); }
.lisan p { flex: 1 1 320px; max-width: 56ch; }

@media (max-width: 860px) {
  .pembuka { grid-template-columns: minmax(0, 1fr); }
  .info { padding-bottom: 0; }
  ol { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  ol a { min-height: 168px; padding: 14px 16px; }
}
@media (max-width: 520px) {
  ul:not(.usul) { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px 12px; }
}
@media (prefers-reduced-motion: reduce) { ol a:hover, ul a:hover .gambar img { transform: none; } }
</style>
