// What one member's portfolio looks like. Every file in app/anggota follows `Anggota`.
export const RUPA = ['bola', 'pilin', 'gelombang', 'cincin', 'galeri'] as const
export type Rupa = typeof RUPA[number]

// bg = page colour, ink = back side of the sheets.
export const WARNA = {
  kobalt: { label: 'Kobalt', bg: '#E3E9EE', ink: '#2446E0' },
  kuning: { label: 'Kuning', bg: '#FFD649', ink: '#E2347C' },
  mint: { label: 'Mint', bg: '#B9E2CD', ink: '#0A6B4E' },
  jambon: { label: 'Jambon', bg: '#F7BCD2', ink: '#B3123F' },
  langit: { label: 'Langit', bg: '#A9CDF2', ink: '#14308C' },
  jingga: { label: 'Jingga', bg: '#FFB48F', ink: '#8A1C3C' },
} as const
export type Warna = keyof typeof WARNA

export interface Gambar { src: string, alt: string }
export interface Project {
  title: string
  /** One or two sentences. */
  description: string
  year?: string
  tech?: string[]
  /** Path inside public/, landscape 16:10 fits best. */
  image?: string
  /** Source code. */
  url?: string
  /** Live site. */
  demo?: string
  // Only used on Yonathan's project pages so far.
  detail?: string
  points?: string[]
  more?: Gambar[]
}
export interface Experience { role: string, place?: string, period: string, description?: string }
export interface Anggota {
  /** Still a template: the test only checks the name. Remove this line once the page is filled in. */
  draft?: boolean
  name: string
  role: string
  bio: string
  /** Path inside public/, for example /anggota/yonathan/foto.webp. Empty shows initials instead. */
  photo?: string
  rupa: Rupa
  warna: Warna
  projects: Project[]
  experience: Experience[]
  email?: string
  links: { label: string, url: string }[]
}
