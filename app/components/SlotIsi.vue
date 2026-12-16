<template>
  <p class="slot"><slot /></p>
</template>

<style scoped>
/* Marks a part its owner still has to fill in. */
.slot { display: grid; place-content: center; min-height: 150px; padding: 24px; border: 2px dashed currentColor; text-align: center; font-weight: 550; }
</style>
