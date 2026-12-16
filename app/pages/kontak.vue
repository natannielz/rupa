<script setup lang="ts">
import { alamatPesan, cekPesan } from '#shared/portfolio'

const { anggota } = usePortofolio()
useSeoMeta({ title: 'Hubungi tim Rupa', description: 'Kirim pesan ke tim Rupa atau ke salah satu anggotanya.' })

// User flow: fill in, check, confirm in the modal, finish on GitHub, done.
const form = reactive({ kepada: 'Tim Rupa', nama: '', isi: '' })
const diperiksa = ref(false)
const salah = computed(() => diperiksa.value ? cekPesan(form) : {})
const tanya = ref(false)
const terbuka = ref(false)
const penerima = computed(() => anggota.find(a => a.name === form.kepada))
const terisi = computed(() => [form.nama, form.isi].filter(x => x.trim()).length)
const alamat = computed(() => alamatPesan(form))
function periksa() {
  diperiksa.value = true
  const pertama = Object.keys(salah.value)[0]
  if (pertama) document.getElementById(`isian-${pertama}`)?.focus()
  else tanya.value = true
}
function selesai() { tanya.value = false; terbuka.value = true }
function ulang() {
  Object.assign(form, { nama: '', isi: '' })
  diperiksa.value = terbuka.value = false
}
</script>

<template>
  <div class="hal">
    <NavSitus />
    <main id="isi">
      <header>
        <h1><HurufNama teks="Kirim surat ke kami" /></h1>
        <svg viewBox="0 0 200 120" aria-hidden="true" :class="{ terbang: terbuka }" :style="{ '--isi': terisi }"><mask id="jejak" maskUnits="userSpaceOnUse" x="-190" y="-40" width="300" height="220"><path class="jejak" pathLength="1" stroke-dasharray="1" d="M-150 92C-105 30-70 128-20 100S40 72 60 84" fill="none" stroke="#fff" stroke-width="12" /></mask><path class="jalur" mask="url(#jejak)" d="M-150 92C-105 30-70 128-20 100S40 72 60 84" fill="none" stroke="#141b34" stroke-width="2.5" stroke-dasharray="7 7" /><path d="M4 58 196 4 118 116 84 78Z" fill="#fff" /><path d="M196 4 84 78v34l20-24Z" fill="#E2347C" /><path d="M4 58 196 4 84 78Z" fill="#fff" stroke="#141b34" stroke-width="1.5" /></svg>
      </header>

      <div class="kolom">
        <section v-if="terbuka" class="kertas" role="status">
          <h2>Tinggal satu langkah</h2>
          <p>Pesanmu sudah terisi di tab GitHub yang baru terbuka. Tekan tombol kirim di sana supaya sampai ke kami. Kamu perlu masuk ke akun GitHub.</p>
          <div class="aksi">
            <a :href="alamat" target="_blank" rel="noopener" class="tombol">Buka lagi tab GitHub</a>
            <button type="button" class="tombol kedua" @click="ulang">Tulis pesan lain</button>
          </div>
        </section>
        <form v-else class="kertas" novalidate @submit.prevent="periksa">
          <div :key="form.kepada" class="prangko" aria-hidden="true"><div :style="{ '--bg': penerima?.colors.bg ?? '#B9E2CD' }"><MaskotKertas v-if="penerima" :nama="penerima.slug" :frame="0" /><span v-else>Rupa</span></div></div>
          <label for="kepada">Untuk</label>
          <select id="kepada" v-model="form.kepada">
            <option>Tim Rupa</option>
            <option v-for="a in anggota" :key="a.slug">{{ a.name }}</option>
          </select>
          <label for="isian-nama">Namamu</label>
          <input id="isian-nama" v-model="form.nama" maxlength="80" autocomplete="name" :aria-invalid="!!salah.nama" aria-describedby="nama-salah">
          <p id="nama-salah" class="salah">{{ salah.nama }}</p>
          <label for="isian-isi">Pesan</label>
          <textarea id="isian-isi" v-model="form.isi" rows="6" maxlength="1000" :aria-invalid="!!salah.isi" aria-describedby="isi-salah isi-ket" />
          <p id="isi-salah" class="salah">{{ salah.isi }}</p>
          <p id="isi-ket" class="ket">Pesan dikirim sebagai issue di GitHub dan bisa dibaca siapa saja. Jangan tulis nomor telepon atau data pribadi.</p>
          <button class="tombol">Periksa pesan</button>
        </form>

        <section class="langsung">
          <h2>Atau langsung ke orangnya</h2>
          <ul>
            <li v-for="a in anggota" :key="a.slug">
              <NuxtLink :to="`/p/${a.slug}`">{{ a.name }}</NuxtLink>
              <span v-if="a.links.length"><a v-for="l in a.links" :key="l.url" :href="l.url" target="_blank" rel="noopener">{{ l.label }}</a></span>
              <span v-else>Kontak menyusul</span>
            </li>
          </ul>
        </section>
      </div>
    </main>

    <ModalDialog v-model:open="tanya" judul="Lanjut kirim pesan ini?">
      <p>Untuk <strong>{{ form.kepada }}</strong>, dari <strong>{{ form.nama }}</strong>:</p>
      <blockquote>{{ form.isi }}</blockquote>
      <p>GitHub akan terbuka di tab baru dengan pesan ini. Isinya baru terkirim setelah kamu menekan tombol kirim di sana.</p>
      <template #aksi><a :href="alamat" target="_blank" rel="noopener" class="tombol" @click="selesai">Lanjut ke GitHub</a></template>
      <template #tutup>Ubah dulu</template>
    </ModalDialog>
  </div>
</template>

<style scoped>
.hal { min-height: 100svh; background: #FFD649; overflow-x: clip; }
main { padding: clamp(16px, 3vw, 44px) var(--tepi) clamp(56px, 8vw, 110px); }
header { display: flex; align-items: center; justify-content: space-between; gap: 24px; margin-bottom: clamp(24px, 4vw, 52px); }
h1 { font-size: clamp(2.8rem, 7.6vw, 8rem); font-weight: 780; letter-spacing: -0.05em; line-height: 0.9; max-width: 9ch; }
svg { flex: none; width: clamp(96px, 24vw, 380px); overflow: visible; }
.terbang { animation: terbang 1.6s cubic-bezier(0.5, 0, 0.9, 0.6) forwards; }
@keyframes terbang { 25% { transform: translate(-40px, 14px) rotate(4deg); } to { transform: translate(60vw, -70vh) rotate(-16deg); } }
.kolom { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); gap: 44px clamp(28px, 6vw, 100px); align-items: start; }
.kertas { padding: clamp(22px, 4vw, 48px); background: var(--kertas); box-shadow: 0 26px 60px rgb(20 27 52 / 0.18); display: grid; }
section.kertas { gap: 18px; }
label { font-weight: 650; margin-bottom: 6px; }
input, select, textarea { width: 100%; min-height: 52px; padding: 12px 14px; border: 2px solid var(--tinta); border-radius: 0; background: var(--kertas); }
select { margin-bottom: 28px; }
textarea { resize: vertical; display: block; }
[aria-invalid='true'] { border-color: #B3123F; box-shadow: inset 0 0 0 1px #B3123F; }
.salah { min-height: 32px; padding-top: 4px; color: #B3123F; font-size: 0.95rem; font-weight: 600; }
.ket { font-size: 0.95rem; margin-bottom: 20px; }
form .tombol { justify-self: start; }
h2 { font-size: clamp(1.7rem, 2.8vw, 2.6rem); }
.langsung ul { margin-top: 22px; }
.langsung li { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 20px; padding: 15px 0; border-top: 2px solid var(--tinta); }
.langsung li > a { font-weight: 650; }
.langsung span { display: flex; gap: 18px; }
blockquote { margin: 0; padding: 18px; background: #FFD649; white-space: pre-wrap; overflow-wrap: anywhere; max-height: 32svh; overflow-y: auto; }
@media (max-width: 820px) { .kolom { grid-template-columns: minmax(0, 1fr); } }
@media (prefers-reduced-motion: reduce) { .terbang { animation: none; } }
/* The plane lifts its nose as the letter fills up, and the words of a mistake shake once. */
svg { transform: translate(calc(var(--isi) * -20px), calc(var(--isi) * 6px)) rotate(calc(-4deg - var(--isi) * 4deg)); transition: transform 0.7s cubic-bezier(0.2, 0.8, 0.2, 1); }
@media (prefers-reduced-motion: no-preference) {
  svg:not(.terbang) { animation: melayang 2s ease-in-out 6 alternate; }
  .salah:not(:empty) { animation: geleng 0.35s; }
  .langsung li { transition: padding 0.3s; }
  .langsung li:hover { padding-left: 12px; }
}
@keyframes melayang { to { translate: 0 -12px; } }
@keyframes geleng { 25% { translate: -6px 0; } 75% { translate: 6px 0; } }
.jejak { stroke-dashoffset: calc(1 - var(--isi) / 2); transition: stroke-dashoffset 0.9s cubic-bezier(0.3, 0.6, 0.2, 1); }
@media (max-width: 820px) { .jalur { display: none; } }
form.kertas { position: relative; }
/* The stamp shows whoever the letter is for. */
.prangko { position: absolute; right: 26px; top: -34px; width: 104px; height: 88px; padding: 9px; display: grid; place-items: center; background: var(--kertas); rotate: 6deg; filter: drop-shadow(0 4px 6px rgb(20 27 52 / 0.3)); --gigi: radial-gradient(circle, #0000 3px, #000 3.4px) -5px -5px / 10px 10px; mask: var(--gigi), linear-gradient(#000 0 0) center / calc(100% - 10px) calc(100% - 10px) no-repeat; pointer-events: none; }
.prangko > div { width: 100%; height: 100%; display: grid; place-items: center; background: var(--bg); font-weight: 800; font-size: 1.2rem; letter-spacing: -0.04em; }
.prangko > div > * { width: min(90%, 62px * (var(--rasio))); }
@media (max-width: 480px) { .prangko { width: 84px; height: 70px; top: -42px; right: 14px; } .prangko > div > * { width: min(90%, 44px * (var(--rasio))); } }
@media (prefers-reduced-motion: no-preference) {
  h1 :deep(.huruf) { animation: tulisan 0.4s ease-out calc(var(--i) * 40ms) backwards; }
  .prangko { animation: tempel 0.4s cubic-bezier(0.2, 1.4, 0.4, 1); }
}
@keyframes tulisan { from { translate: -0.25em 0.2em; rotate: -18deg; opacity: 0; } }
@keyframes tempel { from { scale: 1.9; rotate: -14deg; opacity: 0; } }
</style>
