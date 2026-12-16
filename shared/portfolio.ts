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

/** Aspect ratio of one frame in public/anggota/<nama>/maskot.webp. A member without an entry has no mascot. */
export const MASKOT: Record<string, string> = {
  yonathan: '532 / 285',
  charles: '278 / 306',
  fahry: '375 / 369',
  farhan: '463 / 289',
  fathir: '359 / 318',
  rayhan: '481 / 255',
}

export const KATEGORI = ['Bisnis', 'Sosial', 'Alat', 'Cerita', 'Lainnya'] as const
export type Kategori = typeof KATEGORI[number]

export interface Gambar { src: string, alt: string }
export interface Project {
  /** Also becomes the address /showcase/<title>, so it must be unique in the group. */
  title: string
  kategori: Kategori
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
  // Shown in the tabs of the detail page.
  detail?: string
  points?: string[]
  more?: Gambar[]
}
export interface Experience { role: string, place?: string, period: string, description?: string }
/** Who the member's page is designed for and how that visitor gets what they came for. */
export interface Skenario { pengunjung: string, tujuan: string, langkah: string[] }
export interface Sertifikat { nama: string, penerbit: string, tahun: string, berlaku?: string }
export interface Anggota {
  /** Still a template: the test only checks the name. Remove this line once the page is filled in. */
  draft?: boolean
  name: string
  role: string
  bio: string
  /** Path inside public/, for example /anggota/yonathan/foto.webp. Empty shows initials instead. */
  photo?: string
  /** The idea behind the page in app/desain, in one short sentence. */
  konsep: string
  skenario: Skenario
  rupa: Rupa
  warna: Warna
  projects: Project[]
  experience: Experience[]
  /** Only app/desain/yonathan.vue shows these so far. */
  sertifikat?: Sertifikat[]
  /** GitHub username; their repositories are read live from the GitHub API. */
  github?: string
  /** Names of the repositories to show. Leave out to show all that are not forks. */
  repos?: string[]
  links: { label: string, url: string }[]
}

export const alamatProyek = (p: Pick<Project, 'title'>) => p.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const cocok = (cari: string, ...teks: (string | undefined)[]) => {
  const isi = teks.join(' ').toLowerCase()
  return cari.toLowerCase().split(/\s+/).every(kata => isi.includes(kata))
}
/** Search and category together; an empty value means "all". */
export const saringProyek = <T extends Project>(list: T[], cari: string, kategori: Kategori | '') =>
  list.filter(p => (!kategori || p.kategori === kategori) && cocok(cari, p.title, p.description, p.kategori, ...(p.tech ?? [])))

export interface Repo { name: string, description: string, language: string, stars: number, url: string, pushed: string }
/** Keeps what the site shows from a GitHub API answer. */
export function bacaRepo(data: unknown, pilihan?: string[]): Repo[] {
  if (!Array.isArray(data)) throw new TypeError('GitHub answered with something that is not a list')
  return data
    // Course repositories often carry a student number in the name; those never reach the page.
    .filter(r => !r.fork && !/\d{8}/.test(r.name) && (!pilihan || pilihan.includes(r.name)))
    .map(r => ({ name: r.name, description: r.description ?? '', language: r.language ?? '', stars: r.stargazers_count, url: r.html_url, pushed: r.pushed_at }))
}
export const saringRepo = (list: Repo[], cari: string) => list.filter(r => cocok(cari, r.name, r.description, r.language))

export interface Pesan { kepada: string, nama: string, isi: string }
export function cekPesan(p: Pesan) {
  const salah: Partial<Record<keyof Pesan, string>> = {}
  if (!p.nama.trim()) salah.nama = 'Tulis namamu dulu.'
  if (p.isi.trim().length < 10) salah.isi = 'Tulis pesan minimal 10 huruf.'
  return salah
}
/** There is no server, so a message leaves as a prefilled GitHub issue that the visitor submits. */
export const alamatPesan = (p: Pesan) => `https://github.com/natannielz/rupa/issues/new?${new URLSearchParams({ title: `Pesan untuk ${p.kepada} dari ${p.nama.trim()}`, body: p.isi.trim() })}`
