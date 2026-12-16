import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import type { Anggota } from '../shared/portfolio.ts'
import { alamatPesan, alamatProyek, bacaRepo, cekPesan, saringProyek, saringRepo } from '../shared/portfolio.ts'

const dir = join(import.meta.dirname, '../app/anggota')
const semua: Anggota[] = await Promise.all(readdirSync(dir).map(async f => (await import(`../app/anggota/${f}`)).default))
const proyek = semua.flatMap(a => a.projects)

test('showcase punya minimal 3 proyek dan alamatnya tidak bentrok', () => {
  assert.ok(proyek.length >= 3)
  assert.equal(new Set(proyek.map(alamatProyek)).size, proyek.length)
})

test('cari dan kategori bekerja bersama', () => {
  assert.equal(saringProyek(proyek, '', '').length, proyek.length)
  assert.deepEqual(saringProyek(proyek, 'LARAVEL', 'Sosial').map(p => p.title), ['BagiPangan'])
  assert.deepEqual(saringProyek(proyek, 'tidak-ada-yang-begini', ''), [])
})

test('repo GitHub: fork, nama berisi NIM, dan yang tidak dipilih tidak tampil', () => {
  const r = (name: string, fork = false) => ({ name, fork, description: null, language: 'Vue', stargazers_count: 0, html_url: `https://github.com/a/${name}`, pushed_at: '2026-01-01T00:00:00Z' })
  const data = [r('rupa'), r('tiruan', true), r('Modul-4_123456789012'), r('lain')]
  assert.deepEqual(bacaRepo(data).map(x => x.name), ['rupa', 'lain'])
  assert.deepEqual(bacaRepo(data, ['rupa']).map(x => x.name), ['rupa'])
  assert.equal(saringRepo(bacaRepo(data), 'vue rupa').length, 1)
  assert.throws(() => bacaRepo({ message: 'Not Found' }), TypeError)
})

test('form kontak menolak isian kosong dan mengamankan karakter khusus di alamat', () => {
  assert.deepEqual(Object.keys(cekPesan({ kepada: 'Tim Rupa', nama: ' ', isi: 'halo' })), ['nama', 'isi'])
  const url = new URL(alamatPesan({ kepada: 'Tim Rupa', nama: 'Budi & Ani', isi: 'Halo, #1 & salam kenal?' }))
  assert.equal(url.searchParams.get('title'), 'Pesan untuk Tim Rupa dari Budi & Ani')
  assert.equal(url.searchParams.get('body'), 'Halo, #1 & salam kenal?')
})
