// Shape of a portfolio and the validation every write goes through (browser and server).
export const RUPA = ['bola', 'pilin', 'gelombang', 'cincin', 'galeri'] as const
export type Rupa = typeof RUPA[number]

export const RUPA_LABEL: Record<Rupa, string> = {
  bola: 'Bola', pilin: 'Pilin', gelombang: 'Gelombang', cincin: 'Cincin', galeri: 'Galeri',
}

// bg = page colour, ink = back side of the sheets.
export const WARNA = {
  kobalt: { label: 'Kobalt', bg: '#E3E9EE', ink: '#2446E0' },
  kuning: { label: 'Kuning', bg: '#FFD649', ink: '#E2347C' },
  mint: { label: 'Mint', bg: '#B9E2CD', ink: '#0A6B4E' },
  jambon: { label: 'Jambon', bg: '#F7BCD2', ink: '#B3123F' },
} as const
export type Warna = keyof typeof WARNA

export interface Project { title: string, description: string, image: string, url: string }
export interface PortfolioData {
  name: string
  role: string
  bio: string
  email: string
  rupa: Rupa
  /** Open the page with only the name and colour; `rupa` is kept for when the owner turns 3D back on. */
  polos: boolean
  warna: Warna
  /** The owner has confirmed the look; before that it is only the default. */
  styled: boolean
  projects: Project[]
  links: { label: string, url: string }[]
}

export const LIMITS = { name: 40, role: 80, bio: 600, title: 80, description: 1200, label: 30, url: 300, projects: 12, links: 6 }
/** Accepted length of the story someone tells on /cerita. */
export const STORY = { min: 20, max: 6000 }
export const SLUG = /^[a-z0-9](?:[a-z0-9-]{1,28})[a-z0-9]$/
export const RESERVED_SLUGS = ['contoh', 'contoh-fotografer', 'contoh-ilustrator']
export const IMAGE_PATH = /^\/(?:gambar|contoh)\/[\w-]+\.(?:webp|jpg|png)$/

export const emptyPortfolio = (): PortfolioData => ({
  name: '', role: '', bio: '', email: '', rupa: 'bola', polos: false, warna: 'kobalt', styled: false, projects: [], links: [],
})

export const slugify = (s: string) =>
  s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 30).replace(/^-+|-+$/g, '')

const obj = (v: unknown) => (v && typeof v === 'object' ? v : {}) as Record<string, unknown>
const list = (v: unknown, max: number) => (Array.isArray(v) ? v.slice(0, max) : []).map(obj)
const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

/** Only http(s) survives: a `javascript:` link on a public page would run in visitors' browsers. */
export function cleanUrl(v: unknown) {
  const s = text(v, LIMITS.url)
  if (!s) return ''
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(s) ? s : `https://${s}`)
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : ''
  }
  catch { return '' }
}

export function parsePortfolio(input: unknown): PortfolioData {
  const d = obj(input)
  const email = text(d.email, 254)
  return {
    name: text(d.name, LIMITS.name),
    role: text(d.role, LIMITS.role),
    bio: text(d.bio, LIMITS.bio),
    email: /^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]+$/.test(email) ? email : '',
    rupa: RUPA.find(r => r === d.rupa) ?? 'bola',
    polos: d.polos === true,
    warna: typeof d.warna === 'string' && Object.hasOwn(WARNA, d.warna) ? d.warna as Warna : 'kobalt',
    styled: d.styled === true,
    projects: list(d.projects, LIMITS.projects).map(p => ({
      title: text(p.title, LIMITS.title),
      description: text(p.description, LIMITS.description),
      image: typeof p.image === 'string' && IMAGE_PATH.test(p.image) ? p.image : '',
      url: cleanUrl(p.url),
    })),
    links: list(d.links, LIMITS.links)
      .map(l => ({ label: text(l.label, LIMITS.label), url: cleanUrl(l.url) }))
      .filter(l => l.url),
  }
}

export const LANGKAH = ['profil', 'proyek', 'tampilan', 'terbit'] as const
export type Langkah = typeof LANGKAH[number]

/** What would still make a portfolio stronger, most useful first. */
export function saran(d: PortfolioData): { teks: string, langkah: Langkah }[] {
  const nama = (p: Project) => (p.title ? `"${p.title}"` : 'proyek tanpa judul')
  return [
    ...(d.email || d.links.length ? [] : [{ teks: 'Tambahkan email atau tautan supaya orang bisa menghubungimu.', langkah: 'profil' as const }]),
    ...d.projects.filter(p => !p.image).map(p => ({ teks: `Tambahkan gambar untuk ${nama(p)}.`, langkah: 'proyek' as const })),
    ...d.projects.filter(p => !p.description).map(p => ({ teks: `Tulis cerita singkat untuk ${nama(p)}.`, langkah: 'proyek' as const })),
  ]
}

/** Which of the four steps are done; the dashboard and the studio both read this. */
export const stepsDone = (d: PortfolioData, published: boolean): Record<Langkah, boolean> => ({
  profil: !!(d.name && d.role && d.bio),
  proyek: d.projects.some(p => p.title && p.image),
  tampilan: d.styled,
  terbit: published,
})
