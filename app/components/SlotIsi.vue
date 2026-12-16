<template>
  <p class="slot"><slot /></p>
</template>

<style scoped>
/* Marks a part its owner still has to fill in. */
.slot { display: grid; place-content: center; min-height: 112px; padding: 20px; border: 2px dashed color-mix(in srgb, currentColor 40%, transparent); text-align: center; font-weight: 550; }
</style>
