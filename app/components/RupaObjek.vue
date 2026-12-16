<script setup lang="ts">
import type { Rupa } from '#shared/portfolio'
import { LOOK } from '~/rupa/scenes'
import type { StageState, View } from '~/rupa/stage'

// One chosen shape on a transparent canvas; `scatter` (0-1) lets the sheets fly apart.
const props = withDefaults(defineProps<{ shape: Rupa, ink: string, scatter?: number, side?: boolean }>(), { scatter: 0 })

function read(): StageState {
  const base = { ink: props.ink, bg: null, x: props.side ? 0.44 : 0, y: props.side ? 0.4 : 0, fill: 0.86 }
  const from: View = { ...base, shape: props.shape, ...LOOK[props.shape] }
  return { from, to: { ...from, shape: 'tercecer', x: 0, y: 0, fill: 1.5, radius: 4.6 }, t: props.scatter }
}
</script>

<template>
  <RupaKanvas :read="read" />
</template>
