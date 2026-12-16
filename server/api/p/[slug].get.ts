import { parsePortfolio } from '#shared/portfolio'
import contoh from '../../utils/contoh'

export default defineEventHandler((event) => {
  const slug = getRouterParam(event, 'slug') ?? ''
  if (slug === 'contoh') return contoh
  const row = useDb().prepare('SELECT data FROM portfolios WHERE slug = ? AND published = 1').get(slug) as { data: string } | undefined
  if (!row) throw fail(404, 'Halaman ini tidak ada atau belum diterbitkan.')
  return parsePortfolio(JSON.parse(row.data))
})
