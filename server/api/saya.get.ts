export default defineEventHandler(async event => readRecord(await requireUserId(event)))
