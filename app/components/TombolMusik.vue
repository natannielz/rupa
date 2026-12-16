<script setup lang="ts">
import { playMusic } from '~/rupa/musik'

let stop: (() => void) | undefined
const on = ref(false)
function toggle() {
  on.value = !on.value
  if (on.value) stop = playMusic()
  else stop?.()
}
onBeforeUnmount(() => { if (on.value) stop?.() })
</script>

<template>
  <button type="button" class="musik" :aria-pressed="on" @click="toggle">
    <span class="nada" :class="{ on }" aria-hidden="true"><i /><i /><i /></span>{{ on ? 'Matikan musik' : 'Putar musik' }}
  </button>
</template>

<style scoped>
.musik { display: inline-flex; align-items: center; gap: 10px; min-height: 44px; padding: 0; border: 0; background: none; font-weight: 600; cursor: pointer; }
.musik:hover { text-decoration: underline; text-underline-offset: 0.2em; }
.nada { display: flex; align-items: flex-end; gap: 3px; height: 16px; }
.nada i { width: 4px; height: 100%; background: currentColor; transform: scaleY(0.3); transform-origin: bottom; }
.on i { animation: main 0.9s ease-in-out infinite alternate; }
.on i:nth-child(2) { animation-duration: 0.6s; }
.on i:nth-child(3) { animation-duration: 0.75s; }
@keyframes main { to { transform: scaleY(1); } }
@media (prefers-reduced-motion: reduce) { .on i { animation: none; transform: scaleY(0.8); } }
</style>
