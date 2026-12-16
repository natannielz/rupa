import { WARNA, type Rupa } from '#shared/portfolio'
import type { View } from './stage'

/** Framing for the shapes a portfolio can open with. */
export const LOOK: Record<Rupa, Pick<View, 'radius' | 'tilt' | 'spin' | 'print'>> = {
  bola: { radius: 2.7, tilt: 0.28, spin: 0.16, print: undefined },
  pilin: { radius: 3.8, tilt: 0.16, spin: 0.3, print: undefined },
  gelombang: { radius: 4.4, tilt: 0.6, spin: 0.14, print: undefined },
  cincin: { radius: 2.6, tilt: 0.95, spin: 0.2, print: undefined },
  galeri: { radius: 4.2, tilt: 0.24, spin: 0.12, print: 'karya' },
}

// Landing page choreography, one entry per section. docs/storyboard.html is generated from this file.
export interface Scene extends View {
  id: string
  bg: string
  title: string
  body: string
  /** Storyboard notes. */
  motion: string
  trigger: string
}

export const SCENES: Scene[] = [
  {
    id: 'mekar', shape: 'bola', ...WARNA.kobalt, x: 0, rise: 0.2, y: 0.42, fill: 0.68, tallFill: 0.86, ...LOOK.bola,
    title: 'Bikin website portofoliomu sendiri.',
    body: 'Rupa adalah alat pembuat portofolio online. Unggah karyamu, pilih gaya 3D-nya, lalu bagikan satu tautan. Tanpa kode.',
    motion: 'Tumpukan kertas tertutup, lalu mekar jadi bola di tengah layar. Kata-kata judul terbuka satu per satu bersamaan dengan lembarannya.'
      + ' Setelah itu bola berputar pelan. Lembar di dekat kursor terangkat dan memperlihatkan sisi birunya.',
    trigger: 'Halaman selesai dimuat, sekali saja',
  },
  {
    id: 'tercecer', shape: 'tercecer', bg: '#F2F4F6', ink: '#CBD4DC', x: 0, y: 0, fill: 1.5, radius: 4.6, tilt: 0, spin: 0.03, print: 'karya',
    title: 'Karyamu tercecer di mana-mana.',
    body: 'Sebagian di folder unduhan, sebagian di chat klien, sisanya di drive. Begitu ada yang minta lihat, kamu harus mencarinya satu per satu.',
    motion: 'Bola pecah lembar demi lembar dan di tiap lembar muncul foto karya. Huruf-huruf judul menumpang di lembaran, lepas, lalu menyusun kalimat di ruang kosong di tengah. Makin jauh digulir, pengunjung makin masuk ke antara lembaran dan hurufnya mulai ikut tercecer.',
    trigger: 'Gulir, dengan jeda paling panjang',
  },
  {
    id: 'kumpul', shape: 'galeri', ...WARNA.kuning, x: -0.56, y: 0.44, fill: 1.28, tallFill: 0.94, ...LOOK.galeri,
    title: 'Kumpulkan di satu tempat.',
    body: 'Unggah gambarnya, beri judul, dan tulis cerita tiap proyek. Urutannya bisa kamu atur kapan saja.',
    motion: 'Huruf yang lepas menumpang lagi di lembaran. Karya yang tercecer terbang ke barisnya masing-masing dan membentuk galeri melingkar yang besar, sampai melewati tepi kiri layar. Semua foto sekarang tegak dan terlihat utuh.',
    trigger: 'Gulir',
  },
  {
    id: 'pilih', shape: 'cincin', ...WARNA.mint, x: 0, rise: -0.1, y: 0.42, fill: 0.64, tallFill: 0.86, ...LOOK.cincin,
    title: 'Pilih gaya pembukanya.',
    body: 'Objek 3D ini menyambut orang di bagian paling atas portofoliomu. Klik untuk mencoba.',
    motion: 'Galeri melipat jadi cincin. Tombol Bola, Pilin, Gelombang, Cincin, dan Galeri mengubah bentuknya langsung di tempat.',
    trigger: 'Gulir, lalu klik pengunjung',
  },
  {
    id: 'bagikan', shape: 'layar', bg: '#A9CDF2', ink: '#2446E0', x: 0, rise: 0.21, y: 0.42, fill: 1.14, tallFill: 0.95, radius: 7.4, tilt: 0.04, spin: 0, yaw: -0.42, print: 'halaman',
    title: 'Portofoliomu siap dibagikan.',
    body: 'Halamanmu terbit di alamatnya sendiri. Kirim tautannya untuk melamar kerja, menawarkan jasa, atau memajang tugas akhir.',
    motion: 'Lembaran berbaris jadi layar melengkung. Tiap lembar membawa satu potongan, dan setelah rapi terlihat satu portofolio jadi. Layarnya datang menyamping, lalu menghadap pengunjung selama digulir.',
    trigger: 'Gulir',
  },
  {
    id: 'nama', shape: 'dinding', ...WARNA.jambon, x: 0, y: 0.3, fill: 0.9, radius: 7.4, tilt: 0, spin: 0, print: 'nama',
    title: 'Sekarang giliranmu.',
    body: 'Ketik namamu, lalu lihat lembarannya menulis.',
    motion: 'Tiap lembar berbalik sekali. Portofolio contoh hilang dan nama pengunjung muncul, ditulis ulang setiap kali mereka mengetik.',
    trigger: 'Gulir setelah contoh portofolio, lalu ketikan pengunjung',
  },
]
