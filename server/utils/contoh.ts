import type { PortfolioData } from '#shared/portfolio'

/** Sample shown at /p/contoh. The person and the work are invented, and the page says so. */
const contoh: PortfolioData = {
  name: 'Laras Wening',
  role: 'Desainer produk, Yogyakarta',
  bio: 'Saya merancang benda yang dipakai setiap hari dan jarang dipikirkan: cangkir, bangku, lampu. Saya mulai dari cara orang memegangnya.\n\nIni halaman contoh. Laras dan karyanya rekaan.',
  email: 'laras@contoh.example',
  rupa: 'pilin',
  warna: 'kuning',
  projects: [
    { title: 'Bangku lipat', description: 'Dua lembar kayu lapis birch dan satu engsel. Terlipat rata setebal buku, jadi bisa digantung di dinding kamar kos.', image: '/contoh/bangku.webp', url: '' },
    { title: 'Cangkir garis', description: 'Keramik stoneware yang diputar tangan. Garis biru menandai batas isi, tidak ada dua yang persis sama.', image: '/contoh/cangkir.webp', url: '' },
    { title: 'Lampu lipit', description: 'Kap kertas berlipit yang bisa diganti sendiri. Cahayanya cukup untuk membaca, tidak sampai menerangi seluruh ruangan.', image: '/contoh/lampu.webp', url: '' },
  ],
  links: [],
}

export default contoh
