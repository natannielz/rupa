// Draws docs/storyboard.html from the same shapes and scenes the landing page uses.
import { writeFileSync } from 'node:fs'
import { Color, Euler, Matrix4, Quaternion, Vector3 } from 'three'
import { SCENES, type Scene } from '../app/rupa/scenes.ts'
import { COLS, COUNT, ROWS, SHEET_H, SHEET_W, blend, type ShapeName } from '../app/rupa/shapes.ts'

const W = 480
const H = 270
const LIGHT = new Vector3(-0.4, 0.8, 0.6).normalize()
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')

function frame(a: ShapeName, b: ShapeName, t: number, s: Scene, bg: string, ink: string, caption = '') {
  const view = new Matrix4().makeRotationFromEuler(new Euler(s.tilt, s.yaw ?? (s.spin > 0 ? 0.5 : 0), 0))
  const dist = 14
  const wide = s.shape === 'dinding'
  const scale = (wide ? (W / 2) * s.fill / s.radius : (s.shape === 'layar' ? W / 4 : H / 2) * s.fill / s.radius) * dist
  const cx = W / 2 + s.x * (W / 2)
  const cy = wide ? H * 0.36 : (H / 2) * (1 - (s.rise ?? 0))
  const pose = { pos: new Vector3(), quat: new Quaternion() }
  const quads: { z: number, svg: string }[] = []
  for (let i = 0; i < COUNT; i++) {
    blend(a, b, t, i, pose)
    const pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) =>
      new Vector3(x! * SHEET_W / 2, y! * SHEET_H / 2, 0).applyQuaternion(pose.quat).add(pose.pos).applyMatrix4(view))
    const normal = new Vector3(0, 0, 1).applyQuaternion(pose.quat).transformDirection(view)
    const centre = pose.pos.clone().applyMatrix4(view)
    const front = normal.dot(new Vector3(0, 0, dist).sub(centre)) > 0
    const lit = 0.74 + 0.26 * Math.max(0, (front ? normal : normal.clone().negate()).dot(LIGHT))
    const fill = new Color(front ? '#ffffff' : ink).convertLinearToSRGB().multiplyScalar(lit).convertSRGBToLinear()
    const path = pts.map(p => `${(cx + p.x * scale / (dist - p.z)).toFixed(1)},${(cy - p.y * scale / (dist - p.z)).toFixed(1)}`).join(' ')
    quads.push({ z: centre.z, svg: `<polygon points="${path}" fill="#${fill.getHexString()}"/>` })
  }
  quads.sort((p, q) => p.z - q.z)
  const name = caption
    ? `<text x="${cx}" y="${cy + 17}" text-anchor="middle" font-size="50" font-weight="800" textLength="${W * 0.6}" lengthAdjust="spacingAndGlyphs" fill="${ink}">${caption}</text>`
    : ''
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Frame ${esc(s.title)}" style="background:${bg}">${quads.map(q => q.svg).join('')}${name}</svg>`
}

const mix = (a: string, b: string) => `#${new Color(a).lerp(new Color(b), 0.5).getHexString()}`

const rows = SCENES.map((s, i) => {
  const prev = SCENES[i - 1]
  const from = prev?.shape ?? 'tumpuk'
  const mid = { ...s, x: prev ? (prev.x + s.x) / 2 : s.x, rise: ((prev?.rise ?? s.rise ?? 0) + (s.rise ?? 0)) / 2, radius: prev ? (prev.radius + s.radius) / 2 : s.radius, shape: 'bola' as const }
  return `<section>
  <h2>Adegan ${i + 1}. ${esc(s.title)}</h2>
  <div class="frames">
    <figure>${frame(from, s.shape, 0.5, mid, prev ? mix(prev.bg, s.bg) : s.bg, prev ? mix(prev.ink, s.ink) : s.ink)}<figcaption>Perpindahan dari ${from} ke ${s.shape}</figcaption></figure>
    <figure>${frame(from, s.shape, 1, s, s.bg, s.ink, s.shape === 'dinding' ? 'NAMAMU' : '')}<figcaption>Posisi diam</figcaption></figure>
  </div>
  <dl>
    ${s.body && `<dt>Teks</dt><dd>${esc(s.body)}</dd>`}
    <dt>Gerak</dt><dd>${esc(s.motion)}</dd>
    <dt>Pemicu</dt><dd>${esc(s.trigger)}</dd>
    <dt>Warna</dt><dd><i style="background:${s.bg}"></i>latar ${s.bg} <i style="background:${s.ink}"></i>tinta ${s.ink}</dd>
  </dl>
</section>`
}).join('\n')

writeFileSync(new URL('../docs/storyboard.html', import.meta.url), `<!doctype html>
<html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Storyboard Rupa</title>
<style>
body{margin:0 auto;max-width:1060px;padding:48px 24px 96px;font:17px/1.55 "Mona Sans",system-ui,sans-serif;color:#141b34;background:#fff}
h1{font-size:44px;line-height:1.1;margin:0 0 16px}h2{font-size:24px;margin:0 0 16px}p{max-width:66ch}
section{margin-top:72px}.frames{display:grid;grid-template-columns:1fr 1fr;gap:16px}figure{margin:0}svg{display:block;width:100%}
figcaption{font-size:14px;margin-top:6px;color:#4c5570}dl{display:grid;grid-template-columns:80px 1fr;gap:6px 16px;max-width:76ch}
dt{font-weight:700}dd{margin:0}i{display:inline-block;width:14px;height:14px;margin:0 6px 0 0;vertical-align:-2px;border:1px solid #141b3433}i+i,dd i:nth-of-type(2){margin-left:14px}
@media(max-width:700px){.frames{grid-template-columns:1fr}}
</style>
<h1>Storyboard Rupa</h1>
<p>Portofolio berasal dari kata membawa dan lembaran. Objek 3D di halaman ini adalah ${COUNT} lembar kertas (${COLS} × ${ROWS}) yang sama dari awal sampai akhir. Tidak ada yang muncul atau hilang; lembarannya hanya menyusun ulang diri. Sisi belakang membawa warna tinta tiap adegan. Sisi depan digambar polos di sini; di situsnya sisi itu memuat foto karya, potongan halaman portofolio, atau nama pengunjung, sesuai catatan geraknya.</p>
<p>Aturan gerak: posisi mengikuti gulir dan bisa mundur. Tiap lembar berangkat sedikit berbeda waktunya supaya terasa seperti kertas, bukan satu benda kaku. Bila pengunjung meminta gerak dikurangi, lembaran langsung berada di posisi diam.</p>
${rows}
</html>
`)
console.log('docs/storyboard.html')
