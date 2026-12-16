<script setup lang="ts">
import type { Lembar } from '~/rupa/papan'

// The 3D clipboard. The default slot shows instead when the browser has no WebGL.
const props = defineProps<{ lembar: Lembar[], posisi: number }>()
const canvas = useTemplateRef('canvas')
const gagal = ref(false)
const diam = useState('diam', () => false)
let dispose: (() => void) | undefined
let gone = false
onMounted(async () => {
  try {
    const { createPapan } = await import('~/rupa/papan')
    if (gone) return
    dispose = createPapan(canvas.value!, props.lembar, () => ({
      page: Math.max(0, props.posisi - 1),
      diam: diam.value,
      yaw: -0.28 + Math.sin(props.posisi * 1.9) * 0.2,
    }))
  }
  catch (e) {
    console.warn('3D clipboard unavailable', e)
    gagal.value = true
  }
})
onBeforeUnmount(() => { gone = true; dispose?.() })
</script>

<template>
  <slot v-if="gagal" />
  <canvas v-else ref="canvas" aria-hidden="true" />
</template>

<style scoped>
canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
</style>
