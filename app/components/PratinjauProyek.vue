<script setup lang="ts">
import type { ProyekLengkap } from '~/composables/usePortofolio'

/** Quick look at a project; undefined means closed. */
const proyek = defineModel<ProyekLengkap>()
</script>

<template>
  <ModalDialog v-if="proyek" :open="true" :judul="proyek.title" @update:open="proyek = undefined">
    <img v-if="proyek.image" :src="proyek.image" :alt="`Tampilan ${proyek.title}`">
    <p>{{ proyek.description }}</p>
    <p v-if="proyek.tech">Dibuat {{ proyek.pemilik.name }} dengan {{ proyek.tech.join(', ') }}.</p>
    <template #aksi><NuxtLink :to="`/showcase/${proyek.alamat}`" class="tombol">Buka detail</NuxtLink></template>
  </ModalDialog>
</template>
