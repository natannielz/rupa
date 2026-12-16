<script setup lang="ts">
import type { Rupa } from '#shared/portfolio'
import { LOOK } from '~/rupa/scenes'
import type { StageState, View } from '~/rupa/stage'

// One chosen shape on a transparent canvas; `scatter` (0-1) lets the sheets fly apart, showing the works in `art`.
const props = withDefaults(defineProps<{ shape: Rupa, ink: string, scatter?: number, art?: string[] }>(), { scatter: 0, art: () => [] })

function read(): StageState {
  const from: View = { ink: props.ink, bg: null, x: 0.44, y: 0.4, fill: 0.86, shape: props.shape, ...LOOK[props.shape] }
  return {
    from,
    to: { ...from, shape: 'tercecer', x: 0, y: 0, fill: 1.5, radius: 4.6, print: 'karya' },
    t: props.scatter,
    art: props.art,
  }
}
</script>

<template>
  <RupaKanvas :read="read" />
</template>
