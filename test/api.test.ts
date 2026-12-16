import assert from 'node:assert/strict'
import { spawn, type ChildProcess } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { createServer as createHttpServer } from 'node:http'
import { createServer, type AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, test } from 'node:test'

const entry = join(import.meta.dirname, '..', '.output', 'server', 'index.mjs')
const built = existsSync(entry)
if (!built) console.log('# api tests skipped: run `npm run build` first (.output/server/index.mjs is missing)')

let base = ''
let server: ChildProcess | undefined
let dir = ''

// Stands in for the Gemini API; the story decides how it answers.
const asked: { headers: Record<string, unknown>, body: any }[] = []
const gemini = createHttpServer(async (req, res) => {
  let raw = ''
  for await (const c of req) raw += c
  const body = JSON.parse(raw)
  asked.push({ headers: req.headers, body })
  const story: string = body.input
  const send = (status: number, data: unknown) => res.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(data))
  if (story.includes('KUNCI')) return send(400, [{ error: { code: 400, status: 'INVALID_ARGUMENT', details: [{ reason: 'API_KEY_INVALID' }] } }])
  if (story.includes('KUOTA')) return send(429, { error: { code: 429 } })
  if (story.includes('PUTUS')) return send(200, { status: 'incomplete', steps: [{ type: 'model_output', content: [{ type: 'text', text: '{"role":"Des' }] }] })
  const draft = { role: 'Desainer', bio: 'x'.repeat(900), projects: [{ title: 'Aplikasi kasir', description: 'Untuk UMKM.', image: '/gambar/1-a.png' }, { title: '', description: '' }] }
  send(200, { status: 'completed', steps: [{ type: 'thought' }, { type: 'model_output', content: [{ type: 'text', text: JSON.stringify(draft) }] }] })
})
const apiKey = 'kunci-palsu-untuk-tes'

const freePort = async () => {
  for (let p = 4100; p < 4200; p++) {
    const ok = await new Promise<boolean>((resolve) => {
      const s = createServer().once('error', () => resolve(false)).listen(p, '127.0.0.1', () => s.close(() => resolve(true)))
    })
    if (ok) return p
  }
  throw new Error('no free port in 4100-4199')
}

before(async () => {
  if (!built) return
  dir = mkdtempSync(join(tmpdir(), 'rupa-test-'))
  await new Promise<void>(r => gemini.listen(0, '127.0.0.1', r))
  const port = await freePort()
  base = `http://127.0.0.1:${port}`
  server = spawn(process.execPath, [entry], {
    env: { ...process.env, PORT: String(port), HOST: '127.0.0.1', NUXT_DATA_DIR: dir, NUXT_SESSION_PASSWORD: randomBytes(32).toString('hex'), GEMINI_API_KEY: apiKey, GEMINI_BASE_URL: `http://127.0.0.1:${(gemini.address() as AddressInfo).port}` },
    stdio: 'ignore',
  })
  for (let i = 0; i < 100; i++) {
    if (await fetch(`${base}/api/saya`).then(() => true, () => false)) return
    await new Promise(r => setTimeout(r, 100))
  }
  throw new Error('server did not start')
})

after(async () => {
  gemini.close()
  // Windows keeps the database locked until the process is really gone.
  if (server && server.exitCode === null) await new Promise(r => server!.once('exit', r).kill())
  if (dir) rmSync(dir, { recursive: true, force: true, maxRetries: 5 })
})

type Res = { status: number, body: any, cookie: string }
async function call(path: string, opts: { method?: string, body?: unknown, cookie?: string, headers?: Record<string, string> } = {}): Promise<Res> {
  const raw = opts.body instanceof Uint8Array || opts.body instanceof ReadableStream
  const res = await fetch(base + path, {
    method: opts.method ?? 'GET',
    headers: { ...(raw ? {} : { 'content-type': 'application/json' }), ...(opts.cookie ? { cookie: opts.cookie } : {}), ...opts.headers },
    body: opts.body === undefined ? undefined : raw ? opts.body as BodyInit : JSON.stringify(opts.body),
    ...(opts.body instanceof ReadableStream ? { duplex: 'half' } : {}),
  } as RequestInit)
  const type = res.headers.get('content-type') ?? ''
  const body = type.includes('json') ? await res.json() : Buffer.from(await res.arrayBuffer())
  return { status: res.status, body, cookie: res.headers.getSetCookie().map(c => c.split(';')[0]).join('; ') }
}

const password = 'kata-sandi-panjang'
const signup = (email: string, name = 'Laras Wening') => call('/api/daftar', { method: 'POST', body: { email, password, name, rupa: 'pilin' } })

const t = (name: string, fn: () => Promise<void>) => test(name, { skip: !built && 'build missing' }, fn)

let a = ''
let b = ''

t('signup logs in and creates a portfolio from the draft', async () => {
  const res = await signup('Laras@Contoh.id')
  assert.equal(res.status, 200)
  a = res.cookie
  const me = await call('/api/saya', { cookie: a })
  assert.equal(me.status, 200)
  assert.equal(me.body.email, 'laras@contoh.id')
  assert.equal(me.body.slug, 'laras-wening')
  assert.equal(me.body.published, false)
  assert.equal(me.body.data.rupa, 'pilin')
})

t('duplicate email is refused', async () => {
  assert.equal((await signup('laras@contoh.id')).status, 409)
})

t('same name gets a different slug; reserved name too', async () => {
  const res = await signup('kedua@contoh.id')
  b = res.cookie
  const me = await call('/api/saya', { cookie: b })
  assert.notEqual(me.body.slug, 'laras-wening')
  assert.match(me.body.slug, /^laras-wening-[0-9a-f]{6}$/)
  const c = await signup('ketiga@contoh.id', 'Contoh')
  assert.match((await call('/api/saya', { cookie: c.cookie })).body.slug, /^contoh-[0-9a-f]{6}$/)
})

t('wrong password and unknown email give the same answer', async () => {
  const wrong = await call('/api/masuk', { method: 'POST', body: { email: 'laras@contoh.id', password: 'salah-sekali-ya' } })
  const unknown = await call('/api/masuk', { method: 'POST', body: { email: 'siapa@contoh.id', password: 'salah-sekali-ya' } })
  assert.equal(wrong.status, 401)
  assert.deepEqual([unknown.status, unknown.body.statusMessage], [401, wrong.body.statusMessage])
  const ok = await call('/api/masuk', { method: 'POST', body: { email: 'LARAS@contoh.id', password } })
  assert.equal(ok.status, 200)
  assert.ok(ok.cookie)
})

t('PUT without a session is refused', async () => {
  assert.equal((await call('/api/saya', { method: 'PUT', body: { slug: 'abc', published: false, data: {} } })).status, 401)
})

t('one user cannot take another user\'s slug', async () => {
  const res = await call('/api/saya', { method: 'PUT', cookie: b, body: { slug: 'laras-wening', published: false, data: { name: 'B' } } })
  assert.equal(res.status, 409)
  assert.equal((await call('/api/saya', { method: 'PUT', cookie: b, body: { slug: 'contoh', published: false, data: {} } })).status, 409)
  assert.equal((await call('/api/saya', { method: 'PUT', cookie: b, body: { slug: '-x', published: false, data: {} } })).status, 400)
})

t('page is 404 until published, publishing needs a name, unsafe links are stripped', async () => {
  assert.equal((await call('/api/p/laras-wening')).status, 404)
  const noName = await call('/api/saya', { method: 'PUT', cookie: a, body: { slug: 'laras-wening', published: true, data: { name: '' } } })
  assert.equal(noName.status, 400)
  const data = { name: 'Laras', links: [{ label: 'x', url: 'javascript:alert(1)' }, { label: 'web', url: 'laras.id' }] }
  const saved = await call('/api/saya', { method: 'PUT', cookie: a, body: { slug: 'laras-wening', published: true, data } })
  assert.equal(saved.status, 200)
  assert.deepEqual(saved.body.data.links, [{ label: 'web', url: 'https://laras.id/' }])
  const page = await call('/api/p/laras-wening')
  assert.equal(page.status, 200)
  assert.equal(page.body.name, 'Laras')
  assert.equal(page.body.email, '')
  assert.equal((await call('/api/p/contoh')).status, 200)
})

const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64')

t('uploads: svg and oversized are refused, png is served back', async () => {
  const svg = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>')
  assert.equal((await call('/api/gambar', { method: 'POST', cookie: a, body: svg, headers: { 'content-type': 'image/svg+xml' } })).status, 415)
  assert.equal((await call('/api/gambar', { method: 'POST', body: png })).status, 401)

  // Streamed without Content-Length, so the limit must hold while reading.
  const chunk = new Uint8Array(256 * 1024)
  let sent = 0
  const big = new ReadableStream({ pull(c) { sent++ < 16 ? c.enqueue(chunk) : c.close() } })
  assert.equal((await call('/api/gambar', { method: 'POST', cookie: a, body: big, headers: { 'content-type': 'image/png' } })).status, 413)

  const up = await call('/api/gambar', { method: 'POST', cookie: a, body: png, headers: { 'content-type': 'image/png' } })
  assert.equal(up.status, 200)
  assert.match(up.body.path, /^\/gambar\/\d+-[0-9a-f-]{36}\.png$/)
  const res = await fetch(base + up.body.path)
  assert.equal(res.status, 200)
  assert.equal(res.headers.get('content-type'), 'image/png')
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff')
  assert.deepEqual(Buffer.from(await res.arrayBuffer()), png)
  assert.equal((await fetch(`${base}/gambar/..%2Frupa.db`)).status, 404)
})

t('a story becomes an editable draft, and the key stays on the server', async () => {
  const susun = (cerita: string, cookie = a) => call('/api/susun', { method: 'POST', cookie, body: { cerita } })
  const story = 'Aku desainer, kemarin bikin aplikasi kasir buat UMKM'
  assert.equal((await susun(story, '')).status, 401)
  assert.equal((await susun('pendek')).status, 400)
  assert.equal((await susun('x'.repeat(6001))).status, 400)
  assert.equal(asked.length, 0)

  const before = (await call('/api/saya', { cookie: a })).body
  const ok = await susun(story)
  assert.equal(ok.status, 200)
  assert.deepEqual(ok.body, { role: 'Desainer', bio: 'x'.repeat(600), projects: [{ title: 'Aplikasi kasir', description: 'Untuk UMKM.' }] })
  assert.equal(asked[0]!.headers['x-goog-api-key'], apiKey)
  assert.equal(asked[0]!.body.input, story)
  assert.deepEqual((await call('/api/saya', { cookie: a })).body, before)

  const denied = await susun(`${story} KUNCI`)
  assert.equal(denied.status, 502)
  assert.ok(!JSON.stringify(denied.body).includes(apiKey))
  assert.match(denied.body.statusMessage, /API key/)
  assert.equal((await susun(`${story} KUOTA`)).status, 503)
  assert.equal((await susun(`${story} PUTUS`)).status, 502)
  assert.equal((await susun(story)).status, 200)
  assert.equal((await susun(story)).status, 429)
  assert.equal(asked.length, 5)
  assert.ok(!(await (await fetch(`${base}/cerita`, { headers: { cookie: a } })).text()).includes(apiKey))
})

t('cross-origin POST is refused', async () => {
  const evil = await call('/api/keluar', { method: 'POST', cookie: a, headers: { origin: 'https://jahat.example' } })
  assert.equal(evil.status, 403)
  const site = await call('/api/keluar', { method: 'POST', cookie: a, headers: { 'sec-fetch-site': 'cross-site' } })
  assert.equal(site.status, 403)
  assert.equal((await call('/api/saya', { cookie: a })).status, 200)
})

t('login is rate limited', async () => {
  let last = 0
  for (let i = 0; i < 11; i++)
    last = (await call('/api/masuk', { method: 'POST', body: { email: 'x@contoh.id', password: 'salah-sekali-ya' } })).status
  assert.equal(last, 429)
})

t('behind a local proxy each visitor has their own limit, and a made-up address does not help', async () => {
  const login = async (from: string) =>
    (await call('/api/masuk', { method: 'POST', headers: { 'x-forwarded-for': from }, body: { email: 'x@contoh.id', password: 'salah-sekali-ya' } })).status
  for (let i = 0; i < 10; i++) assert.equal(await login(`10.0.0.${i}, 203.0.113.7`), 401)
  assert.equal(await login('10.0.0.99, 203.0.113.7'), 429)
  assert.equal(await login('203.0.113.8'), 401)
})
