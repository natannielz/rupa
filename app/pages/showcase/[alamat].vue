<script setup lang="ts">
const { anggota, proyek, repo, muatRepo } = usePortofolio()
const alamat = useRoute().params.alamat
const i = proyek.findIndex(p => p.alamat === alamat)
if (i < 0) throw createError({ statusCode: 404, fatal: true })
const p = proyek[i]!
const lanjut = proyek[(i + 1) % proyek.length]!
const pemilik = anggota.find(a => a.slug === p.pemilik.slug)!
useSeoMeta({ title: `${p.title}, proyek ${pemilik.name}`, description: p.description })

const tab = ref<'cerita' | 'fitur' | 'tampilan'>('cerita')
const tabs = ([
  { key: 'cerita', label: 'Cerita', ada: true },
  { key: 'fitur', label: 'Fitur', ada: !!p.points?.length },
  { key: 'tampilan', label: 'Tampilan lain', ada: !!p.more?.length },
] as const).filter(t => t.ada)

// Live facts about the source code, from the same GitHub answer the other pages use.
onMounted(() => { if (p.url) muatRepo(pemilik) })
const status = computed(() => pemilik.github && p.url ? repo.value[pemilik.github] ?? { status: 'memuat' as const } : undefined)
const sumber = computed(() => status.value?.status === 'siap' ? status.value.repos.find(r => r.url === p.url) : undefined)
const tanggal = (iso: string) => new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
</script>

<template>
  <div class="hal" :style="{ '--bg': p.pemilik.colors.bg, '--ink': p.pemilik.colors.ink }">
    <NavSitus />
    <!-- F-pattern: the title runs across the top, reading goes down the wide left column, facts sit in the right third. -->
    <main id="isi">
      <header>
        <NuxtLink to="/showcase">Semua proyek</NuxtLink>
        <h1><HurufNama :teks="p.title" /></h1>
        <p>{{ p.description }}</p>
      </header>

      <div class="kolom">
        <article>
          <img v-if="p.image" :src="p.image" :alt="`Tampilan ${p.title}`" :style="{ viewTransitionName: `karya-${p.alamat}` }">
          <TabPilihan id="detail" v-model="tab" label="Isi detail" :tabs="tabs" />
          <section v-show="tab === 'cerita'" id="detail-panel-cerita" role="tabpanel" aria-labelledby="detail-tab-cerita"><p class="cerita">{{ p.detail ?? p.description }}</p></section>
          <section v-if="p.points?.length" v-show="tab === 'fitur'" id="detail-panel-fitur" role="tabpanel" aria-labelledby="detail-tab-fitur">
            <ul class="fitur"><li v-for="x in p.points" :key="x">{{ x }}</li></ul>
          </section>
          <section v-if="p.more?.length" v-show="tab === 'tampilan'" id="detail-panel-tampilan" role="tabpanel" aria-labelledby="detail-tab-tampilan">
            <figure v-for="g in p.more" :key="g.src"><img :src="g.src" :alt="g.alt" loading="lazy"><figcaption>{{ g.alt }}</figcaption></figure>
          </section>
        </article>

        <aside aria-label="Fakta proyek">
          <dl>
            <div><dt>Pembuat</dt><dd><NuxtLink :to="`/p/${pemilik.slug}`">{{ pemilik.name }}</NuxtLink></dd></div>
            <div><dt>Kategori</dt><dd>{{ p.kategori }}</dd></div>
            <div v-if="p.year"><dt>Tahun</dt><dd>{{ p.year }}</dd></div>
            <div v-if="p.tech"><dt>Dibuat dengan</dt><dd>{{ p.tech.join(', ') }}</dd></div>
            <div v-if="status" aria-live="polite">
              <dt>Kode di GitHub</dt>
              <dd v-if="status.status === 'memuat'">Mengambil data...</dd>
              <dd v-else-if="status.status === 'gagal'">{{ status.pesan }} <button type="button" @click="muatRepo(pemilik)">Coba lagi</button></dd>
              <dd v-else-if="sumber">Diperbarui {{ tanggal(sumber.pushed) }}<template v-if="sumber.language">, sebagian besar {{ sumber.language }}</template></dd>
              <dd v-else>Datanya tidak tersedia</dd>
            </div>
          </dl>
          <a v-if="p.demo" :href="p.demo" target="_blank" rel="noopener" class="tombol">Buka situsnya</a>
          <a v-if="p.url" :href="p.url" target="_blank" rel="noopener" class="tombol" :class="{ kedua: p.demo }">Lihat kodenya</a>
        </aside>
      </div>
    </main>

    <NuxtLink :to="`/showcase/${lanjut.alamat}`" class="lanjut"><span>Proyek berikutnya</span><strong>{{ lanjut.title }}</strong><img v-if="lanjut.image" :src="lanjut.image" alt="" loading="lazy"></NuxtLink>
  </div>
</template>

<style scoped>
.hal { min-height: 100svh; background: linear-gradient(var(--bg) 620px, var(--kertas) 620px); }
main { padding: clamp(12px, 2vw, 28px) var(--tepi) clamp(64px, 8vw, 120px); }
header { display: grid; gap: 18px; justify-items: start; margin-bottom: clamp(32px, 4vw, 56px); }
header a { display: flex; align-items: center; min-height: 44px; font-weight: 600; }
h1 { font-size: clamp(2.9rem, 8.2vw, 8.6rem); font-weight: 780; font-stretch: 112%; letter-spacing: -0.045em; line-height: 0.9; }
header p { font-size: clamp(1.15rem, 1.6vw, 1.6rem); line-height: 1.35; max-width: 46ch; }
.kolom { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); gap: 40px clamp(28px, 4vw, 64px); align-items: start; }
article > img { width: 100%; margin-bottom: 32px; box-shadow: 0 26px 60px rgb(20 27 52 / 0.22); }
section { padding-top: 28px; }
.cerita { font-size: 1.25rem; line-height: 1.5; white-space: pre-line; max-width: 56ch; }
.fitur li { position: relative; padding: 14px 0 14px 42px; font-size: 1.15rem; border-bottom: 1px solid rgb(20 27 52 / 0.25); }
.fitur li::before { content: ''; position: absolute; left: 6px; top: 18px; width: 9px; height: 17px; border: solid var(--ink); border-width: 0 4px 4px 0; transform: rotate(42deg); }
figure { display: grid; gap: 10px; }
figure img { outline: 1px solid rgb(20 27 52 / 0.16); }
aside { position: sticky; top: 24px; padding: clamp(20px, 2.4vw, 32px); background: var(--kertas); border-top: 12px solid var(--ink); box-shadow: 0 26px 60px rgb(20 27 52 / 0.16); display: grid; gap: 12px; }
dl { margin: 0 0 12px; display: grid; gap: 16px; }
dt { font-size: 0.95rem; }
dd { margin: 0; font-weight: 650; line-height: 1.35; }
dd button { padding: 0; border: 0; background: none; font-weight: 650; text-decoration: underline; cursor: pointer; }
.lanjut { display: grid; gap: 8px; padding: clamp(44px, 6vw, 90px) var(--tepi); background: var(--tinta); color: var(--kertas); text-decoration: none; }
.lanjut strong { font-size: clamp(2.2rem, 5.6vw, 6rem); font-weight: 760; letter-spacing: -0.04em; line-height: 0.95; }
.lanjut:hover strong { text-decoration: underline; text-decoration-thickness: 0.06em; }
.lanjut:focus-visible { outline-color: var(--kertas); outline-offset: -8px; }
@media (max-width: 820px) { .kolom { grid-template-columns: minmax(0, 1fr); } aside { position: static; } }
.lanjut strong { transition: translate 0.4s cubic-bezier(0.2, 0.8, 0.2, 1); }
@media (prefers-reduced-motion: no-preference) {
  .lanjut:hover strong { translate: 24px 0; }
  /* Opening the tab ticks the features off one by one. */
  .fitur li { animation: baris 0.4s ease-out backwards; }
  .fitur li::before { animation: centang 0.35s 0.2s ease-out backwards; }
  .fitur li:nth-child(2), .fitur li:nth-child(2)::before { animation-delay: 0.15s; }
  .fitur li:nth-child(3), .fitur li:nth-child(3)::before { animation-delay: 0.3s; }
  .fitur li:nth-child(n + 4), .fitur li:nth-child(n + 4)::before { animation-delay: 0.45s; }
  section { animation: baris 0.35s ease-out; }
}
@keyframes baris { from { opacity: 0; translate: 0 14px; } }
@keyframes centang { from { scale: 0; } }
.lanjut { position: relative; overflow: clip; }
.lanjut > :not(img) { position: relative; z-index: 1; }
.lanjut img { position: absolute; right: var(--tepi); top: 22%; width: min(38vw, 560px); rotate: -5deg; transition: translate 0.5s cubic-bezier(0.2, 0.8, 0.2, 1), rotate 0.5s; }
@media (max-width: 820px) { .lanjut { padding-bottom: 46vw; } .lanjut img { width: 62vw; top: auto; bottom: -8vw; } }
@media (prefers-reduced-motion: no-preference) {
  .lanjut:hover img { translate: 0 -26px; rotate: -2deg; }
  h1 :deep(.huruf) { animation: terbit 0.6s cubic-bezier(0.2, 0.9, 0.3, 1) calc(var(--i) * 35ms) backwards; }
  /* The fact sheet is pinned at the top and settles. */
  aside { transform-origin: 50% 0; animation: gantung 1.1s cubic-bezier(0.3, 0.6, 0.4, 1) 0.2s backwards; }
  @supports (animation-timeline: view()) { .lanjut img { animation: muncul linear both; animation-timeline: view(); animation-range: entry 0% entry 90%; } }
}
@keyframes terbit { from { translate: 0 0.9em; opacity: 0; } }
@keyframes gantung { from { rotate: 9deg; opacity: 0; } 35% { rotate: -4deg; opacity: 1; } 65% { rotate: 1.8deg; } }
@keyframes muncul { from { transform: translateY(70%) rotate(10deg); } }
</style>
