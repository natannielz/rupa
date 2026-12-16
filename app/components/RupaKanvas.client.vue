<script setup lang="ts">
import type { StageState } from '~/rupa/stage'

const props = defineProps<{ read: () => StageState }>()
const canvas = useTemplateRef('canvas')
let dispose: (() => void) | undefined
let gone = false

onMounted(async () => {
  // Three.js loads after the page is readable; without WebGL the page simply has no object.
  const { createStage } = await import('~/rupa/stage')
  if (gone || !canvas.value) return
  try { dispose = createStage(canvas.value, () => props.read()) }
  catch (e) { console.warn('3D object unavailable', e) }
})
onBeforeUnmount(() => { gone = true; dispose?.() })
</script>

<template>
  <canvas ref="canvas" aria-hidden="true" />
</template>

<style scoped>
canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
</style>
