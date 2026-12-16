<script setup lang="ts">
import { LANGKAH, LIMITS, RUPA, RUPA_LABEL, WARNA, stepsDone, type Langkah, type PortfolioData, type Warna } from '#shared/portfolio'

useHead({ title: 'Studio Rupa' })

const { data: saya, error } = await useFetch('/api/saya', { key: 'studio-saya' })
if (error.value?.statusCode === 401) await navigateTo('/masuk', { replace: true })

const JUDUL: Record<Langkah, { tab: string, judul: string, guna: string }> = {
  profil: { tab: 'Profil', judul: 'Isi profil', guna: 'Nama dan peranmu tampil paling besar di bagian atas halaman. Bio dan kontak menyusul di bawahnya.' },
  proyek: { tab: 'Proyek', judul: 'Tambah proyek', guna: 'Tiap proyek tampil sebagai satu gambar besar dengan judul dan ceritanya. Yang paling atas dilihat lebih dulu.' },
  tampilan: { tab: 'Tampilan', judul: 'Pilih tampilan', guna: 'Bagian ini menyambut orang saat halamanmu dibuka. Pakai bentuk 3D, atau cukup nama dan warnamu. Hasilnya langsung terlihat di pratinjau.' },
  terbit: { tab: 'Terbitkan', judul: 'Terbitkan halamanmu', guna: 'Setelah terbit, siapa pun yang punya tautannya bisa melihat portofoliomu.' },
}
const route = useRoute()
const langkah = computed<Langkah>(() => LANGKAH.find(l => l === route.query.langkah) ?? 'profil')
const lanjut = computed(() => LANGKAH[LANGKAH.indexOf(langkah.value) + 1])

type Rekaman = NonNullable<typeof saya.value>
const slug = ref('')
const terbit = ref(false)
const slugTersimpan = ref('')
const data = ref<PortfolioData>(null as unknown as PortfolioData)
const tersimpan = ref('')
const status = ref('')
const galat = ref(!saya.value && error.value ? 'Studio belum bisa dimuat. Muat ulang halaman ini sebentar lagi.' : '')
const sibuk = ref(false)

const potret = () => JSON.stringify({ slug: slug.value, data: data.value })
function pakai(r: Rekaman) {
  slug.value = r.slug
  slugTersimpan.value = r.slug
  terbit.value = r.published
  data.value = structuredClone(r.data)
  tersimpan.value = potret()
}
if (saya.value) pakai(saya.value)
const berubah = computed(() => !!data.value && potret() !== tersimpan.value)
const selesai = computed(() => stepsDone(data.value, terbit.value))
const kurang = computed(() => LANGKAH.filter(l => l !== 'terbit' && !selesai.value[l]))
const kabar = computed(() => sibuk.value || unggahan.value !== null ? status.value
  : berubah.value ? 'Ada perubahan yang belum disimpan.'
    : status.value || (terbit.value ? 'Halamanmu sedang terbit.' : 'Halamanmu masih draf.'))

const salah = (e: any) => e?.data?.statusMessage || 'Gagal tersambung. Cek internetmu, lalu coba lagi.'

async function simpan(publish = terbit.value) {
  galat.value = ''
  status.value = 'Menyimpan…'
  sibuk.value = true
  const tadi = terbit.value
  try {
    pakai(await $fetch('/api/saya', { method: 'PUT', body: { slug: slug.value, published: publish, data: data.value } }))
    status.value = publish && !tadi ? 'Halamanmu sudah terbit.'
      : !publish && tadi ? 'Halamanmu tidak terbit lagi. Isinya tetap tersimpan.'
        : publish ? 'Tersimpan. Perubahannya sudah tampil di halamanmu.' : 'Tersimpan sebagai draf.'
    return true
  }
  catch (e) {
    status.value = ''
    galat.value = salah(e)
  }
  finally {
    sibuk.value = false
  }
}

async function simpanLanjut() {
  if (langkah.value === 'tampilan') data.value.styled = true
  if (await simpan() && lanjut.value) {
    await navigateTo({ query: { langkah: lanjut.value } })
    scrollTo({ top: 0 })
  }
}

onBeforeRouteLeave(() => {
  if (berubah.value && !confirm('Ada perubahan yang belum disimpan. Tetap tinggalkan halaman ini?')) return false
})
const tahan = (e: BeforeUnloadEvent) => { if (berubah.value) e.preventDefault() }
onMounted(() => addEventListener('beforeunload', tahan))
onBeforeUnmount(() => removeEventListener('beforeunload', tahan))

function tambahProyek() {
  data.value.projects.push({ title: '', description: '', image: '', url: '' })
}
function hapusProyek(i: number) {
  const p = data.value.projects[i]!
  if ((p.title || p.description || p.image || p.url)
    && !confirm(`Hapus proyek ${p.title ? `"${p.title}"` : 'ini'}? Isinya ikut hilang.`)) return
  data.value.projects.splice(i, 1)
}
function geser(i: number, arah: -1 | 1) {
  const list = data.value.projects
  ;[list[i], list[i + arah]] = [list[i + arah]!, list[i]!]
}

// Downscale to 1600px before upload; webp, or jpeg where the browser can't encode webp.
async function kecilkan(file: File) {
  const bmp = await createImageBitmap(file)
  const s = Math.min(1, 1600 / Math.max(bmp.width, bmp.height))
  const c = document.createElement('canvas')
  c.width = Math.round(bmp.width * s)
  c.height = Math.round(bmp.height * s)
  const ctx = c.getContext('2d')!
  ctx.drawImage(bmp, 0, 0, c.width, c.height)
  bmp.close()
  const jadi = (type: string) => new Promise<Blob | null>(r => c.toBlob(r, type, 0.85))
  let blob = await jadi('image/webp')
  if (blob?.type !== 'image/webp') {
    ctx.globalCompositeOperation = 'destination-over'
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, c.width, c.height)
    blob = await jadi('image/jpeg')
  }
  if (!blob) throw new Error('encode')
  return blob
}

const unggahan = ref<number | null>(null)
async function unggah(i: number, ev: Event) {
  const input = ev.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  galat.value = ''
  status.value = 'Mengunggah gambar…'
  unggahan.value = i
  try {
    const blob = await kecilkan(file).catch(() => { throw { data: { statusMessage: 'Gambar ini tidak bisa dibaca. Coba file JPG, PNG, atau WebP lain.' } } })
    const { path } = await $fetch('/api/gambar', { method: 'POST', body: blob, headers: { 'content-type': blob.type } })
    data.value.projects[i]!.image = path
    status.value = 'Gambar terpasang. Jangan lupa simpan.'
  }
  catch (e) {
    status.value = ''
    galat.value = salah(e)
  }
  finally {
    unggahan.value = null
  }
}

const warna = computed(() => WARNA[data.value?.warna ?? 'kobalt'])
const daftarWarna = Object.entries(WARNA) as [Warna, typeof WARNA[Warna]][]
</script>

<template>
  <main v-if="data" class="studio">
    <header class="bar">
      <NuxtLink to="/dasbor" class="kembali">Kembali ke dasbor</NuxtLink>
      <p class="status" aria-live="polite">
        <span v-if="galat" class="galat">{{ galat }}</span>
        <span v-else>{{ kabar }}</span>
      </p>
      <button type="button" class="tombol" :disabled="sibuk || !berubah" @click="simpan()">Simpan</button>
    </header>

    <nav class="tab" aria-label="Langkah membuat portofolio">
      <NuxtLink
        v-for="(l, i) in LANGKAH" :key="l" :to="{ query: { langkah: l } }"
        :class="{ kini: l === langkah }" :aria-current="l === langkah ? 'step' : undefined"
      >
        <span class="tanda" :class="{ beres: selesai[l] }" aria-hidden="true">{{ selesai[l] ? '✓' : i + 1 }}</span>
        {{ JUDUL[l].tab }}<span v-if="selesai[l]" class="sembunyi">, selesai</span>
      </NuxtLink>
    </nav>

    <form class="isi" @submit.prevent="simpanLanjut">
      <div class="pengantar">
        <h1>{{ JUDUL[langkah].judul }}</h1>
        <p>{{ JUDUL[langkah].guna }}</p>
        <p v-if="langkah === 'profil' || langkah === 'proyek'"><NuxtLink to="/cerita">Isi lewat suara</NuxtLink> kalau lebih suka bercerita.</p>
      </div>

      <template v-if="langkah === 'profil'">
        <section>
          <label class="isian">Nama<input v-model="data.name" name="name" autocomplete="name" :maxlength="LIMITS.name"></label>
          <label class="isian">Peran<input v-model="data.role" name="role" autocomplete="organization-title" :maxlength="LIMITS.role" placeholder="Misalnya: desainer produk"></label>
          <label class="isian">Bio<textarea v-model="data.bio" name="bio" :maxlength="LIMITS.bio" placeholder="Dua atau tiga kalimat tentang apa yang kamu kerjakan" /></label>
          <label class="isian">Email kontak<input v-model="data.email" type="email" name="email" autocomplete="email"><small>Tampil di halamanmu. Kosongkan kalau tidak mau.</small></label>
        </section>
        <section>
          <h2>Tautan lain</h2>
          <p>Misalnya Instagram, LinkedIn, atau Behance. Boleh dilewati.</p>
          <div v-for="(l, i) in data.links" :key="i" class="tautan">
            <label class="isian">Label<input v-model="l.label" :maxlength="LIMITS.label" placeholder="Instagram"></label>
            <label class="isian">Alamat<input v-model="l.url" type="text" inputmode="url" :maxlength="LIMITS.url" placeholder="https://"></label>
            <button type="button" class="polos" @click="data.links.splice(i, 1)">Hapus</button>
          </div>
          <button v-if="data.links.length < LIMITS.links" type="button" class="tombol tombol-garis" @click="data.links.push({ label: '', url: '' })">Tambah tautan</button>
          <small v-if="data.links.length">Tautan tanpa alamat tidak ikut disimpan.</small>
        </section>
      </template>

      <section v-else-if="langkah === 'proyek'">
        <p v-if="!data.projects.length">Belum ada proyek. Mulai dari karya yang paling ingin kamu tunjukkan.</p>
        <div v-for="(p, i) in data.projects" :key="i" class="proyek">
          <h2>{{ p.title || `Proyek ${i + 1}` }}</h2>
          <div class="gambar">
            <img v-if="p.image" :src="p.image" alt="" width="160" height="100">
            <label class="tombol tombol-garis">
              {{ unggahan === i ? 'Mengunggah…' : p.image ? 'Ganti gambar' : 'Pilih gambar' }}
              <input type="file" accept="image/jpeg,image/png,image/webp" class="sembunyi" :disabled="unggahan !== null" @change="unggah(i, $event)">
            </label>
            <button v-if="p.image" type="button" class="polos" @click="p.image = ''">Lepas gambar</button>
          </div>
          <label class="isian">Judul<input v-model="p.title" :maxlength="LIMITS.title"></label>
          <label class="isian">Cerita proyek<textarea v-model="p.description" :maxlength="LIMITS.description" placeholder="Apa masalahnya, apa yang kamu buat, dan apa hasilnya" /></label>
          <label class="isian">Tautan ke karya<input v-model="p.url" type="text" inputmode="url" :maxlength="LIMITS.url" placeholder="https://"><small>Boleh dikosongkan.</small></label>
          <div class="baris">
            <button type="button" class="polos" :disabled="i === 0" @click="geser(i, -1)">Naikkan</button>
            <button type="button" class="polos" :disabled="i === data.projects.length - 1" @click="geser(i, 1)">Turunkan</button>
            <button type="button" class="polos" @click="hapusProyek(i)">Hapus proyek</button>
          </div>
        </div>
        <button v-if="data.projects.length < LIMITS.projects" type="button" class="tombol tombol-garis" @click="tambahProyek">Tambah proyek</button>
      </section>

      <section v-else-if="langkah === 'tampilan'">
        <fieldset>
          <legend>Pembuka halaman</legend>
          <div class="pilihan">
            <button
              v-for="r in RUPA" :key="r" type="button" class="tombol tombol-garis"
              :aria-pressed="!data.polos && data.rupa === r" @click="data.rupa = r; data.polos = false"
            >{{ RUPA_LABEL[r] }}</button>
            <button type="button" class="tombol tombol-garis" :aria-pressed="data.polos" @click="data.polos = true">Tanpa 3D</button>
          </div>
          <small v-if="data.polos">Halamanmu dibuka dengan nama dan warnamu saja.</small>
          <small v-else-if="data.rupa === 'galeri'">Galeri mencetak gambar proyekmu di tiap lembarnya.{{ data.projects.some(p => p.image) ? '' : ' Tambahkan gambar proyek dulu supaya lembarnya terisi.' }}</small>
        </fieldset>
        <fieldset>
          <legend>Warna</legend>
          <div class="pilihan">
            <button
              v-for="[k, w] in daftarWarna" :key="k" type="button" class="tombol tombol-garis warna"
              :aria-pressed="data.warna === k" @click="data.warna = k"
            >
              <span class="contoh" :style="{ background: w.bg, borderColor: w.ink }" aria-hidden="true" />{{ w.label }}
            </button>
          </div>
        </fieldset>
      </section>

      <section v-else>
        <label class="isian">
          Alamat halaman
          <input v-model.trim="slug" name="slug" autocomplete="off" spellcheck="false" maxlength="30" aria-describedby="alamat-bantu">
          <small id="alamat-bantu">Halamanmu akan ada di /p/{{ slug || '…' }}. Pakai huruf kecil, angka, dan tanda hubung.</small>
        </label>
        <p v-if="kurang.length">
          Yang belum lengkap:
          <template v-for="(l, i) in kurang" :key="l">{{ i ? ', ' : '' }}<NuxtLink :to="{ query: { langkah: l } }">{{ JUDUL[l].tab.toLowerCase() }}</NuxtLink></template>.
          Kamu tetap bisa menerbitkan dan melengkapinya nanti.
        </p>
        <AlamatHalaman v-if="terbit" :slug="slugTersimpan" />
        <div class="baris">
          <button type="button" class="tombol" :class="{ 'tombol-garis': terbit }" :disabled="sibuk" @click="simpan(!terbit)">{{ terbit ? 'Batalkan terbit' : 'Terbitkan sekarang' }}</button>
          <a v-if="terbit" :href="`/p/${slugTersimpan}`" target="_blank" rel="noopener" class="tombol">Lihat halaman publik</a>
        </div>
      </section>

      <button v-if="lanjut" class="tombol" :disabled="sibuk || unggahan !== null">Simpan dan lanjut ke {{ JUDUL[lanjut].tab.toLowerCase() }}</button>
    </form>

    <aside class="pratinjau" aria-labelledby="judul-pratinjau">
      <div class="lengket">
        <h2 id="judul-pratinjau">Pratinjau kepala halaman</h2>
        <p>Ini bagian pertama yang dilihat orang saat membuka portofoliomu. Perubahan di formulir langsung tampil di sini.</p>
        <BingkaiPratinjau :data="data" :slug="slug" />
        <p class="sesudah">{{ data.projects.length ? 'Di bawahnya: bio, lalu proyekmu dengan urutan ini.' : 'Di bawahnya nanti: bio, lalu proyek-proyekmu.' }}</p>
        <ul v-if="data.projects.length">
          <li v-for="(p, i) in data.projects" :key="i">
            <img v-if="p.image" :src="p.image" :alt="p.title || `Proyek ${i + 1}`">
            <span v-else>{{ p.title || `Proyek ${i + 1}` }}</span>
          </li>
        </ul>
      </div>
    </aside>
  </main>
  <main v-else class="studio-galat">
    <p class="galat" role="alert">{{ galat }}</p>
  </main>
</template>

<style scoped>
.studio {
  display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr);
  grid-template-areas: 'bar bar' 'tab tab' 'isi pratinjau'; grid-template-rows: auto auto 1fr;
  min-height: 100vh; background: var(--kertas);
}
.bar {
  grid-area: bar; position: sticky; top: 0; z-index: 2; display: flex; align-items: center;
  gap: 12px 24px; padding: 12px var(--tepi); background: var(--kertas);
}
.kembali { font-weight: 600; margin-right: auto; }
.status { font-size: 16px; text-align: right; }
.bar .tombol { min-height: 44px; }

.tab { grid-area: tab; display: grid; grid-template-columns: repeat(4, 1fr); border-block: 2px solid var(--tinta); }
.tab a { display: flex; align-items: center; gap: 12px; padding: 12px var(--tepi); font-weight: 600; text-decoration: none; outline-offset: -5px; }
.tab a + a { border-left: 2px solid var(--tinta); padding-left: 20px; }
.tab a:hover { background: var(--latar); }
.tab .kini, .tab .kini:hover { background: var(--tinta); color: var(--kertas); }
.tab .kini:focus-visible { outline-color: var(--kertas); }
.tanda { flex: none; width: 30px; height: 30px; display: grid; place-items: center; border: 2px solid currentColor; font-size: 0.9rem; }
.tanda.beres { background: #b9e2cd; color: var(--tinta); }

.polos { padding: 0; border: 0; background: none; text-decoration: underline; text-underline-offset: 0.2em; cursor: pointer; }
.polos:disabled { opacity: 0.4; cursor: default; }
.isi { grid-area: isi; padding: 40px var(--tepi) 96px; display: grid; gap: 40px; align-content: start; justify-items: start; }
.isi > section, .pengantar { width: 100%; max-width: 620px; }
.pengantar { display: grid; gap: 12px; }
h1 { font-size: clamp(2.2rem, 3.6vw, 3.4rem); }
section { display: grid; gap: 20px; }
h2 { font-size: 1.5rem; line-height: 1.15; }
fieldset { border: 0; padding: 0; margin: 0 0 12px; display: grid; gap: 10px; }
legend { font-weight: 600; padding: 0; margin-bottom: 10px; }
.pilihan { display: flex; flex-wrap: wrap; gap: 8px; }
.pilihan .tombol { min-height: 48px; padding: 0 18px; }
.warna { gap: 10px; }
.contoh { width: 18px; height: 18px; border: 4px solid; }
.proyek { display: grid; gap: 16px; padding: 20px 0 28px; border-top: 2px solid var(--tinta); }
.gambar { display: flex; flex-wrap: wrap; align-items: center; gap: 16px; }
.gambar img { width: 160px; height: 100px; object-fit: cover; }
.sembunyi { position: absolute; width: 1px; height: 1px; opacity: 0; overflow: hidden; }
.gambar label:focus-within { outline: 3px solid var(--tinta); outline-offset: 3px; }
.baris { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 20px; }
.tautan { display: grid; grid-template-columns: 1fr 2fr auto; gap: 12px; align-items: end; }
.tautan .polos { min-height: 48px; }

.pratinjau { grid-area: pratinjau; background: var(--latar); padding: 40px var(--tepi) 40px clamp(24px, 3vw, 48px); }
.lengket { position: sticky; top: 92px; display: grid; gap: 14px; }
.lengket ul { display: flex; flex-wrap: wrap; gap: 8px; }
.lengket li { width: 104px; height: 66px; background: var(--kertas); overflow: hidden; }
.lengket li img { width: 100%; height: 100%; object-fit: cover; }
.lengket li span { display: block; padding: 6px 8px; font-size: 0.75rem; line-height: 1.25; }
.studio-galat { padding: 40px var(--tepi); }

@media (max-width: 860px) {
  .studio { grid-template-columns: minmax(0, 1fr); grid-template-areas: 'bar' 'tab' 'isi' 'pratinjau'; grid-template-rows: auto; }
  .bar { flex-wrap: wrap; }
  .status { order: 3; flex-basis: 100%; text-align: left; }
  .tab a, .tab a + a { flex-direction: column; gap: 4px; padding: 10px 4px; font-size: 0.85rem; }
  .pratinjau { padding: 32px var(--tepi) 56px; }
  .lengket { position: static; }
  .isi { padding-bottom: 48px; }
  .tautan { grid-template-columns: 1fr; }
}
</style>
