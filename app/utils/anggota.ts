import { WARNA, type Anggota } from '#shared/portfolio'

// Every file in app/anggota is a member and its file name is the address; names starting with _ are skipped.
const files = import.meta.glob<Anggota>(['../anggota/*.ts', '!../anggota/_*.ts'], { eager: true, import: 'default' })
export const ANGGOTA = Object.entries(files).map(([path, a]) => ({ ...a, slug: path.split('/').pop()!.replace('.ts', '') }))

/** Pictures for the 3D sheets: the project's image, or a card with its title when there is none. */
export const karya = (a: Anggota) => a.projects.map((p) => {
  if (p.image) return p.image
  const { bg, ink } = WARNA[a.warna]
  const words = p.title.replace(/&/g, '&amp;').replace(/</g, '&lt;').split(/\s+/)
  const size = Math.min(52, 340 / Math.max(...words.map(w => w.length)))
  const lines = words.map((w, i) => `<tspan x="24" y="${24 + size * (i + 1)}">${w}</tspan>`).join('')
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="256" height="358"><rect width="256" height="358" fill="${ink}"/><text font-family="system-ui,sans-serif" font-weight="700" font-size="${size}" fill="${bg}">${lines}</text></svg>`)}`
})
