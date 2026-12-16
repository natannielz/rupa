export default defineEventHandler(async (event) => {
  rateLimit(event, 'masuk')
  const body = await readBody<Record<string, unknown>>(event).catch(() => null) ?? {}
  const email = validEmail(body.email)
  const password = typeof body.password === 'string' ? body.password.slice(0, PASSWORD.max) : ''
  const user = email
    ? useDb().prepare('SELECT id, password_hash FROM users WHERE email = ?').get(email) as { id: number, password_hash: string } | undefined
    : undefined
  // Same work and same message whether the email exists or not.
  if (!await verifyPassword(password, user?.password_hash) || !user)
    throw fail(401, 'Email atau kata sandi salah. Cek lagi, lalu coba sekali lagi.')
  await (await useAuthSession(event)).update({ userId: user.id })
  return { ok: true }
})
