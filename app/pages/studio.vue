<script setup lang="ts">
import { LIMITS, RUPA, RUPA_LABEL, WARNA, type PortfolioData, type Warna } from '#shared/portfolio'

useHead({ title: 'Studio Rupa' })

const { data: saya, error } = await useFetch('/api/saya', { key: 'studio-saya' })
if (error.value?.statusCode === 401) await navigateTo('/masuk', { replace: true })

type Rekaman = NonNullable<typeof saya.value>
const slug = ref('')
const terbit = ref(false)
const slugTersimpan = ref('')
const data = ref<PortfolioData>(null as unknown as PortfolioData)
const tersimpan = ref('')
const status = ref('')
const galat = ref(!saya.value && error.value ? 'Studio belum bisa dimuat. Muat ulang halaman ini sebentar lagi.' : '')
const sibuk = ref(false)
let pergi = false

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
        : publish ? 'Tersimpan. Perubahannya sudah tampil di halamanmu.' : 'Tersimpan.'
  }
  catch (e) {
    status.value = ''
    galat.value = salah(e)
  }
  finally {
    sibuk.value = false
  }
}

async function keluar() {
  if (berubah.value && !confirm('Ada perubahan yang belum disimpan. Tetap keluar?')) return
  await $fetch('/api/keluar', { method: 'POST' }).catch(() => {})
  pergi = true
  await navigateTo('/')
}

onBeforeRouteLeave(() => {
  if (!pergi && berubah.value && !confirm('Ada perubahan yang belum disimpan. Tetap tinggalkan halaman ini?')) return false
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
  <main v-if="data" class="studio" :style="{ '--warna-bg': warna.bg }">
    <header class="bar">
      <NuxtLink to="/" class="merek">Rupa</NuxtLink>
      <div class="aksi">
        <button type="button" class="tombol" :disabled="sibuk" @click="simpan()">Simpan</button>
        <button type="button" class="tombol tombol-garis" :disabled="sibuk" @click="simpan(!terbit)">
          {{ terbit ? 'Batalkan terbit' : 'Terbitkan' }}
        </button>
        <a v-if="terbit" :href="`/p/${slugTersimpan}`" target="_blank" rel="noopener">Lihat halaman</a>
        <button type="button" class="polos" @click="keluar">Keluar</button>
      </div>
      <p class="status" aria-live="polite">
        <span v-if="galat" class="galat">{{ galat }}</span>
        <span v-else>{{ status || (berubah ? 'Ada perubahan yang belum disimpan.' : '') }}</span>
      </p>
    </header>

    <aside class="pratinjau" aria-label="Pratinjau">
      <div class="panggung">
        <ClientOnly><RupaObjek :shape="data.rupa" :ink="warna.ink" /></ClientOnly>
        <div class="teks">
          <p class="nama">{{ data.name || 'Namamu' }}</p>
          <p v-if="data.role">{{ data.role }}</p>
        </div>
      </div>
    </aside>

    <form class="isi" @submit.prevent="simpan()">
      <section>
        <h2>Tentang kamu</h2>
        <label class="isian">
          Alamat halaman
          <input v-model.trim="slug" name="slug" autocomplete="off" spellcheck="false" maxlength="30" aria-describedby="alamat-bantu">
          <small id="alamat-bantu">Halamanmu ada di /p/{{ slug || '…' }}. Huruf kecil, angka, dan tanda hubung.</small>
        </label>
        <label class="isian">Nama<input v-model="data.name" name="name" autocomplete="name" :maxlength="LIMITS.name"></label>
        <label class="isian">Peran<input v-model="data.role" name="role" autocomplete="organization-title" :maxlength="LIMITS.role" placeholder="Misalnya: desainer produk"></label>
        <label class="isian">Bio<textarea v-model="data.bio" name="bio" :maxlength="LIMITS.bio" /></label>
        <label class="isian">Email kontak<input v-model="data.email" type="email" name="email" autocomplete="email"><small>Tampil di halamanmu. Kosongkan kalau tidak mau.</small></label>
      </section>

      <section>
        <h2>Tampilan</h2>
        <fieldset>
          <legend>Rupa</legend>
          <div class="pilihan">
            <button
              v-for="r in RUPA" :key="r" type="button" class="tombol tombol-garis"
              :aria-pressed="data.rupa === r" @click="data.rupa = r"
            >{{ RUPA_LABEL[r] }}</button>
          </div>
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

      <section>
        <h2>Proyek</h2>
        <p v-if="!data.projects.length">Belum ada proyek. Tambahkan satu untuk mengisi halamanmu.</p>
        <div v-for="(p, i) in data.projects" :key="i" class="proyek">
          <h3>Proyek {{ i + 1 }}</h3>
          <label class="isian">Judul<input v-model="p.title" :maxlength="LIMITS.title"></label>
          <label class="isian">Keterangan<textarea v-model="p.description" :maxlength="LIMITS.description" /></label>
          <label class="isian">Tautan<input v-model="p.url" type="url" inputmode="url" :maxlength="LIMITS.url" placeholder="https://"></label>
          <div class="gambar">
            <img v-if="p.image" :src="p.image" alt="" width="96" height="72">
            <label class="tombol tombol-garis">
              {{ unggahan === i ? 'Mengunggah…' : p.image ? 'Ganti gambar' : 'Pilih gambar' }}
              <input type="file" accept="image/jpeg,image/png,image/webp" class="sembunyi" :disabled="unggahan !== null" @change="unggah(i, $event)">
            </label>
            <button v-if="p.image" type="button" class="polos" @click="p.image = ''">Lepas gambar</button>
          </div>
          <div class="baris">
            <button type="button" class="polos" :disabled="i === 0" @click="geser(i, -1)">Naikkan</button>
            <button type="button" class="polos" :disabled="i === data.projects.length - 1" @click="geser(i, 1)">Turunkan</button>
            <button type="button" class="polos" @click="hapusProyek(i)">Hapus proyek</button>
          </div>
        </div>
        <button v-if="data.projects.length < LIMITS.projects" type="button" class="tombol tombol-garis" @click="tambahProyek">Tambah proyek</button>
      </section>

      <section>
        <h2>Tautan</h2>
        <div v-for="(l, i) in data.links" :key="i" class="tautan">
          <label class="isian">Label<input v-model="l.label" :maxlength="LIMITS.label" placeholder="Instagram"></label>
          <label class="isian">Alamat<input v-model="l.url" type="url" inputmode="url" :maxlength="LIMITS.url" placeholder="https://"></label>
          <button type="button" class="polos" @click="data.links.splice(i, 1)">Hapus</button>
        </div>
        <button v-if="data.links.length < LIMITS.links" type="button" class="tombol tombol-garis" @click="data.links.push({ label: '', url: '' })">Tambah tautan</button>
        <small v-if="data.links.length">Tautan tanpa alamat tidak ikut disimpan.</small>
      </section>
    </form>
  </main>
  <main v-else class="studio-galat">
    <p class="galat" role="alert">{{ galat }}</p>
  </main>
</template>

<style scoped>
.studio {
  display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  grid-template-areas: 'bar pratinjau' 'isi pratinjau'; grid-template-rows: auto 1fr;
  min-height: 100vh; background: var(--kertas);
}
.bar {
  grid-area: bar; position: sticky; top: 0; z-index: 2; display: flex; flex-wrap: wrap; align-items: center;
  gap: 12px 20px; padding: 16px var(--tepi); background: var(--kertas); border-bottom: 2px solid var(--tinta);
}
.merek { font-weight: 700; text-decoration: none; margin-right: auto; }
.aksi { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 16px; }
.status { flex-basis: 100%; min-height: 1.5em; font-size: 16px; }
.polos { padding: 0; border: 0; background: none; text-decoration: underline; text-underline-offset: 0.2em; cursor: pointer; }
.polos:disabled { opacity: 0.4; cursor: default; }

.pratinjau { grid-area: pratinjau; background: var(--warna-bg); }
.panggung { position: sticky; top: 0; height: 100vh; overflow: hidden; }
.teks { position: absolute; left: var(--tepi); right: var(--tepi); bottom: 48px; }
.nama { font-size: clamp(40px, 5vw, 80px); font-weight: 700; line-height: 0.98; letter-spacing: -0.03em; overflow-wrap: anywhere; }

.isi { grid-area: isi; padding: 32px var(--tepi) 96px; display: grid; gap: 56px; }
section { display: grid; gap: 20px; }
h2 { font-size: 32px; }
h3 { font-size: 20px; }
fieldset { border: 0; padding: 0; margin: 0; display: grid; gap: 10px; }
legend { font-weight: 600; padding: 0; margin-bottom: 10px; }
.pilihan { display: flex; flex-wrap: wrap; gap: 8px; }
.pilihan .tombol { min-height: 44px; padding: 0 18px; }
.pilihan .tombol[aria-pressed='true'] { background: var(--tinta); color: var(--kertas); }
.warna { gap: 10px; }
.contoh { width: 18px; height: 18px; border: 4px solid; }
.proyek { display: grid; gap: 14px; padding-top: 20px; border-top: 2px solid var(--tinta); }
.gambar { display: flex; flex-wrap: wrap; align-items: center; gap: 16px; }
.gambar img { width: 96px; height: 72px; object-fit: cover; }
.sembunyi { position: absolute; width: 1px; height: 1px; opacity: 0; }
.gambar label:focus-within { outline: 3px solid var(--tinta); outline-offset: 3px; }
.baris { display: flex; flex-wrap: wrap; gap: 20px; }
.tautan { display: grid; grid-template-columns: 1fr 2fr auto; gap: 12px; align-items: end; }
.tautan .polos { min-height: 48px; }
.studio-galat { padding: 40px var(--tepi); }

@media (max-width: 860px) {
  .studio { grid-template-columns: 1fr; grid-template-areas: 'bar' 'pratinjau' 'isi'; grid-template-rows: auto auto 1fr; }
  .merek { display: none; }
  .bar { padding-block: 10px; }
  .aksi { gap: 4px 14px; }
  .aksi .tombol { min-height: 44px; padding: 0 16px; }
  .panggung { position: relative; height: 240px; }
  .teks { bottom: 20px; }
  .nama { font-size: 36px; }
  .tautan { grid-template-columns: 1fr; }
}
</style>
