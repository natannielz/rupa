import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import type { Anggota } from '../shared/portfolio.ts'
import { RUPA, WARNA } from '../shared/portfolio.ts'

const root = join(import.meta.dirname, '..')
const files = readdirSync(join(root, 'app/anggota')).filter(f => f.endsWith('.ts') && !f.startsWith('_'))

// Messages are in Indonesian: members read them when their own file fails.
for (const file of files) {
  test(`data anggota ${file}`, async () => {
    const a: Anggota = (await import(`../app/anggota/${file}`)).default
    assert.match(file, /^[a-z0-9]+(-[a-z0-9]+)*\.ts$/, 'nama file hanya huruf kecil, angka, dan tanda hubung')
    for (const k of ['name', 'role', 'bio'] as const) assert.ok(a[k].trim(), `${k} belum diisi`)
    assert.ok(RUPA.includes(a.rupa), `rupa "${a.rupa}" tidak dikenal`)
    assert.ok(Object.hasOwn(WARNA, a.warna), `warna "${a.warna}" tidak dikenal`)
    for (const p of a.projects) assert.ok(p.title.trim() && p.description.trim(), 'ada proyek tanpa judul atau penjelasan')
    for (const e of a.experience) assert.ok(e.role.trim() && e.period.trim(), 'ada pengalaman tanpa peran atau waktu')
    for (const src of [a.photo, ...a.projects.map(p => p.image)]) {
      if (src) assert.ok(src.startsWith('/anggota/') && existsSync(join(root, 'public', src)), `gambar ${src} tidak ada di folder public`)
    }
    for (const l of a.links) assert.ok(l.label.trim(), 'ada tautan tanpa label')
    for (const url of [...a.links.map(l => l.url), ...a.projects.flatMap(p => p.url || [])]) {
      assert.match(url, /^https?:\/\/\S+$/, `tautan "${url}" harus diawali https://`)
    }
  })
}
