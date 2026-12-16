// Isi portofolio Fathir. Tampilannya ada di app/desain/fathir.vue dan bebas diubah.
import type { Anggota } from '#shared/portfolio'

const anggota: Anggota = {
  draft: true, // hapus baris ini kalau isinya sudah lengkap

  name: 'Fathir',
  role: '', // contoh: 'Desainer UI, mahasiswa Telkom University'
  bio: '', // satu atau dua paragraf, pisahkan paragraf dengan \n\n
  photo: '', // contoh: '/anggota/fathir/foto.webp', filenya di public/anggota/fathir/

  // Konsep dan skenario pemakaian halaman ini, tampil di Beranda dan Tim. Sesuaikan kalau desainnya berubah.
  konsep: 'Layar terbelah dengan rubah yang ganti pose di tiap bagian.',
  skenario: {
    pengunjung: 'Calon rekan proyek yang mencari bagian tertentu',
    tujuan: 'Langsung sampai ke bagian yang dibutuhkan',
    langkah: [
      'Pilih bagian dari menu halaman',
      'Ikuti pose rubah dan menu yang menandai posisi bacaan',
      'Buka Kontak dari menu yang sama',
    ],
  },

  rupa: 'pilin', // objek 3D: bola, pilin, gelombang, cincin, atau galeri
  warna: 'jingga', // kobalt, kuning, mint, jambon, langit, atau jingga

  projects: [
    // { title: 'Nama proyek', kategori: 'Bisnis', description: 'Penjelasan singkat.', image: '/anggota/fathir/proyek.webp', url: 'https://...' },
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
