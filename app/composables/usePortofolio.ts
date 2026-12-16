import { KATEGORI, WARNA, alamatProyek, bacaRepo, saringProyek, type Anggota, type Kategori, type Repo } from '#shared/portfolio'

// The one place pages read data from: members, their projects, the showcase filter and the GitHub API.

// Every file in app/anggota is a member and its file name is the address. Finished pages come first.
const files = import.meta.glob<Anggota>('../anggota/*.ts', { eager: true, import: 'default' })
const anggota = Object.entries(files)
  .map(([path, a]) => {
    const slug = path.split('/').pop()!.replace('.ts', '')
    const pemilik = { slug, name: a.name, colors: WARNA[a.warna] }
    return { ...a, ...pemilik, projects: a.projects.map(p => ({ ...p, alamat: alamatProyek(p), pemilik })) }
  })
  .sort((a, b) => Number(!!a.draft) - Number(!!b.draft))
const proyek = anggota.flatMap(a => a.projects)

export type AnggotaLengkap = typeof anggota[number]
export type ProyekLengkap = typeof proyek[number]
export type StatusRepo = { status: 'memuat' } | { status: 'gagal', pesan: string } | { status: 'siap', repos: Repo[] }

export function usePortofolio() {
  // useState keeps the filter and the API answers while the visitor moves between pages.
  const cari = useState('cari', () => '')
  const kategori = useState<Kategori | ''>('kategori', () => '')
  const hasil = computed(() => saringProyek(proyek, cari.value.trim(), kategori.value))
  const bersihkan = () => { cari.value = ''; kategori.value = '' }

  const repo = useState<Record<string, StatusRepo>>('repo', () => ({}))
  /** Loads a member's repositories once; after a failure it can be called again. */
  async function muatRepo(a: Pick<Anggota, 'github' | 'repos'>) {
    const akun = a.github
    if (!akun || (repo.value[akun] && repo.value[akun].status !== 'gagal')) return
    repo.value[akun] = { status: 'memuat' }
    try {
      const res = await fetch(`https://api.github.com/users/${encodeURIComponent(akun)}/repos?per_page=100&sort=pushed`, { signal: AbortSignal.timeout(10_000) })
      if (!res.ok) {
        // GitHub allows 60 requests an hour per network without signing in.
        const reset = Number(res.headers.get('x-ratelimit-reset')) * 1000
        const pukul = reset ? ` Coba lagi setelah pukul ${new Date(reset).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}.` : ''
        repo.value[akun] = { status: 'gagal', pesan: res.status === 404 ? `Akun GitHub ${akun} tidak ditemukan.` : res.status === 403 || res.status === 429 ? `Batas permintaan GitHub untuk jam ini sudah habis.${pukul}` : 'GitHub sedang bermasalah.' }
        return
      }
      repo.value[akun] = { status: 'siap', repos: bacaRepo(await res.json(), a.repos) }
    }
    catch {
      repo.value[akun] = { status: 'gagal', pesan: 'GitHub tidak bisa dihubungi. Periksa koneksi internetmu.' }
    }
  }

  return {
    anggota, proyek, cari, kategori, hasil, bersihkan, repo, muatRepo,
    daftarKategori: KATEGORI.filter(k => proyek.some(p => p.kategori === k)),
  }
}

/** Pictures for the 3D sheets: the project's image, or a card with its title when there is none. */
export const karya = (a: AnggotaLengkap) => a.projects.map((p) => {
  if (p.image) return p.image
  const { bg, ink } = a.colors
  const words = p.title.replace(/&/g, '&amp;').replace(/</g, '&lt;').split(/\s+/)
  const size = Math.min(52, 340 / Math.max(...words.map(w => w.length)))
  const lines = words.map((w, i) => `<tspan x="24" y="${24 + size * (i + 1)}">${w}</tspan>`).join('')
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="256" height="358"><rect width="256" height="358" fill="${ink}"/><text font-family="system-ui,sans-serif" font-weight="700" font-size="${size}" fill="${bg}">${lines}</text></svg>`)}`
})
