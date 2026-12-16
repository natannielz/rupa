import { WARNA, type Rupa } from '#shared/portfolio'
import type { ShapeName } from './shapes'

/** Framing for the shapes a portfolio can open with. */
export const LOOK: Record<Rupa, { radius: number, tilt: number, spin: number }> = {
  bola: { radius: 2.7, tilt: 0.28, spin: 0.16 },
  pilin: { radius: 3.8, tilt: 0.16, spin: 0.3 },
  gelombang: { radius: 4.4, tilt: 0.6, spin: 0.14 },
  cincin: { radius: 2.6, tilt: 0.95, spin: 0.2 },
}

// Landing page choreography, one entry per section. docs/storyboard.html is generated from this file.
export interface Scene {
  id: string
  shape: ShapeName
  bg: string
  ink: string
  /** Where the object sits, as a fraction of the half viewport: x on wide screens, y on tall ones. */
  x: number
  y: number
  /** Share of the viewport's shorter usable side the object fills. */
  fill: number
  /** Radius the camera has to fit, in scene units. */
  radius: number
  tilt: number
  /** Idle rotation, radians per second. */
  spin: number
  title: string
  body: string
  /** Storyboard notes. */
  motion: string
  trigger: string
}

export const SCENES: Scene[] = [
  {
    id: 'mekar', shape: 'bola', ...WARNA.kobalt, x: 0.46, y: 0.4, fill: 0.86, ...LOOK.bola,
    title: 'Karyamu punya rupa.',
    body: 'Buat portofolio satu halaman yang dibuka oleh objek 3D pilihanmu. Tanpa kode.',
    motion: 'Tumpukan kertas tertutup, lalu mekar jadi bola. Setelah itu berputar pelan. Lembar di dekat kursor terangkat dan memperlihatkan sisi birunya.',
    trigger: 'Halaman selesai dimuat, sekali saja',
  },
  {
    id: 'tercecer', shape: 'tercecer', bg: '#C6CFD6', ink: '#AEBBC6', x: 0, y: 0, fill: 1.5, radius: 4.6, tilt: 0, spin: 0.03,
    title: 'Sekarang masih tercecer.',
    body: 'Satu di folder unduhan, satu di chat klien, sisanya di drive yang lupa kamu beri nama.',
    motion: 'Bola pecah lembar demi lembar, menyebar sampai melewati tepi layar. Warna tinta luntur jadi abu-abu, putaran hampir berhenti.',
    trigger: 'Gulir',
  },
  {
    id: 'tersusun', shape: 'pilin', ...WARNA.kuning, x: -0.46, y: 0.42, fill: 0.95, ...LOOK.pilin,
    title: 'Susun jadi satu cerita.',
    body: 'Unggah gambar, beri judul, tulis prosesnya. Kamu yang menentukan urutannya.',
    motion: 'Lembar yang tercecer tersedot ke tangga pilin ganda. Warna kembali sekaligus: latar kuning, tinta merah muda. Putaran paling cepat di sini.',
    trigger: 'Gulir',
  },
  {
    id: 'pilih', shape: 'cincin', ...WARNA.mint, x: 0.46, y: 0.4, fill: 0.86, ...LOOK.cincin,
    title: 'Pilih rupanya.',
    body: 'Bentuk ini akan membuka halamanmu. Coba satu per satu.',
    motion: 'Pilin menutup jadi cincin. Tombol Bola, Pilin, Gelombang, dan Cincin mengubah bentuknya langsung di tempat.',
    trigger: 'Gulir, lalu klik pengunjung',
  },
  {
    id: 'nama', shape: 'dinding', ...WARNA.jambon, x: 0, y: 0.3, fill: 0.9, radius: 7.4, tilt: 0, spin: 0,
    title: 'Lalu beri namamu.',
    body: 'Ketik di bawah dan lihat lembarannya menulis.',
    motion: 'Semua lembar berbaris jadi dinding datar. Tiap lembar membawa satu potongan gambar, dan baru terbaca setelah semuanya rapi: nama pengunjung, ditulis ulang setiap kali mereka mengetik.',
    trigger: 'Gulir, lalu ketikan pengunjung',
  },
]
