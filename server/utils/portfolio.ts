import { randomBytes } from 'node:crypto'
import { RESERVED_SLUGS, SLUG, parsePortfolio } from '#shared/portfolio'

export const fail = (statusCode: number, statusMessage: string) => createError({ statusCode, statusMessage })

export const validEmail = (v: unknown) =>
  typeof v === 'string' && v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? v.trim().toLowerCase() : ''

export const slugTaken = (slug: string) => !!useDb().prepare('SELECT 1 FROM portfolios WHERE slug = ?').get(slug)

/** base, or base plus a random suffix when base is invalid, reserved or taken. */
export function uniqueSlug(base: string) {
  const stem = base.slice(0, 23).replace(/-+$/, '') || 'rupa'
  let slug = base
  while (!SLUG.test(slug) || RESERVED_SLUGS.includes(slug) || slugTaken(slug))
    slug = `${stem}-${randomBytes(3).toString('hex')}`
  return slug
}

export function readRecord(userId: number) {
  const row = useDb().prepare(
    'SELECT u.email, p.slug, p.published, p.data FROM users u JOIN portfolios p ON p.user_id = u.id WHERE u.id = ?',
  ).get(userId) as { email: string, slug: string, published: number, data: string } | undefined
  if (!row) throw fail(401, 'Akunmu tidak ditemukan. Masuk lagi, ya.')
  return { email: row.email, slug: row.slug, published: !!row.published, data: parsePortfolio(JSON.parse(row.data)) }
}
