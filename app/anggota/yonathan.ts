import type { Anggota } from '#shared/portfolio'

const anggota: Anggota = {
  name: 'Yonathan Hezron',
  role: 'Web developer, mahasiswa Sistem Informasi Telkom University',
  bio: 'Saya suka memulai dari pertanyaan sederhana: apa yang sebenarnya dibutuhkan pengguna? Jawabannya saya tuangkan ke alur pengguna dulu, baru ke kode.\n\nSehari-hari saya membangun antarmuka dengan Vue, dan beberapa proyek saya memakai React, Laravel, dan .NET.',
  photo: '', // TODO: foto menyusul, taruh di public/anggota/yonathan/

  rupa: 'pilin',
  warna: 'kobalt',

  projects: [
    {
      title: 'Unit Toko',
      description: 'Platform operasional toko koperasi untuk cabang BNI. Menggantikan pemesanan lewat WhatsApp dan telepon dengan satu aplikasi: katalog, pesanan cabang, persetujuan, stok, pengiriman, sampai invoice. Proyek capstone yang masih dikerjakan.\n\nC#, .NET, Next.js, MongoDB.',
      image: '/anggota/yonathan/unit-toko.webp',
      url: 'https://github.com/natannielz/Capstone',
    },
    {
      title: 'WareHouse',
      description: 'Sistem manajemen gudang untuk Warung Pakpahan. Mencatat barang masuk dan keluar, memperbarui stok otomatis, memberi peringatan stok menipis, dan mengekspor laporan ke CSV, Excel, dan PDF.\n\nLaravel, Blade, Alpine.js.',
      url: 'https://github.com/natannielz/WareHouse_Website',
    },
    {
      title: 'Weight of the World',
      description: 'Ulasan NieR: Automata dalam bentuk cerita yang dibuka dengan gulir, lengkap dengan adegan 3D dan musik.\n\nReact, React Three Fiber, Framer Motion.',
      url: 'https://github.com/natannielz/The-weight-of-the-world',
    },
  ],

  // TODO: lengkapi dari LinkedIn. Tiga baris ini berasal dari CV di GitHub.
  experience: [
    { role: 'Koordinator Logistik Bansos', period: '2024' },
    { role: 'Koordinator Logistik Paskah', period: '2024' },
    { role: 'Koordinator Logistik Natal', period: '2023' },
  ],

  links: [
    { label: 'GitHub', url: 'https://github.com/natannielz' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/yonathan-hezron/' },
  ],
}

export default anggota
