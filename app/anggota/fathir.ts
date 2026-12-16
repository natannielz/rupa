// Isi portofolio Fathir. Tampilannya ada di app/pages/p/fathir.vue dan bebas diubah.
import type { Anggota } from '#shared/portfolio'

const anggota: Anggota = {
  draft: true, // hapus baris ini kalau isinya sudah lengkap

  name: 'Fathir',
  role: '', // contoh: 'Desainer UI, mahasiswa Telkom University'
  bio: '', // satu atau dua paragraf, pisahkan paragraf dengan \n\n
  photo: '', // contoh: '/anggota/fathir/foto.webp', filenya di public/anggota/fathir/

  rupa: 'pilin', // objek 3D: bola, pilin, gelombang, cincin, atau galeri
  warna: 'jingga', // kobalt, kuning, mint, jambon, langit, atau jingga

  projects: [
    // { title: 'Nama proyek', description: 'Penjelasan singkat.', image: '/anggota/fathir/proyek.webp', url: 'https://...' },
  ],

  experience: [
    // { role: 'Peran', place: 'Tempat', period: '2025', description: 'Penjelasan singkat.' },
  ],

  links: [
    // { label: 'GitHub', url: 'https://github.com/...' },
  ],
}

export default anggota
