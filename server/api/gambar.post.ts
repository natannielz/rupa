import { randomUUID } from 'node:crypto'
import { mkdir, readdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const MAX = 3 * 1024 * 1024
// shortcut: 200 files per user and nothing ever deletes old uploads; add cleanup of unreferenced files when disk use matters.
const MAX_FILES = 200

function imageType(b: Buffer) {
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]))) return 'png'
  if (b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF) return 'jpg'
  if (b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') return 'webp'
}

// Counts bytes as they arrive; past the limit the rest is drained unread so the 413 still reaches the client.
function readLimited(req: NodeJS.ReadableStream, max: number) {
  return new Promise<Buffer>((resolve, reject) => {
    const chunks: Buffer[] = []
    let size = 0
    const onData = (c: Buffer) => {
      size += c.length
      if (size <= max) return void chunks.push(c)
      req.removeListener('data', onData)
      req.resume()
      reject('big')
    }
    req.on('data', onData)
    req.on('end', () => resolve(Buffer.concat(chunks)))
    req.on('error', reject)
  })
}

export default defineEventHandler(async (event) => {
  const userId = await requireUserId(event)
  const tooBig = () => fail(413, 'Gambarnya terlalu besar. Pakai gambar di bawah 3 MB.')
  if (Number(getRequestHeader(event, 'content-length')) > MAX) throw tooBig()

  const body = await readLimited(event.node.req, MAX).catch((e) => { throw e === 'big' ? tooBig() : e })
  const ext = imageType(body)
  if (!ext) throw fail(415, 'Format gambar ini belum didukung. Pakai JPG, PNG, atau WebP.')

  const dir = join(dataDir(), 'gambar')
  await mkdir(dir, { recursive: true })
  if ((await readdir(dir)).filter(f => f.startsWith(`${userId}-`)).length >= MAX_FILES)
    throw fail(409, 'Kamu sudah mengunggah terlalu banyak gambar. Pakai ulang gambar yang ada, ya.')
  const file = `${userId}-${randomUUID()}.${ext}`
  await writeFile(join(dir, file), body)
  return { path: `/gambar/${file}` }
})
