import { parsePortfolio, slugify } from '#shared/portfolio'

export default defineEventHandler(async (event) => {
  rateLimit(event, 'daftar')
  const body = await readBody<Record<string, unknown>>(event).catch(() => null) ?? {}
  const email = validEmail(body.email)
  if (!email) throw fail(400, 'Alamat email belum benar. Cek lagi, ya.')
  const password = typeof body.password === 'string' ? body.password : ''
  if (password.length < PASSWORD.min || password.length > PASSWORD.max)
    throw fail(400, `Kata sandi perlu ${PASSWORD.min} sampai ${PASSWORD.max} karakter.`)

  const data = parsePortfolio({ name: body.name, rupa: body.rupa })
  const hash = await hashPassword(password)
  const taken = () => fail(409, 'Email ini sudah terdaftar. Masuk saja dengan email itu.')
  let userId: number
  try {
    userId = transaction(() => {
      const db = useDb()
      if (db.prepare('SELECT 1 FROM users WHERE email = ?').get(email)) throw taken()
      const id = Number(db.prepare('INSERT INTO users (email, password_hash) VALUES (?, ?)').run(email, hash).lastInsertRowid)
      db.prepare('INSERT INTO portfolios (user_id, slug, data) VALUES (?, ?, ?)').run(id, uniqueSlug(slugify(data.name)), JSON.stringify(data))
      return id
    })
  }
  catch (e) {
    throw isUniqueError(e) ? taken() : e
  }
  await (await useAuthSession(event)).update({ userId })
  return { ok: true }
})
