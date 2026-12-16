<script setup lang="ts">
const props = defineProps<{ slug: string }>()
const url = computed(() => `${useRequestURL().origin}/p/${props.slug}`)
const salinan = ref('')
async function salin() {
  salinan.value = await navigator.clipboard.writeText(url.value).then(() => 'Tautan tersalin.', () => 'Gagal menyalin. Salin tautannya dengan tangan.')
}
</script>

<template>
  <div class="alamat">
    <a :href="url" target="_blank" rel="noopener">{{ url }}</a>
    <button type="button" class="tombol tombol-garis" @click="salin">Salin tautan</button>
    <p aria-live="polite">{{ salinan }}</p>
  </div>
</template>

<style scoped>
.alamat { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 18px; }
a { font-weight: 600; overflow-wrap: anywhere; }
.tombol { min-height: 44px; padding: 0 18px; }
p:empty { display: none; }
</style>
