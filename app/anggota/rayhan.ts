// Isi portofolio M Rayhan Garci. Tampilannya ada di app/desain/rayhan.vue dan bebas diubah.
import type { Anggota } from '#shared/portfolio'

const anggota: Anggota = {
  draft: true, // hapus baris ini kalau isinya sudah lengkap

  name: 'M Rayhan Garci',
  role: '', // contoh: 'Desainer UI, mahasiswa Telkom University'
  bio: '', // satu atau dua paragraf, pisahkan paragraf dengan \n\n
  photo: '', // contoh: '/anggota/rayhan/foto.webp', filenya di public/anggota/rayhan/

  // Konsep dan skenario pemakaian halaman ini, tampil di Beranda dan Tim. Sesuaikan kalau desainnya berubah.
  konsep: 'Laut tempat paus kertas berenang di antara ombak.',
  skenario: {
    pengunjung: 'Pengunjung HP yang menggulir santai',
    tujuan: 'Kenal Rayhan sambil menikmati suasananya',
    langkah: [
      'Lihat paus berenang di antara ombak',
      'Gulir ke bawah permukaan untuk cerita dan proyek',
      'Buka repo GitHub di dasar halaman',
    ],
  },

  rupa: 'gelombang', // objek 3D: bola, pilin, gelombang, cincin, atau galeri
  warna: 'mint', // kobalt, kuning, mint, jambon, langit, atau jingga

  projects: [
    // { title: 'Nama proyek', kategori: 'Bisnis', description: 'Penjelasan singkat.', image: '/anggota/rayhan/proyek.webp', url: 'https://...' },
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
