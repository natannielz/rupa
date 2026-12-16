// Isi portofolio M Rayhan Garci. Tampilannya ada di app/pages/p/rayhan.vue dan bebas diubah.
import type { Anggota } from '#shared/portfolio'

const anggota: Anggota = {
  draft: true, // hapus baris ini kalau isinya sudah lengkap

  name: 'M Rayhan Garci',
  role: '', // contoh: 'Desainer UI, mahasiswa Telkom University'
  bio: '', // satu atau dua paragraf, pisahkan paragraf dengan \n\n
  photo: '', // contoh: '/anggota/rayhan/foto.webp', filenya di public/anggota/rayhan/

  rupa: 'gelombang', // objek 3D: bola, pilin, gelombang, cincin, atau galeri
  warna: 'mint', // kobalt, kuning, mint, jambon, langit, atau jingga

  projects: [
    // { title: 'Nama proyek', description: 'Penjelasan singkat.', image: '/anggota/rayhan/proyek.webp', url: 'https://...' },
  ],

  experience: [
    // { role: 'Peran', place: 'Tempat', period: '2025', description: 'Penjelasan singkat.' },
  ],

  links: [
    // { label: 'GitHub', url: 'https://github.com/...' },
  ],
}

export default anggota
