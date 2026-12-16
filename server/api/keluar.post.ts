export default defineEventHandler(async (event) => {
  await (await useAuthSession(event)).clear()
  return { ok: true }
})
