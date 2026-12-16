import assert from 'node:assert/strict'
import { test } from 'node:test'
import { SLUG, cleanUrl, parsePortfolio, saran, slugify, stepsDone } from '../shared/portfolio.ts'

test('garbage input becomes an empty, valid portfolio', () => {
  for (const bad of [null, 'x', 3, [], { projects: 'x', links: [null], warna: 'toString', rupa: 'kubus' }]) {
    const p = parsePortfolio(bad)
    assert.equal(p.rupa, 'bola')
    assert.equal(p.warna, 'kobalt')
    assert.deepEqual(p.projects, [])
    assert.deepEqual(p.links, [])
  }
})

test('only web links survive', () => {
  assert.equal(cleanUrl('javascript:alert(1)'), '')
  assert.equal(cleanUrl('data:text/html,x'), '')
  assert.equal(cleanUrl('contoh.com/a'), 'https://contoh.com/a')
})

test('images must come from our own folders', () => {
  const image = (src: string) => parsePortfolio({ projects: [{ image: src }] }).projects[0]!.image
  assert.equal(image('/gambar/1-abc.webp'), '/gambar/1-abc.webp')
  assert.equal(image('https://jahat.example/x.png'), '')
  assert.equal(image('/gambar/../rahasia.png'), '')
})

test('slugify yields valid addresses', () => {
  assert.equal(slugify('  Áyu  Pratiwi! '), 'ayu-pratiwi')
  assert.match(slugify('Laras Wening'), SLUG)
  assert.doesNotMatch('-ab', SLUG)
})

test('steps are only done when their content is really there', () => {
  const p = parsePortfolio({ name: 'Ayu', role: 'Penulis', projects: [{ title: 'Buku' }] })
  assert.deepEqual(stepsDone(p, false), { profil: false, proyek: false, tampilan: false, terbit: false })
  const full = parsePortfolio({ ...p, bio: 'Halo', styled: true, projects: [{ title: 'Buku', image: '/gambar/1-a.webp' }] })
  assert.deepEqual(stepsDone(full, true), { profil: true, proyek: true, tampilan: true, terbit: true })
})

test('suggestions point at missing contact, images and stories, and stop when all are there', () => {
  const d = parsePortfolio({ projects: [{ title: 'Kursi', image: '/contoh/bangku.webp' }, { description: 'Cerita' }] })
  assert.deepEqual(saran(d).map(s => s.langkah), ['profil', 'proyek', 'proyek'])
  assert.match(saran(d)[1]!.teks, /gambar untuk proyek tanpa judul/)
  assert.match(saran(d)[2]!.teks, /cerita singkat untuk "Kursi"/)
  assert.deepEqual(saran({ ...d, email: 'a@contoh.example', projects: [{ ...d.projects[0]!, description: 'Cerita' }] }), [])
})

test('3D stays on unless the owner turned it off, and the chosen shape is remembered', () => {
  assert.equal(parsePortfolio({ rupa: 'cincin' }).polos, false)
  const p = parsePortfolio({ rupa: 'cincin', polos: true })
  assert.deepEqual([p.polos, p.rupa], [true, 'cincin'])
})
