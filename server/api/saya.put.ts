import { RESERVED_SLUGS, SLUG, parsePortfolio } from '#shared/portfolio'

export default defineEventHandler(async (event) => {
  const userId = await requireUserId(event)
  const body = await readBody<Record<string, unknown>>(event).catch(() => null) ?? {}
  const slug = typeof body.slug === 'string' ? body.slug.trim().toLowerCase() : ''
  if (!SLUG.test(slug))
    throw fail(400, 'Alamat perlu 3 sampai 30 karakter: huruf kecil, angka, atau tanda hubung, tanpa tanda hubung di awal dan akhir.')
  if (RESERVED_SLUGS.includes(slug)) throw fail(409, 'Alamat ini sudah dipakai. Coba alamat lain.')
  const data = parsePortfolio(body.data)
  const published = body.published === true
  if (published && !data.name) throw fail(400, 'Isi namamu dulu sebelum menerbitkan halaman.')
  try {
    useDb().prepare('UPDATE portfolios SET slug = ?, data = ?, published = ?, updated_at = datetime(\'now\') WHERE user_id = ?')
      .run(slug, JSON.stringify(data), published ? 1 : 0, userId)
  }
  catch (e) {
    if (isUniqueError(e)) throw fail(409, 'Alamat ini sudah dipakai. Coba alamat lain.')
    throw e
  }
  return readRecord(userId)
})
