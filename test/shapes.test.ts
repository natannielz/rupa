import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Quaternion, Vector3 } from 'three'
import { CLEARING, COUNT, blend, poses, type ShapeName } from '../app/rupa/shapes.ts'

const names: ShapeName[] = ['tumpuk', 'bola', 'tercecer', 'pilin', 'gelombang', 'cincin', 'galeri', 'layar', 'dinding']

test('every shape gives a finite pose with a unit rotation for each sheet', () => {
  for (const n of names) {
    assert.equal(poses(n).length, COUNT)
    for (const p of poses(n)) {
      assert.ok([...p.pos.toArray(), ...p.quat.toArray()].every(Number.isFinite), n)
      assert.ok(Math.abs(p.quat.length() - 1) < 1e-6, n)
    }
  }
})

test('blend starts exactly at one shape and ends exactly at the other', () => {
  const out = { pos: new Vector3(), quat: new Quaternion() }
  for (const i of [0, 57, COUNT - 1]) {
    assert.ok(blend('bola', 'pilin', 0, i, out).pos.distanceTo(poses('bola')[i]!.pos) < 1e-6)
    assert.ok(blend('bola', 'pilin', 1, i, out).pos.distanceTo(poses('pilin')[i]!.pos) < 1e-6)
  }
})

test('scattered sheets leave the middle of the screen free for the words', () => {
  const seen = poses('tercecer').map(({ pos }) => {
    const p = CLEARING.eye / (CLEARING.eye - pos.z)
    return Math.hypot((pos.x * p) / CLEARING.w, (pos.y * p) / CLEARING.h)
  })
  assert.ok(Math.min(...seen) > 0.8)
  assert.ok(seen.filter(r => r < 1).length < COUNT * 0.06)
})
