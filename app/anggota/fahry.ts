// Isi portofolio Fahry. Tampilannya ada di app/desain/fahry.vue dan bebas diubah.
import type { Anggota } from '#shared/portfolio'

const anggota: Anggota = {
  draft: true, // hapus baris ini kalau isinya sudah lengkap

  name: 'Fahry',
  role: '', // contoh: 'Desainer UI, mahasiswa Telkom University'
  bio: '', // satu atau dua paragraf, pisahkan paragraf dengan \n\n
  photo: '', // contoh: '/anggota/fahry/foto.webp', filenya di public/anggota/fahry/

  // Konsep dan skenario pemakaian halaman ini, tampil di Beranda dan Tim. Sesuaikan kalau desainnya berubah.
  konsep: 'Poster konser dengan singa kertas di tengah sinar.',
  skenario: {
    pengunjung: 'Teman kampus yang datang dari tautan di grup',
    tujuan: 'Cepat kenal Fahry dan ingat namanya',
    langkah: [
      'Lihat poster dengan nama besar dan singa kertas',
      'Gulir ke cerita singkat di bawahnya',
      'Pilih satu proyek dari deretan di bagian merah',
    ],
  },

  rupa: 'bola', // objek 3D: bola, pilin, gelombang, cincin, atau galeri
  warna: 'kuning', // kobalt, kuning, mint, jambon, langit, atau jingga

  projects: [
    // { title: 'Nama proyek', kategori: 'Bisnis', description: 'Penjelasan singkat.', image: '/anggota/fahry/proyek.webp', url: 'https://...' },
  ],

  experience: [
    // { role: 'Peran', place: 'Tempat', period: '2025', description: 'Penjelasan singkat.' },
  ],

  github: '', // username GitHub; repo-mu diambil langsung dari GitHub API
  // repos: ['nama-repo'], // isi kalau hanya repo tertentu yang boleh tampil

  links: [
    // { label: 'GitHub', url: 'https://github.com/...' },
  ],
}

export default anggota
