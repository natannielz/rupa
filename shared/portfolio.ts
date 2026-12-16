// What one member's portfolio looks like. Every file in app/anggota follows `Anggota`.
export const RUPA = ['bola', 'pilin', 'gelombang', 'cincin', 'galeri'] as const
export type Rupa = typeof RUPA[number]

// bg = page colour, ink = back side of the sheets.
export const WARNA = {
  kobalt: { label: 'Kobalt', bg: '#E3E9EE', ink: '#2446E0' },
  kuning: { label: 'Kuning', bg: '#FFD649', ink: '#E2347C' },
  mint: { label: 'Mint', bg: '#B9E2CD', ink: '#0A6B4E' },
  jambon: { label: 'Jambon', bg: '#F7BCD2', ink: '#B3123F' },
} as const
export type Warna = keyof typeof WARNA

export interface Project { title: string, description: string, image?: string, url?: string }
export interface Experience { role: string, place?: string, period: string, description?: string }
export interface Anggota {
  name: string
  role: string
  bio: string
  /** Path inside public/, for example /anggota/yonathan/foto.webp. Empty shows initials instead. */
  photo?: string
  rupa: Rupa
  /** Open the page with only the name and colour, without the 3D object. */
  polos?: boolean
  warna: Warna
  projects: Project[]
  experience: Experience[]
  email?: string
  links: { label: string, url: string }[]
}
