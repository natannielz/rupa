import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import type { Anggota } from '../shared/portfolio.ts'
import { KATEGORI, MASKOT, RUPA, WARNA } from '../shared/portfolio.ts'

const root = join(import.meta.dirname, '..')
const files = readdirSync(join(root, 'app/anggota')).filter(f => f.endsWith('.ts') && !f.startsWith('_'))

test('maskot punya gambar dan pemilik', () => {
  for (const nama of Object.keys(MASKOT)) {
    assert.ok(files.includes(`${nama}.ts`), `maskot ${nama} tidak punya anggota`)
    assert.ok(existsSync(join(root, `public/anggota/${nama}/maskot.webp`)), `maskot.webp untuk ${nama} belum ada`)
  }
})

// Messages are in Indonesian: members read them when their own file fails.
for (const file of files) {
  test(`data anggota ${file}`, async () => {
    const a: Anggota = (await import(`../app/anggota/${file}`)).default
    assert.match(file, /^[a-z0-9]+(-[a-z0-9]+)*\.ts$/, 'nama file hanya huruf kecil, angka, dan tanda hubung')
    assert.ok(a.name.trim(), 'name belum diisi')
    assert.ok(existsSync(join(root, 'app/desain', file.replace('.ts', '.vue'))), 'desain di app/desain belum ada')
    if (!a.draft) for (const k of ['role', 'bio'] as const) assert.ok(a[k].trim(), `${k} belum diisi`)
    assert.ok(a.konsep.trim() && a.skenario.pengunjung.trim() && a.skenario.tujuan.trim(), 'konsep atau skenario belum diisi')
    assert.ok(a.skenario.langkah.length >= 2 && a.skenario.langkah.every(l => l.trim()), 'skenario butuh minimal dua langkah')
    assert.ok(RUPA.includes(a.rupa), `rupa "${a.rupa}" tidak dikenal`)
    assert.ok(Object.hasOwn(WARNA, a.warna), `warna "${a.warna}" tidak dikenal`)
    for (const p of a.projects) assert.ok(p.title.trim() && p.description.trim(), 'ada proyek tanpa judul atau penjelasan')
    for (const p of a.projects) assert.ok(KATEGORI.includes(p.kategori), `kategori "${p.kategori}" tidak dikenal`)
    for (const e of a.experience) assert.ok(e.role.trim() && e.period.trim(), 'ada pengalaman tanpa peran atau waktu')
    for (const s of a.sertifikat ?? []) assert.ok(s.nama.trim() && s.penerbit.trim() && s.tahun.trim(), 'ada sertifikat tanpa nama, penerbit, atau tahun')
    for (const src of [a.photo, ...a.projects.flatMap(p => [p.image, ...(p.more ?? []).map(g => g.src)])]) {
      if (src) assert.ok(src.startsWith('/anggota/') && existsSync(join(root, 'public', src)), `gambar ${src} tidak ada di folder public`)
    }
    for (const l of a.links) assert.ok(l.label.trim(), 'ada tautan tanpa label')
    for (const url of [...a.links.map(l => l.url), ...a.projects.flatMap(p => [p.url, p.demo].filter(u => u !== undefined))]) {
      assert.match(url, /^https?:\/\/\S+$/, `tautan "${url}" harus diawali https://`)
    }
  })
}
