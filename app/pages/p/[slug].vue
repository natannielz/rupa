<script setup lang="ts">
import type { ProyekLengkap } from '~/composables/usePortofolio'

// One frame for every member: same menu, data, quick look and repository slot.
// What goes inside is that member's own design from app/desain/<slug>.vue.
const desain = import.meta.glob<{ default: Component }>('../../desain/*.vue')
const slug = String(useRoute().params.slug)
const a = usePortofolio().anggota.find(x => x.slug === slug)
const muat = desain[`../../desain/${slug}.vue`]
if (!a || !muat) throw createError({ statusCode: 404, fatal: true })
const Desain = defineAsyncComponent(muat)
useSeoMeta({ title: a.role ? `${a.name}, ${a.role}` : a.name, description: a.bio.slice(0, 160) || `Portofolio ${a.name}` })
/** Stops everything that moves on its own; movement that follows scrolling stays. */
const diam = useState('diam', () => false)
const dilihat = ref<ProyekLengkap>()
</script>

<template>
  <div class="hal" :class="[a.slug, { diam }]" :style="{ '--bg': a.colors.bg, '--ink': a.colors.ink }">
    <NavSitus />
    <main id="isi">
      <component :is="Desain" :p="a" @lihat="dilihat = $event">
        <template #repo><RepoGithub :anggota="a" /></template>
      </component>
    </main>
    <button type="button" class="jeda" :aria-label="diam ? 'Jalankan gerak latar' : 'Jeda gerak latar'" :title="diam ? 'Jalankan gerak latar' : 'Jeda gerak latar'" @click="diam = !diam">
      <svg viewBox="0 0 18 18" aria-hidden="true"><path :d="diam ? 'M4 2v14l12-7Z' : 'M3 2h4v14H3zM11 2h4v14h-4z'" /></svg>
    </button>
    <PratinjauProyek v-model="dilihat" />
  </div>
</template>

<style scoped>
.hal { background: var(--bg); }
.jeda { position: fixed; left: 14px; bottom: 14px; z-index: 5; width: 46px; height: 46px; padding: 0; display: grid; place-items: center; background: var(--kertas); color: var(--tinta); border: 2px solid var(--tinta); cursor: pointer; }
.jeda:hover { background: var(--tinta); color: var(--kertas); }
.jeda svg { width: 18px; fill: currentColor; }
.fathir .jeda { left: auto; right: 14px; }
/* On phones, and over the gallery's own controls, it waits below the menu instead of floating over the page. */
.hal { position: relative; }
.charles .jeda { position: absolute; left: auto; right: 14px; top: calc(var(--nav) + 10px); bottom: auto; }
@media (max-width: 760px) { .hal .jeda { position: absolute; left: auto; right: 14px; top: calc(var(--nav) + 10px); bottom: auto; } }
@media (prefers-reduced-motion: reduce) { .jeda { display: none; } }
</style>
