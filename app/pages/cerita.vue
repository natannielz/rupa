<script setup lang="ts">
import { LIMITS, STORY } from '#shared/portfolio'

useHead({ title: 'Ceritakan karyamu | Rupa' })
const { data: saya, error } = await useFetch('/api/saya', { key: 'cerita-saya' })
if (error.value?.statusCode === 401) await navigateTo('/masuk', { replace: true })

interface Draf { role: string, bio: string, projects: { title: string, description: string }[] }
const cerita = ref('')
const draf = ref<Draf>()
const ganti = ref(false)
const sibuk = ref('')
const galat = ref('')
const judulHasil = ref<HTMLElement>()
let selesai = false

const { bisaDengar, mendengar, sementara, masalah, suaraId, membaca, dengar, berhenti, baca, diam } = useSuara((kalimat) => {
  cerita.value = `${cerita.value.trimEnd()} ${kalimat}`.trim().slice(0, STORY.max)
})
const sudahAdaProfil = computed(() => !!(saya.value?.data.role || saya.value?.data.bio))
const salah = (e: any) => e?.data?.statusMessage || 'Gagal tersambung. Cek internetmu, lalu coba lagi. Ceritamu masih ada di kotaknya.'

async function susun() {
  if (draf.value && !confirm('Susun ulang dari cerita? Hasil yang sudah kamu ubah di bawah akan diganti.')) return
  galat.value = ''
  sibuk.value = 'Menyusun ceritamu. Biasanya butuh beberapa detik.'
  diam()
  try {
    await berhenti()
    draf.value = await $fetch('/api/susun', { method: 'POST', body: { cerita: cerita.value } })
    await nextTick()
    judulHasil.value?.focus()
  }
  catch (e) { galat.value = salah(e) }
  finally { sibuk.value = '' }
}

function bacakan() {
  if (membaca.value) return diam()
  const d = draf.value!
  baca([d.role, d.bio, ...d.projects.map((p, i) => `Proyek ${i + 1}: ${p.title}. ${p.description}`)].filter(Boolean).join('.\n'))
}

async function pakai() {
  const d = draf.value!
  galat.value = ''
  sibuk.value = 'Menyimpan…'
  diam()
  try {
    // Read again: the studio may have been open in another tab.
    const kini = await $fetch('/api/saya')
    const projects = [...kini.data.projects, ...d.projects.map(p => ({ ...p, image: '', url: '' }))]
    if (projects.length > LIMITS.projects) {
      galat.value = `Portofoliomu memuat paling banyak ${LIMITS.projects} proyek. Hapus ${projects.length - LIMITS.projects} kartu dulu.`
      return
    }
    const timpa = ganti.value || !(kini.data.role || kini.data.bio)
    const data = { ...kini.data, projects, ...(timpa ? { role: d.role || kini.data.role, bio: d.bio || kini.data.bio } : {}) }
    await $fetch('/api/saya', { method: 'PUT', body: { slug: kini.slug, published: kini.published, data } })
    selesai = true
    await navigateTo({ path: '/studio', query: { langkah: d.projects.length ? 'proyek' : 'profil' } })
  }
  catch (e) { galat.value = salah(e) }
  finally { sibuk.value = '' }
}

const belumDipakai = () => !selesai && !!(cerita.value || draf.value)
onBeforeRouteLeave(() => {
  if (belumDipakai() && !confirm('Ceritamu belum dimasukkan ke portofolio. Tetap tinggalkan halaman ini?')) return false
})
const tahan = (e: BeforeUnloadEvent) => { if (belumDipakai()) e.preventDefault() }
onMounted(() => addEventListener('beforeunload', tahan))
onBeforeUnmount(() => removeEventListener('beforeunload', tahan))
</script>

<template>
  <div class="cerita">
    <header><NuxtLink to="/dasbor">Kembali ke dasbor</NuxtLink></header>

    <main v-if="saya">
      <div class="pengantar">
        <h1>Ceritakan karyamu.</h1>
        <p>Cerita saja seperti ke teman. Rupa menyusunnya jadi bio dan kartu proyek, lalu kamu periksa dan ubah sebelum dipakai.</p>
        <p class="contoh">Misalnya: “Aku desainer, kemarin bikin aplikasi kasir buat UMKM. Sebelumnya aku bikin kemasan kopi untuk kedai teman.”</p>
      </div>

      <form @submit.prevent="susun">
        <div v-if="bisaDengar" class="bicara">
          <button type="button" class="tombol mik" :class="{ hidup: mendengar }" :disabled="!!sibuk" @click="mendengar ? berhenti() : dengar()">
            {{ mendengar ? 'Selesai bicara' : cerita ? 'Lanjut bicara' : 'Mulai bicara' }}
          </button>
          <p aria-live="polite">{{ mendengar ? 'Mendengarkan. Berhenti sejenak tidak apa-apa.' : 'Suaramu diubah jadi teks oleh layanan milik browser. Rupa hanya menerima teksnya.' }}</p>
        </div>
        <p v-else-if="bisaDengar === false">Browser ini belum bisa mendengarkan suara. Ketik saja ceritamu di bawah, hasilnya sama. Untuk bicara, buka halaman ini di Chrome atau Edge.</p>
        <p v-if="masalah" class="galat" role="alert">{{ masalah }}</p>

        <label class="isian">
          Ceritamu
          <textarea v-model="cerita" name="cerita" :maxlength="STORY.max" :placeholder="bisaDengar ? 'Kata-katamu muncul di sini. Kamu juga bisa mengetik.' : 'Ketik ceritamu di sini.'" />
        </label>
        <p v-if="sementara" class="sementara" aria-hidden="true">{{ sementara }}</p>

        <div class="baris">
          <button class="tombol" :class="{ 'tombol-garis': draf }" :disabled="!!sibuk || (cerita.trim().length < STORY.min && !mendengar)">{{ draf ? 'Susun ulang' : 'Susun jadi portofolio' }}</button>
          <small>Teks ceritamu dikirim ke Gemini, AI milik Google. Google bisa memakai dan membacanya untuk mengembangkan produknya, jadi jangan sebut hal yang rahasia.</small>
        </div>
      </form>

      <p v-if="sibuk || galat" :class="{ galat }" :role="galat ? 'alert' : 'status'">{{ galat || sibuk }}</p>

      <section v-if="draf" aria-labelledby="judul-hasil">
        <div class="kepala">
          <h2 id="judul-hasil" ref="judulHasil" tabindex="-1">Hasil susunan</h2>
          <button v-if="suaraId" type="button" class="tombol tombol-garis" @click="bacakan">{{ membaca ? 'Berhenti membaca' : 'Bacakan' }}</button>
        </div>
        <p>Periksa dulu, AI bisa salah menangkap. Semua isinya bisa kamu ubah di sini.</p>
        <p v-if="!suaraId"><small>Perangkat ini tidak punya suara bahasa Indonesia, jadi hasilnya tidak bisa dibacakan.</small></p>

        <label class="isian">Peran<input v-model="draf.role" name="peran" :maxlength="LIMITS.role"></label>
        <label class="isian">Bio<textarea v-model="draf.bio" name="bio" :maxlength="LIMITS.bio" /></label>
        <label v-if="sudahAdaProfil" class="centang"><input v-model="ganti" type="checkbox"> Ganti peran dan bio yang sekarang dengan ini</label>

        <p v-if="!draf.projects.length">Belum ada karya yang tertangkap dari ceritamu. Ceritakan satu karya, lalu susun ulang.</p>
        <ul v-else>
          <li v-for="(p, i) in draf.projects" :key="i">
            <label class="isian">Judul proyek {{ i + 1 }}<input v-model="p.title" :maxlength="LIMITS.title"></label>
            <label class="isian">Cerita proyek<textarea v-model="p.description" :maxlength="LIMITS.description" /></label>
            <button type="button" class="polos" @click="draf.projects.splice(i, 1)">Hapus kartu ini</button>
          </li>
        </ul>

        <p v-if="saya.published">Halamanmu sedang terbit, jadi isi ini langsung terlihat oleh pengunjung.</p>
        <button type="button" class="tombol" :disabled="!!sibuk" @click="pakai">Masukkan ke portofolio</button>
      </section>
    </main>
    <main v-else><p class="galat" role="alert">Halaman ini belum bisa dimuat. Muat ulang sebentar lagi.</p></main>
  </div>
</template>

<style scoped>
.cerita { min-height: 100svh; background: var(--kertas); }
header { padding: 20px var(--tepi); font-weight: 600; }
main { padding: 32px var(--tepi) 96px; max-width: 1000px; display: grid; gap: 40px; }
.pengantar, form, section { display: grid; gap: 20px; }
h1 { font-size: clamp(2.6rem, 6vw, 5rem); }
h2 { font-size: clamp(1.6rem, 2.6vw, 2.2rem); }
h2:focus { outline: none; }
.pengantar p { font-size: 1.15rem; max-width: 56ch; }
.pengantar .contoh { padding: 16px 20px; background: var(--latar); justify-self: start; }
.bicara, .baris, .kepala { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 20px; }
.bicara p, .baris small { flex: 1 1 280px; }
.mik { min-height: 72px; padding: 0 36px; font-size: 1.2rem; }
.mik.hidup { background: #a3102f; border-color: #a3102f; color: var(--kertas); }
form textarea { min-height: 200px; }
.sementara { color: #56607d; }
section { padding-top: 32px; border-top: 2px solid var(--tinta); }
section > .tombol { justify-self: start; }
.centang { display: flex; align-items: center; gap: 12px; font-weight: 600; }
.centang input { width: 24px; height: 24px; accent-color: var(--tinta); }
section ul { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr)); gap: 20px; }
li { display: grid; gap: 14px; padding: 20px; border: 2px solid var(--tinta); align-content: start; justify-items: start; }
li .isian { width: 100%; }
.polos { padding: 0; border: 0; background: none; text-decoration: underline; text-underline-offset: 0.2em; cursor: pointer; }
</style>
