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
    id: 'mekar', shape: 'bola', ...WARNA.kobalt, x: 0, rise: 0.17, y: 0.32, fill: 0.74, tallFill: 0.92, ...LOOK.bola,
    title: 'Kenalan dengan kelompok kami.',
    body: '',
    motion: 'Tumpukan kertas tertutup, lalu mekar jadi bola di tengah layar. Kata-kata judul terbuka satu per satu bersamaan dengan lembarannya.'
      + ' Setelah itu bola berputar pelan. Lembar di dekat kursor terangkat dan memperlihatkan sisi birunya.',
    trigger: 'Halaman selesai dimuat, sekali saja',
  },
  {
    id: 'tercecer', shape: 'tercecer', bg: '#F2F4F6', ink: '#CBD4DC', x: 0, y: 0, fill: 1.5, radius: 4.6, tilt: 0, spin: 0.03, print: 'karya',
    title: 'Karya kami di mana-mana.',
    body: 'Sebagian di GitHub, sebagian di folder tugas kuliah, sisanya masih di laptop masing-masing.',
    motion: 'Bola pecah lembar demi lembar dan di tiap lembar muncul proyek para anggota. Huruf-huruf judul menumpang di lembaran, lepas, lalu menyusun kalimat di ruang kosong di tengah. Makin jauh digulir, pengunjung makin masuk ke antara lembaran dan hurufnya mulai ikut tercecer.',
    trigger: 'Gulir, dengan jeda paling panjang',
  },
  {
    id: 'kumpul', shape: 'galeri', ...WARNA.kuning, x: -0.56, y: 0.44, fill: 1.28, tallFill: 0.94, ...LOOK.galeri,
    title: 'Di sini kami kumpulkan.',
    body: 'Tiap anggota punya halamannya sendiri: siapa orangnya, apa yang sudah dikerjakan, dan pengalamannya.',
    motion: 'Huruf yang lepas menumpang lagi di lembaran. Karya yang tercecer terbang ke barisnya masing-masing dan membentuk galeri melingkar yang besar, sampai melewati tepi kiri layar. Semua karya sekarang tegak dan terlihat utuh.',
    trigger: 'Gulir',
  },
  {
    id: 'nama', shape: 'dinding', ...WARNA.jambon, x: 0, y: 0.3, fill: 0.9, radius: 7.4, tilt: 0, spin: 0, print: 'nama',
    title: 'Mau buka halaman siapa?',
    body: '',
    motion: 'Lembaran berbaris jadi dinding dan menulis nama anggota. Saat tombol anggota lain disorot, tiap lembar berbalik dan namanya berganti.',
    trigger: 'Gulir setelah daftar anggota, lalu sorotan pengunjung',
  },
]
