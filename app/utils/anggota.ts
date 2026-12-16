import { WARNA, type Anggota, type Project } from '#shared/portfolio'

// Every file in app/anggota is a member and its file name is the address. Finished pages come first.
const files = import.meta.glob<Anggota>('../anggota/*.ts', { eager: true, import: 'default' })
export const ANGGOTA = Object.entries(files)
  .map(([path, a]) => ({ ...a, slug: path.split('/').pop()!.replace('.ts', '') }))
  .sort((a, b) => Number(!!a.draft) - Number(!!b.draft))

/** One member's data, with the page title set. */
export function useAnggota(slug: string) {
  const a = ANGGOTA.find(x => x.slug === slug)
  if (!a) throw createError({ statusCode: 404, fatal: true })
  useSeoMeta({ title: a.role ? `${a.name}, ${a.role}` : a.name, description: a.bio.slice(0, 160) || `Portofolio ${a.name}` })
  return { ...a, colors: WARNA[a.warna] }
}

export const alamatProyek = (p: Project) => p.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/** Pictures for the 3D sheets: the project's image, or a card with its title when there is none. */
export const karya = (a: Anggota) => a.projects.map((p) => {
  if (p.image) return p.image
  const { bg, ink } = WARNA[a.warna]
  const words = p.title.replace(/&/g, '&amp;').replace(/</g, '&lt;').split(/\s+/)
  const size = Math.min(52, 340 / Math.max(...words.map(w => w.length)))
  const lines = words.map((w, i) => `<tspan x="24" y="${24 + size * (i + 1)}">${w}</tspan>`).join('')
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="256" height="358"><rect width="256" height="358" fill="${ink}"/><text font-family="system-ui,sans-serif" font-weight="700" font-size="${size}" fill="${bg}">${lines}</text></svg>`)}`
})
