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

// Landing page choreography: the sheets scatter, then line up to write the next name. docs/storyboard.html is generated from this file.
export interface Scene extends View {
  id: string
  bg: string
  title: string
  body: string
  /** Storyboard notes. */
  motion: string
  trigger: string
}

export const SCENES = [
  {
    id: 'nama', shape: 'dinding', ...WARNA.kobalt, x: 0, y: 0.16, fill: 1, radius: 7.4, tilt: 0, spin: 0, print: 'nama',
    title: 'Nama anggota',
    body: '',
    motion: 'Tumpukan kertas terbuka jadi dinding dan menulis nama satu anggota. Latar dan tinta memakai warna anggota itu. Lembar di dekat kursor terangkat.',
    trigger: 'Halaman selesai dimuat, lalu bergantian sendiri tiap beberapa detik',
  },
  {
    id: 'tercecer', shape: 'tercecer', ...WARNA.kobalt, x: 0, y: 0, fill: 1.5, radius: 4.6, tilt: 0, spin: 0.03, print: 'karya',
    title: 'Nama berganti',
    body: '',
    motion: 'Dinding pecah dan lembarannya beterbangan memenuhi layar sambil memuat proyek anggota berikutnya, lalu tersusun lagi menulis namanya.',
    trigger: 'Giliran berikutnya, atau pengunjung menyorot nama lain',
  },
] satisfies Scene[]
