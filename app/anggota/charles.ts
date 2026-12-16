// Isi portofolio Charles Prayoga. Tampilannya ada di app/desain/charles.vue dan bebas diubah.
import type { Anggota } from '#shared/portfolio'

const anggota: Anggota = {
  draft: true, // hapus baris ini kalau isinya sudah lengkap

  name: 'Charles Prayoga',
  role: '', // contoh: 'Desainer UI, mahasiswa Telkom University'
  bio: '', // satu atau dua paragraf, pisahkan paragraf dengan \n\n
  photo: '', // contoh: '/anggota/charles/foto.webp', filenya di public/anggota/charles/

  // Konsep dan skenario pemakaian halaman ini, tampil di Beranda dan Tim. Sesuaikan kalau desainnya berubah.
  konsep: 'Galeri seni yang berjalan ke samping.',
  skenario: {
    pengunjung: 'Penikmat visual yang ingin melihat karya satu per satu',
    tujuan: 'Memperhatikan tiap karya Charles tanpa terburu-buru',
    langkah: [
      'Tekan Lanjut atau geser dinding galeri ke samping',
      'Lihat posisi lewat flamingo yang berjalan di bawah',
      'Berhenti di satu bingkai, lalu buka karyanya',
    ],
  },

  rupa: 'galeri', // objek 3D: bola, pilin, gelombang, cincin, atau galeri
  warna: 'jambon', // kobalt, kuning, mint, jambon, langit, atau jingga

  projects: [
    // { title: 'Nama proyek', kategori: 'Bisnis', description: 'Penjelasan singkat.', image: '/anggota/charles/proyek.webp', url: 'https://...' },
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
