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
const dilihat = ref<ProyekLengkap>()
</script>

<template>
  <div class="hal" :style="{ '--bg': a.colors.bg, '--ink': a.colors.ink }">
    <NavSitus />
    <main id="isi">
      <component :is="Desain" :p="a" @lihat="dilihat = $event">
        <template #repo><RepoGithub :anggota="a" /></template>
      </component>
    </main>
    <PratinjauProyek v-model="dilihat" />
  </div>
</template>

<style scoped>
.hal { background: var(--bg); }
</style>
