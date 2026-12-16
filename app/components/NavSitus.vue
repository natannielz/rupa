<template>
  <!-- Not a <header>: a page's own scoped header styles would reach this root element too. -->
  <div class="situs" role="banner">
    <a href="#isi" class="lompat">Langsung ke isi</a>
    <NuxtLink to="/" class="merek" aria-label="Rupa, ke beranda">Rupa</NuxtLink>
    <nav aria-label="Halaman utama">
      <NuxtLink to="/">Beranda</NuxtLink>
      <NuxtLink to="/tim">Tim</NuxtLink>
      <NuxtLink to="/showcase">Showcase</NuxtLink>
      <NuxtLink to="/kontak">Kontak</NuxtLink>
    </nav>
  </div>
</template>

<style scoped>
.situs { position: relative; z-index: 4; height: var(--nav); flex: none; padding: 0 var(--tepi); display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.merek { font-size: 1.6rem; font-weight: 800; font-stretch: 112%; letter-spacing: -0.04em; text-decoration: none; }
nav { display: flex; gap: clamp(12px, 2.6vw, 38px); }
nav a { display: flex; align-items: center; min-height: 44px; font-weight: 600; text-decoration: none; }
.lompat { position: absolute; left: var(--tepi); top: -80px; padding: 10px 16px; background: var(--tinta); color: var(--kertas); z-index: 1; }
.lompat:focus { top: 10px; }
@media (max-width: 480px) { .merek { font-size: 1.3rem; } nav a { font-size: 0.88rem; } }
@media (max-width: 360px) { .merek { font-size: 1.1rem; } nav { gap: 9px; } nav a { font-size: 0.76rem; } }
nav a { position: relative; }
nav a::after { content: ''; position: absolute; inset: auto 0 6px; height: 3px; background: currentColor; transform: scaleX(0); transform-origin: left; transition: transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1); }
nav a:hover::after, nav .router-link-active:not([href='/'])::after, nav .router-link-exact-active::after { transform: none; }
</style>
