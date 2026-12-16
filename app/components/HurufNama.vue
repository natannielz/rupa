<script setup lang="ts">
// A title cut into letters so a page can move them one by one through :deep(.huruf) and --i. Screen readers get the whole text.
const props = defineProps<{ teks: string }>()
const kata = computed(() => {
  let i = 0
  return props.teks.split(' ').map(k => [...k].map(h => ({ h, i: i++ })))
})
</script>

<template>
  <span>
    <span class="utuh">{{ teks }}</span>
    <span aria-hidden="true"><template v-for="(k, n) in kata" :key="n">{{ n ? ' ' : '' }}<span class="kata"><span v-for="x in k" :key="x.i" class="huruf" :style="{ '--i': x.i }">{{ x.h }}</span></span></template></span>
  </span>
</template>

<style scoped>
.utuh { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.kata { display: inline-block; white-space: nowrap; }
.huruf { display: inline-block; }
</style>
