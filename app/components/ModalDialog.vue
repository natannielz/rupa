<script setup lang="ts">
// Native dialog: the browser handles focus, Escape and the page behind it.
const props = defineProps<{ open: boolean, judul: string }>()
const emit = defineEmits<{ 'update:open': [open: boolean] }>()
const el = useTemplateRef('el')
const id = useId()
const atur = () => { if (props.open && !el.value?.open) el.value?.showModal(); else if (!props.open) el.value?.close() }
onMounted(atur)
watch(() => props.open, atur, { flush: 'post' })
</script>

<template>
  <dialog ref="el" :aria-labelledby="id" @close="emit('update:open', false)" @click.self="emit('update:open', false)">
    <div class="isi">
      <h2 :id="id">{{ judul }}</h2>
      <slot />
      <div class="aksi">
        <slot name="aksi" />
        <button type="button" class="tombol kedua" @click="emit('update:open', false)"><slot name="tutup">Tutup</slot></button>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
dialog { width: min(680px, calc(100vw - 32px)); max-height: calc(100svh - 32px); padding: 0; border: 0; background: var(--kertas); color: var(--tinta); box-shadow: 0 40px 100px rgb(20 27 52 / 0.4); }
dialog[open] { animation: naik 0.35s cubic-bezier(0.2, 0.8, 0.2, 1); }
dialog::backdrop { background: rgb(20 27 52 / 0.62); }
.isi { padding: clamp(22px, 4vw, 40px); display: grid; gap: 18px; text-align: left; }
h2 { font-size: clamp(1.7rem, 3.4vw, 2.4rem); }
@keyframes naik { from { transform: translateY(40px) rotate(1.5deg); opacity: 0; } }
@media (prefers-reduced-motion: reduce) { dialog[open] { animation: none; } }
</style>
