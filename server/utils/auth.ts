import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import type { H3Event } from 'h3'

const scryptAsync = promisify(scrypt) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>

export const PASSWORD = { min: 10, max: 200 }

export async function hashPassword(pw: string) {
  const salt = randomBytes(16)
  return `scrypt$${salt.toString('hex')}$${(await scryptAsync(pw, salt, 64)).toString('hex')}`
}

// Compared against when the email is unknown, so both paths cost one scrypt.
let dummyHash: Promise<string> | undefined

export async function verifyPassword(pw: string, stored: string | undefined) {
  const [, salt, hash] = (stored ?? await (dummyHash ??= hashPassword(randomBytes(16).toString('hex')))).split('$')
  const actual = await scryptAsync(pw, Buffer.from(salt!, 'hex'), 64)
  return timingSafeEqual(actual, Buffer.from(hash!, 'hex')) && stored !== undefined
}

function sessionConfig() {
  const password = useRuntimeConfig().sessionPassword as string
  if (!password || password.length < 32)
    throw createError({ statusCode: 500, statusMessage: 'NUXT_SESSION_PASSWORD must be at least 32 characters' })
  return {
    password,
    name: 'rupa',
    maxAge: 60 * 60 * 24 * 30,
    sessionHeader: false as const,
    cookie: { httpOnly: true, sameSite: 'lax' as const, secure: process.env.NODE_ENV === 'production', path: '/' },
  }
}

export const useAuthSession = (event: H3Event) => useSession<{ userId?: number }>(event, sessionConfig())

export async function requireUserId(event: H3Event) {
  const id = (await useAuthSession(event)).data.userId
  if (!id) throw createError({ statusCode: 401, statusMessage: 'Kamu belum masuk. Masuk dulu, ya.' })
  return id
}

// shortcut: per-process memory, resets on restart and isn't shared between instances; move to SQLite or Redis when running more than one server.
const hits = new Map<string, { n: number, until: number }>()

// Only a proxy on this machine may name the visitor. The last address is the one it added itself.
function visitor(event: H3Event) {
  const from = event.node.req.socket.remoteAddress ?? ''
  const local = from === '::1' || /^(::ffff:)?127\./.test(from)
  return (local && getRequestHeader(event, 'x-forwarded-for')?.split(',').pop()?.trim()) || from
}

export function rateLimit(event: H3Event, bucket: string, max = 10, windowMs = 60_000) {
  const key = `${bucket}:${visitor(event)}`
  const now = Date.now()
  if (hits.size > 10_000) for (const [k, v] of hits) if (v.until < now) hits.delete(k)
  if (hits.size > 10_000) hits.clear()
  const h = hits.get(key)
  if (!h || h.until < now) return void hits.set(key, { n: 1, until: now + windowMs })
  if (++h.n > max)
    throw createError({ statusCode: 429, statusMessage: 'Terlalu banyak percobaan. Tunggu satu menit, lalu coba lagi.' })
}
