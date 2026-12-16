// Blocks state-changing requests made by other sites (CSRF), on top of the SameSite cookie.
export default defineEventHandler((event) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(event.method)) return
  const site = getRequestHeader(event, 'sec-fetch-site')
  const origin = getRequestHeader(event, 'origin')
  let ok = true
  if (site) ok = site === 'same-origin' || site === 'none'
  else if (origin) {
    try { ok = new URL(origin).host === getRequestHeader(event, 'host') }
    catch { ok = false }
  }
  if (!ok) throw createError({ statusCode: 403, statusMessage: 'Permintaan dari situs lain ditolak. Buka Rupa langsung, lalu coba lagi.' })
})
