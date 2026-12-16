<script setup lang="ts">
import type { Rupa } from '#shared/portfolio'
import { LOOK } from '~/rupa/scenes'
import type { StageState, View } from '~/rupa/stage'

// One slowly turning shape that fills its box; put it in a positioned element.
const props = withDefaults(defineProps<{ shape: Rupa, ink: string, art?: string[] }>(), { art: () => [] })
function read(): StageState {
  const view: View = { ink: props.ink, bg: null, x: 0, y: 0, fill: 0.9, shape: props.shape, ...LOOK[props.shape] }
  return { from: view, to: view, t: 0, art: props.art }
}
</script>

<template>
  <RupaKanvas :read="read" />
</template>
