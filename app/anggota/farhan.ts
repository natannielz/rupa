// Isi portofolio Farhan. Tampilannya ada di app/desain/farhan.vue dan bebas diubah.
import type { Anggota } from '#shared/portfolio'

const anggota: Anggota = {
  draft: true, // hapus baris ini kalau isinya sudah lengkap

  name: 'Farhan',
  role: '', // contoh: 'Desainer UI, mahasiswa Telkom University'
  bio: '', // satu atau dua paragraf, pisahkan paragraf dengan \n\n
  photo: '', // contoh: '/anggota/farhan/foto.webp', filenya di public/anggota/farhan/

  rupa: 'cincin', // objek 3D: bola, pilin, gelombang, cincin, atau galeri
  warna: 'langit', // kobalt, kuning, mint, jambon, langit, atau jingga

  projects: [
    // { title: 'Nama proyek', kategori: 'Bisnis', description: 'Penjelasan singkat.', image: '/anggota/farhan/proyek.webp', url: 'https://...' },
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
