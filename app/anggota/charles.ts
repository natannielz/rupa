// Isi portofolio Charles Prayoga. Tampilannya ada di app/pages/p/charles.vue dan bebas diubah.
import type { Anggota } from '#shared/portfolio'

const anggota: Anggota = {
  draft: true, // hapus baris ini kalau isinya sudah lengkap

  name: 'Charles Prayoga',
  role: '', // contoh: 'Desainer UI, mahasiswa Telkom University'
  bio: '', // satu atau dua paragraf, pisahkan paragraf dengan \n\n
  photo: '', // contoh: '/anggota/charles/foto.webp', filenya di public/anggota/charles/

  rupa: 'galeri', // objek 3D: bola, pilin, gelombang, cincin, atau galeri
  warna: 'jambon', // kobalt, kuning, mint, jambon, langit, atau jingga

  projects: [
    // { title: 'Nama proyek', description: 'Penjelasan singkat.', image: '/anggota/charles/proyek.webp', url: 'https://...' },
  ],

  experience: [
    // { role: 'Peran', place: 'Tempat', period: '2025', description: 'Penjelasan singkat.' },
  ],

  links: [
    // { label: 'GitHub', url: 'https://github.com/...' },
  ],
}

export default anggota
