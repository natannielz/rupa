import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

const TYPES = { webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png' } as const
const NOT_FOUND = () => createError({ statusCode: 404, statusMessage: 'Gambar tidak ditemukan.' })

export default defineEventHandler(async (event) => {
  const file = getRouterParam(event, 'file') ?? ''
  const m = /^\d+-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(webp|jpg|png)$/.exec(file)
  if (!m) throw NOT_FOUND()
  const body = await readFile(join(dataDir(), 'gambar', file)).catch(() => { throw NOT_FOUND() })
  setResponseHeaders(event, {
    'content-type': TYPES[m[1] as keyof typeof TYPES],
    'x-content-type-options': 'nosniff',
    'cache-control': 'public, max-age=31536000, immutable',
  })
  return body
})
