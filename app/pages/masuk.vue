<script setup lang="ts">
const route = useRoute()
const draft = useDraft()

const { data: me } = await useFetch('/api/saya', { key: 'masuk-saya' })
if (me.value) await navigateTo('/studio', { replace: true })

const baru = ref(!!draft.value.name || 'baru' in route.query)
const email = ref('')
const password = ref('')
const galat = ref('')
const sibuk = ref(false)

useHead({ title: () => (baru.value ? 'Buat akun' : 'Masuk') + ' di Rupa' })

async function kirim() {
  galat.value = ''
  sibuk.value = true
  try {
    await $fetch(baru.value ? '/api/daftar' : '/api/masuk', {
      method: 'POST',
      body: baru.value
        ? { email: email.value, password: password.value, name: draft.value.name, rupa: draft.value.rupa }
        : { email: email.value, password: password.value },
    })
    await navigateTo('/studio')
  }
  catch (e: any) {
    galat.value = e?.data?.statusMessage || 'Ada yang tidak beres. Coba lagi sebentar lagi.'
  }
  finally {
    sibuk.value = false
  }
}
</script>

<template>
  <main class="masuk">
    <NuxtLink to="/" class="merek">Rupa</NuxtLink>
    <h1>{{ baru ? 'Buat akun' : 'Masuk' }}</h1>
    <p v-if="baru && draft.name" class="sapa">Halaman untuk {{ draft.name }} sudah menunggu.</p>

    <div class="pilih" role="group" aria-label="Pilih cara masuk">
      <button type="button" class="tombol tombol-garis" :aria-pressed="baru" @click="baru = true">Buat akun</button>
      <button type="button" class="tombol tombol-garis" :aria-pressed="!baru" @click="baru = false">Masuk</button>
    </div>

    <form novalidate @submit.prevent="kirim">
      <label class="isian">
        Email
        <input v-model="email" type="email" name="email" autocomplete="email" required>
      </label>
      <label class="isian">
        Kata sandi
        <input
          v-model="password" type="password" name="password" required
          :autocomplete="baru ? 'new-password' : 'current-password'"
          :minlength="baru ? 10 : undefined" maxlength="200"
          :aria-describedby="baru ? 'aturan-sandi' : undefined"
        >
        <small v-if="baru" id="aturan-sandi">Minimal 10 karakter.</small>
      </label>
      <p v-if="galat" class="galat" role="alert">{{ galat }}</p>
      <button class="tombol" :disabled="sibuk">{{ sibuk ? 'Sebentar…' : baru ? 'Buat akun' : 'Masuk' }}</button>
    </form>
  </main>
</template>

<style scoped>
.masuk { max-width: 460px; margin: 0 auto; padding: 40px var(--tepi) 80px; display: grid; gap: 24px; }
.merek { font-weight: 700; text-decoration: none; }
h1 { font-size: clamp(40px, 8vw, 64px); }
.pilih { display: flex; }
.pilih .tombol { flex: 1; }
.pilih .tombol + .tombol { border-left: 0; }
form { display: grid; gap: 18px; }
</style>
