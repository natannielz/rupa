<script setup lang="ts">
import { createMusic } from '~/rupa/musik'

// Nothing plays until the first press; leaving the page stops the music.
let music: ReturnType<typeof createMusic> | undefined
const on = ref(false)
function toggle() {
  on.value = !on.value
  if (!music) music = createMusic()
  else if (on.value) music.play()
  else music.pause()
}
onBeforeUnmount(() => music?.close())
</script>

<template>
  <button type="button" class="musik" @click="toggle">
    <span class="nada" :class="{ on }" aria-hidden="true"><i /><i /><i /></span><span class="teks">{{ on ? 'Jeda musik' : 'Putar musik' }}</span>
  </button>
</template>

<style scoped>
.musik { display: inline-flex; align-items: center; gap: 10px; min-height: 44px; padding: 0; border: 0; background: none; font-weight: 600; cursor: pointer; }
.musik:hover { text-decoration: underline; text-underline-offset: 0.2em; }
.nada { display: flex; align-items: flex-end; gap: 3px; height: 16px; }
.nada i { width: 4px; height: 100%; background: currentColor; transform: scaleY(0.3); transform-origin: bottom; }
.nada i:nth-child(2) { transform: scaleY(0.9); }
.nada i:nth-child(3) { transform: scaleY(0.55); }
.on i { animation: main 0.9s ease-in-out infinite alternate; }
.on i:nth-child(2) { animation-duration: 0.6s; }
.on i:nth-child(3) { animation-duration: 0.75s; }
@keyframes main { to { transform: scaleY(1); } }
@media (prefers-reduced-motion: reduce) { .on i { animation: none; transform: scaleY(0.8); } }
</style>
