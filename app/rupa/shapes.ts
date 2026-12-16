import { Euler, Matrix4, Quaternion, Vector3 } from 'three'

// Each shape is a pure function: sheet index -> pose. The storyboard script and the live scene share them.
export const COLS = 28
export const ROWS = 10
export const COUNT = COLS * ROWS
/** Sheets per ring of the gallery drum. */
export const DRUM = 40
export const SHEET_W = 0.5
export const SHEET_H = 0.7

export interface Pose { pos: Vector3, quat: Quaternion }
export type ShapeName = 'tumpuk' | 'bola' | 'tercecer' | 'pilin' | 'gelombang' | 'cincin' | 'galeri' | 'layar' | 'dinding'

/** Half-size of the empty middle of `tercecer`, and how far away the eye is, in shape units. */
export const CLEARING = { w: 3.7, h: 1.9, eye: 10.4 }

const GOLDEN = Math.PI * (3 - Math.sqrt(5))
const UP = new Vector3(0, 1, 0)
const m = new Matrix4()

// Deterministic noise so server script, tests and browser agree.
export const rand = (i: number, salt: number) => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453
  return x - Math.floor(x)
}

/** Orient a sheet so its front (+z) points along `dir`. */
function facing(dir: Vector3, up = UP) {
  return new Quaternion().setFromRotationMatrix(m.lookAt(dir, new Vector3(), up))
}

const shapes: Record<ShapeName, (i: number) => Pose> = {
  // A closed portfolio: every sheet in one neat pile.
  tumpuk: i => ({
    pos: new Vector3((rand(i, 1) - 0.5) * 0.06, (i / COUNT - 0.5) * 1.6, (rand(i, 2) - 0.5) * 0.06),
    quat: new Quaternion().setFromEuler(new Euler(-Math.PI / 2, 0, (rand(i, 3) - 0.5) * 0.12)),
  }),
  // Petals around a sphere, each tilted off the surface so the ink side shows.
  bola: (i) => {
    const y = 1 - (2 * (i + 0.5)) / COUNT
    const r = Math.sqrt(1 - y * y)
    const a = i * GOLDEN
    const n = new Vector3(Math.cos(a) * r, y, Math.sin(a) * r)
    const tilt = new Quaternion().setFromEuler(new Euler(0.95, 0, 0))
    return { pos: n.clone().multiplyScalar(2.15), quat: facing(n).multiply(tilt) }
  },
  // Drifting around an empty middle, where the words go. A few sheets pass in front of the edge of that clearing.
  tercecer: (i) => {
    const front = i % 19 === 0
    const a = i * GOLDEN
    const out = front ? 0.86 + rand(i, 4) * 0.2 : 1.08 + 1.5 * rand(i, 4) ** 1.3
    const z = front ? 0.5 + rand(i, 6) : rand(i, 6) * (out > 1.4 ? 9 : 6) - 7
    // Further sheets move outwards by the same factor perspective pulls them in.
    const spread = out * (1 - z / CLEARING.eye)
    return {
      pos: new Vector3(Math.cos(a) * CLEARING.w * spread, Math.sin(a) * CLEARING.h * spread, z),
      quat: new Quaternion().setFromEuler(new Euler((rand(i, 7) - 0.5) * 1.5, (rand(i, 8) - 0.5) * 1.7 + (i % 5 ? 0 : Math.PI), (rand(i, 9) - 0.5) * 1.2)),
    }
  },
  // Double helix staircase.
  pilin: (i) => {
    const t = Math.floor(i / 2) / (COUNT / 2)
    const a = t * Math.PI * 5 + (i % 2) * Math.PI
    const n = new Vector3(Math.cos(a), 0, Math.sin(a))
    const radius = 1.25 + 0.35 * Math.cos(t * Math.PI * 2)
    return {
      pos: n.clone().multiplyScalar(radius).setY((t - 0.5) * 6.2),
      quat: facing(n).multiply(new Quaternion().setFromEuler(new Euler(-1.1, 0.25, 0))),
    }
  },
  gelombang: (i) => {
    const c = i % COLS
    const r = Math.floor(i / COLS)
    const x = (c - (COLS - 1) / 2) * 0.235
    const z = (r - (ROWS - 1) / 2) * 0.56
    const phase = x * 1.5 + z * 0.75
    const slope = Math.atan(Math.cos(phase) * 1.2)
    return {
      pos: new Vector3(x, Math.sin(phase) * 0.8, z),
      quat: new Quaternion().setFromEuler(new Euler(0, 0, slope))
        .multiply(new Quaternion().setFromEuler(new Euler(-Math.PI / 2, 0.6, 0))),
    }
  },
  // Sheets fanned around a ring like the pages of a book opened all the way round.
  cincin: (i) => {
    const a = (i / COUNT) * Math.PI * 2
    const twist = a * 2
    const n = new Vector3(Math.cos(a), 0, Math.sin(a))
    const tangent = new Vector3(-Math.sin(a), 0, Math.cos(a))
    const side = n.clone().multiplyScalar(Math.cos(twist)).add(new Vector3(0, Math.sin(twist), 0))
    return { pos: n.clone().multiplyScalar(2.1).addScaledVector(side, 0.18), quat: facing(tangent, side) }
  },
  // A drum of upright sheets, every front fully visible: the shape that shows the actual work.
  galeri: (i) => {
    const r = Math.floor(i / DRUM)
    const a = ((i % DRUM) + (r % 2) / 2) * ((Math.PI * 2) / DRUM)
    const n = new Vector3(Math.sin(a), 0, Math.cos(a))
    return { pos: n.clone().multiplyScalar(3.56).setY((3 - r) * (SHEET_H + 0.07)), quat: facing(n) }
  },
  // A gently curved screen; the fronts line up into one web page.
  layar: (i) => {
    const flat = shapes.dinding(i)
    const a = flat.pos.x / 12
    return {
      pos: new Vector3(Math.sin(a) * 12, flat.pos.y, (1 - Math.cos(a)) * 12),
      quat: new Quaternion().setFromAxisAngle(UP, -a),
    }
  },
  // Flat wall: the fronts line up into one picture (the visitor's name).
  dinding: (i) => {
    const c = i % COLS
    const r = Math.floor(i / COLS)
    return {
      pos: new Vector3((c - (COLS - 1) / 2) * (SHEET_W + 0.015), ((ROWS - 1) / 2 - r) * (SHEET_H + 0.015), 0),
      quat: new Quaternion(),
    }
  },
}

/** Shapes whose fronts form one picture and must face the visitor. */
export const isWall = (s: ShapeName) => s === 'layar' || s === 'dinding'

const cache = new Map<ShapeName, Pose[]>()
export function poses(name: ShapeName): Pose[] {
  let p = cache.get(name)
  if (!p) cache.set(name, p = Array.from({ length: COUNT }, (_, i) => shapes[name](i)))
  return p
}

const smooth = (x: number) => x * x * (3 - 2 * x)
const clamp01 = (x: number) => Math.min(1, Math.max(0, x))

/** Blend sheet i between two shapes; sheets leave one after another instead of all at once. */
export function blend(a: ShapeName, b: ShapeName, t: number, i: number, out: Pose) {
  const pa = poses(a)[i]!
  const pb = poses(b)[i]!
  const k = smooth(clamp01(t * 1.6 - rand(i, 10) * 0.6))
  out.pos.lerpVectors(pa.pos, pb.pos, k)
  // Swing around the vertical axis mid-flight so paths curve.
  const swing = Math.sin(k * Math.PI) * 0.5
  const { x, z } = out.pos
  out.pos.x = x * Math.cos(swing) - z * Math.sin(swing)
  out.pos.z = x * Math.sin(swing) + z * Math.cos(swing)
  out.quat.slerpQuaternions(pa.quat, pb.quat, k)
  return out
}
