<script setup lang="ts">
// Four-frame stop-motion strip in public/anggota/<nama>/maskot.webp.
// It plays three times, rests, and plays again on hover. With `frame` the page drives it instead.
defineProps<{ nama: string, rasio: string, frame?: number }>()
</script>

<template>
  <div
    class="maskot" :class="{ main: frame === undefined }" aria-hidden="true"
    :style="{ aspectRatio: rasio, backgroundImage: `url(/anggota/${nama}/maskot.webp)`, backgroundPositionX: `${(frame ?? 0) % 4 * 100 / 3}%` }"
  />
</template>

<style scoped>
.maskot { background-size: 400% 100%; background-repeat: no-repeat; }
.main { animation: lipat 1.1s step-end 0.6s 3; }
.main:hover { animation: lipat-lagi 1.1s step-end 2; }
@keyframes lipat { 0% { background-position-x: 0; } 25% { background-position-x: 33.333%; } 50% { background-position-x: 66.667%; } 80% { background-position-x: 100%; } }
/* Same frames under another name, so hovering restarts the strip. */
@keyframes lipat-lagi { 0% { background-position-x: 0; } 25% { background-position-x: 33.333%; } 50% { background-position-x: 66.667%; } 80% { background-position-x: 100%; } }
@media (prefers-reduced-motion: reduce) { .main, .main:hover { animation: none; } }
</style>
