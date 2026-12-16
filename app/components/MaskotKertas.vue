<script setup lang="ts">
import { MASKOT } from '#shared/portfolio'

// Four-frame stop-motion strip in public/anggota/<nama>/maskot.webp.
// It plays three times, rests, and plays again when it or the link around it is hovered. With `frame` the page drives it instead.
defineProps<{ nama: string, frame?: number }>()
</script>

<template>
  <div
    class="maskot" :class="{ main: frame === undefined }" aria-hidden="true"
    :style="{ '--rasio': MASKOT[nama], backgroundImage: `url(/anggota/${nama}/maskot.webp)`, backgroundPositionX: `${(frame ?? 0) % 4 * 100 / 3}%` }"
  />
</template>

<style scoped>
.maskot { aspect-ratio: var(--rasio); background-size: 400% 100%; background-repeat: no-repeat; }
@media (prefers-reduced-motion: no-preference) {
  .main { animation: lipat 1.1s step-end var(--tunda, 0.6s) 3; }
  .main:hover, a:hover > .main { animation: lipat-lagi 1.1s step-end 2; }
}
@keyframes lipat { 0% { background-position-x: 0; } 25% { background-position-x: 33.333%; } 50% { background-position-x: 66.667%; } 80% { background-position-x: 100%; } }
/* Same frames under another name, so hovering restarts the strip. */
@keyframes lipat-lagi { 0% { background-position-x: 0; } 25% { background-position-x: 33.333%; } 50% { background-position-x: 66.667%; } 80% { background-position-x: 100%; } }
</style>
