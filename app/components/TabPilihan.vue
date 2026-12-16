<script setup lang="ts" generic="T extends string">
// Tab buttons only. The parent shows the panel: id `${id}-panel-${key}`.
const props = defineProps<{ id: string, tabs: { key: T, label: string }[], label: string }>()
const aktif = defineModel<T>({ required: true })
function geser(e: KeyboardEvent) {
  const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
  if (!step) return
  e.preventDefault()
  const n = props.tabs.length
  aktif.value = props.tabs[(props.tabs.findIndex(t => t.key === aktif.value) + step + n) % n]!.key
  nextTick(() => document.getElementById(`${props.id}-tab-${aktif.value}`)?.focus())
}
</script>

<template>
  <div role="tablist" :aria-label="label" @keydown="geser">
    <button
      v-for="t in tabs" :id="`${id}-tab-${t.key}`" :key="t.key" type="button" role="tab"
      :aria-selected="aktif === t.key" :aria-controls="`${id}-panel-${t.key}`" :tabindex="aktif === t.key ? 0 : -1" @click="aktif = t.key"
    >{{ t.label }}</button>
  </div>
</template>

<style scoped>
div { display: flex; border-bottom: 2px solid var(--tinta); overflow-x: auto; }
/* Like divider tabs in a binder. */
button { flex: none; min-height: 50px; padding: 0 clamp(14px, 2.2vw, 28px); border: 0; border-radius: 12px 12px 0 0; background: none; font-weight: 600; cursor: pointer; }
button:hover { background: rgb(20 27 52 / 0.1); }
button[aria-selected='true'] { background: var(--tinta); color: var(--kertas); }
button:focus-visible { outline-offset: -6px; outline-color: currentColor; }
</style>
