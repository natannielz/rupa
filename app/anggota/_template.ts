// Cara pakai:
// 1. Salin file ini jadi app/anggota/<namamu>.ts (huruf kecil, tanpa spasi). Nama file menjadi alamat: /p/<namamu>.
// 2. Taruh foto dan gambar proyek di public/anggota/<namamu>/.
// 3. Isi semua bagian di bawah, lalu jalankan `npm test` untuk memeriksa isinya.
// Baris yang ditandai "opsional" boleh dihapus.
import type { Anggota } from '#shared/portfolio'

const anggota: Anggota = {
  name: '',
  role: '', // contoh: 'Desainer UI, mahasiswa Telkom University'
  bio: '', // satu atau dua paragraf, pisahkan paragraf dengan \n\n
  photo: '', // contoh: '/anggota/namamu/foto.webp'. Selama kosong, yang tampil inisialmu.

  rupa: 'cincin', // objek 3D pembuka: bola, pilin, gelombang, cincin, atau galeri
  polos: false, // opsional: true untuk halaman tanpa objek 3D
  warna: 'mint', // kobalt, kuning, mint, atau jambon

  projects: [
    {
      title: '',
      description: '',
      image: '', // opsional, contoh: '/anggota/namamu/proyek.webp'
      url: '', // opsional, harus diawali https://
    },
  ],

  experience: [
    {
      role: '',
      place: '', // opsional
      period: '', // contoh: '2024 sampai 2025'
      description: '', // opsional
    },
  ],

  email: '', // opsional, akan terlihat oleh semua pengunjung
  links: [
    { label: 'GitHub', url: '' },
  ],
}

export default anggota
