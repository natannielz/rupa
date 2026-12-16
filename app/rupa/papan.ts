import {
  AmbientLight, BackSide, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, ConeGeometry, CylinderGeometry, DirectionalLight, DoubleSide, Euler, ExtrudeGeometry, FrontSide, Group,
  MathUtils, Mesh, MeshStandardMaterial, PCFShadowMap, PMREMGenerator, PerspectiveCamera, PlaneGeometry, Quaternion, SRGBColorSpace, Scene, ShadowMaterial, Shape,
  TorusGeometry, TubeGeometry, Vector3, WebGLRenderer, type Material,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

// A clipboard whose top sheet flips over the clip to show the next one.
export interface Lembar { title: string, note: string, points?: string[], image?: string, ink: string, bg: string, /** The portrait sheet. */ potret?: boolean }

const { clamp, lerp, smoothstep } = MathUtils
const W = 2.84
const H = 3.75
const TOP = 1.95
const TEX = { w: 896, h: 1184 }
const FONT = '"Mona Sans Variable", sans-serif'

const loadImage = (src: string) => new Promise<HTMLImageElement>((done, fail) => {
  const img = new Image()
  img.onload = () => done(img)
  img.onerror = fail
  img.src = src
})
const rounded = (w: number, h: number, r: number) => {
  const s = new Shape()
  s.moveTo(-w / 2 + r, -h / 2)
  s.lineTo(w / 2 - r, -h / 2).quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r)
  s.lineTo(w / 2, h / 2 - r).quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2)
  s.lineTo(-w / 2 + r, h / 2).quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r)
  s.lineTo(-w / 2, -h / 2 + r).quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2)
  return s
}
const slab = (w: number, h: number, r: number, depth: number) =>
  new ExtrudeGeometry(rounded(w, h, r), { depth, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 3, curveSegments: 10 })

/** The check mark as offsets from the start of its row, and the point reached after `t` (0-1) of the stroke. */
const CENTANG = [[11, -14], [20, -4], [44, -36]] as const
function ujung(t: number): [number, number] {
  const [a, b] = t < 0.25 ? [CENTANG[0], CENTANG[1]] : [CENTANG[1], CENTANG[2]]
  const k = t < 0.25 ? t / 0.25 : (t - 0.25) / 0.75
  return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]
}
interface Baris { x: number, y: number }
function centang(canvas: HTMLCanvasElement, { x, y }: Baris, ink: string, t: number) {
  const c = canvas.getContext('2d')!
  const [ex, ey] = ujung(t)
  c.strokeStyle = ink
  c.lineWidth = 7
  c.beginPath()
  c.moveTo(x + CENTANG[0][0], y + CENTANG[0][1])
  if (t > 0.25) c.lineTo(x + CENTANG[1][0], y + CENTANG[1][1])
  c.lineTo(x + ex, y + ey)
  c.stroke()
}

/** Draws a sheet and returns where its check marks go; the pencil adds those later. */
async function draw(canvas: HTMLCanvasElement, s: Lembar) {
  const c = canvas.getContext('2d')!
  c.scale(canvas.width / TEX.w, canvas.height / TEX.h)
  await document.fonts.load(`700 80px ${FONT}`).catch(() => {})
  const img = s.image ? await loadImage(s.image).catch(() => undefined) : undefined
  c.fillStyle = '#fff'
  c.fillRect(0, 0, TEX.w, TEX.h)
  const box = { x: 56, y: 150, w: TEX.w - 112, h: s.potret ? 790 : 490 }
  c.save()
  c.beginPath()
  c.rect(box.x, box.y, box.w, box.h)
  c.clip()
  c.fillStyle = s.bg
  c.fillRect(box.x, box.y, box.w, box.h)
  if (img) {
    const k = Math.max(box.w / img.width, box.h / img.height)
    c.drawImage(img, box.x + (box.w - img.width * k) / 2, box.y + (box.h - img.height * k) / 2, img.width * k, img.height * k)
  }
  else if (s.potret) {
    // No photo yet: a plain head and shoulders, so the spot is clearly meant for one.
    const x = TEX.w / 2
    c.fillStyle = s.ink
    c.beginPath()
    c.arc(x, 460, 138, 0, 7)
    c.ellipse(x, 940, 290, 290, 0, 0, 7)
    c.fill()
    c.fillStyle = '#fff'
    c.font = `600 40px ${FONT}`
    c.textAlign = 'center'
    c.fillText('Foto menyusul', x, 890)
  }
  c.restore()
  c.textAlign = 'left'
  c.fillStyle = '#141b34'
  const size = s.potret ? 72 : 92
  c.font = `700 ${size}px ${FONT}`
  let line = ''
  let y = box.y + box.h + size + 26
  for (const word of s.title.split(' ')) {
    if (line && c.measureText(`${line} ${word}`).width > box.w) { c.fillText(line, box.x, y); y += size; line = word }
    else line = line ? `${line} ${word}` : word
  }
  c.fillText(line, box.x, y)
  c.font = `500 36px ${FONT}`
  c.fillText(s.note, box.x, y + 62, box.w)
  // The rest of a project sheet is a checklist.
  return (s.points ?? []).slice(0, 3).map((point, i): Baris => {
    const row = y + 148 + i * 66
    c.strokeStyle = s.ink
    c.lineWidth = 7
    c.strokeRect(box.x + 4, row - 30, 34, 34)
    c.font = `500 32px ${FONT}`
    c.fillText(point, box.x + 64, row, box.w - 64)
    return { x: box.x, y: row }
  })
}

/** `read` is called every frame: `page` is the sheet on top, fractions are mid-flip; `yaw` turns the board, `diam` stops what moves on its own. */
export function createPapan(canvas: HTMLCanvasElement, sheets: Lembar[], read: () => { page: number, yaw: number, diam: boolean }) {
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  // Phones get half-size textures, fewer bends, no shadows and 30 frames a second.
  const light = matchMedia('(max-width: 760px), (pointer: coarse)').matches
  const ROWS = light ? 14 : 28
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.shadowMap.enabled = !light
  renderer.shadowMap.type = PCFShadowMap
  const trash: { dispose(): void }[] = [renderer]
  const keep = <T extends { dispose(): void }>(x: T) => { trash.push(x); return x }

  const scene = new Scene()
  const pmrem = keep(new PMREMGenerator(renderer))
  const room = keep(new RoomEnvironment())
  scene.environment = keep(pmrem.fromScene(room, 0.04)).texture
  scene.environmentIntensity = 0.55
  const camera = new PerspectiveCamera(30, 1, 1, 60)
  camera.position.z = 14
  scene.add(new AmbientLight('#fff', 0.9))
  const sun = new DirectionalLight('#fff', 1.9)
  sun.position.set(-4, 6, 9)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.normalBias = 0.02
  sun.shadow.radius = 5
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 7, bottom: -6, near: 1, far: 26 })
  scene.add(sun)
  const ground = new Mesh(keep(new PlaneGeometry(40, 40)), keep(new ShadowMaterial({ opacity: 0.14 })))
  ground.position.z = -1.1
  ground.receiveShadow = true
  scene.add(ground)

  const group = new Group()
  scene.add(group)
  const add = (g: BufferGeometry, m: Material, x = 0, y = 0, z = 0) => {
    const mesh = new Mesh(g, m)
    trash.push(g)
    mesh.position.set(x, y, z)
    mesh.castShadow = mesh.receiveShadow = true
    group.add(mesh)
    return mesh
  }
  const board = keep(new MeshStandardMaterial({ color: '#2446e0', roughness: 0.42 }))
  const steel = keep(new MeshStandardMaterial({ color: '#b4bfd0', metalness: 1, roughness: 0.3 }))
  const wood = keep(new MeshStandardMaterial({ color: '#ffd649', roughness: 0.5 }))
  const pink = keep(new MeshStandardMaterial({ color: '#e2347c', roughness: 0.6 }))
  const bare = keep(new MeshStandardMaterial({ color: '#f3d9b4', roughness: 0.8 }))
  const lead = keep(new MeshStandardMaterial({ color: '#141b34', roughness: 0.4 }))

  add(slab(3.3, 4.6, 0.2, 0.08), board, 0, 0, -0.1)
  // The clip: base plate, sprung jaw, roller and the hanging ring.
  add(slab(1.5, 0.5, 0.08, 0.05), steel, 0, 2.12, 0.1)
  add(slab(1.7, 0.2, 0.08, 0.07), steel, 0, 1.86, 0.15)
  add(new CylinderGeometry(0.09, 0.09, 1.56, 24).rotateZ(Math.PI / 2), steel, 0, 2.2, 0.22)
  // Hinged at its lower edge, so it swings when a sheet goes over.
  const ring = add(new TorusGeometry(0.24, 0.045, 14, 40).translate(0, 0.2, 0), steel, 0, 2.3, 0.12)
  // A pencil hanging beside the board.
  const pencil = new Group()
  const stick = (g: BufferGeometry, m: Material, y: number) => {
    const mesh = new Mesh(keep(g), m)
    mesh.position.y = y
    mesh.castShadow = true
    pencil.add(mesh)
  }
  stick(new CylinderGeometry(0.085, 0.085, 2.3, 6), wood, 0)
  stick(new CylinderGeometry(0.088, 0.088, 0.14, 20), steel, 1.22)
  stick(new CylinderGeometry(0.08, 0.08, 0.18, 20), pink, 1.38)
  stick(new ConeGeometry(0.085, 0.3, 6).rotateX(Math.PI), bare, -1.3)
  stick(new ConeGeometry(0.03, 0.1, 6).rotateX(Math.PI), lead, -1.41)
  group.add(pencil)

  // Loose stationery around the board. The pins take the colour of the sheet on top.
  const pin = keep(new MeshStandardMaterial({ color: sheets[0]!.ink, roughness: 0.35 }))
  const note = keep(new MeshStandardMaterial({ color: '#f7bcd2', roughness: 0.8, side: DoubleSide }))
  const wire = keep(new TubeGeometry(new CatmullRomCurve3(
    ([[12, 18], [12, -22], [0, -34], [-12, -22], [-12, 24], [-3, 34], [6, 24], [6, -16], [0, -22], [-6, -16], [-6, 12]] as const).map(([x, y]) => new Vector3(x / 70, y / 70, 0)),
  ), 90, 0.024, 8))
  const sticky = new PlaneGeometry(0.62, 0.62, 1, 8)
  const curl = sticky.attributes.position!
  for (let i = 0; i < curl.count; i++) curl.setZ(i, (0.31 - curl.getY(i)) ** 2 * 0.45)
  sticky.computeVertexNormals()
  const benda = ([
    [[[wire, steel]], -2.15, 1.75, 0.3],
    [[[new CylinderGeometry(0.13, 0.16, 0.08, 24).translate(0, 0.2, 0), pin], [new CylinderGeometry(0.07, 0.09, 0.2, 20).translate(0, 0.08, 0), pin], [new CylinderGeometry(0.17, 0.17, 0.04, 24).translate(0, -0.04, 0), pin], [new ConeGeometry(0.02, 0.3, 8).rotateX(Math.PI).translate(0, -0.2, 0), steel]], -2.2, -0.55, 0.5],
    [[[sticky, note]], -2.05, -2.15, 0.2],
    [[[wire, board]], 2.1, -2.2, 0.4],
    [[[slab(0.5, 0.28, 0.06, 0.16), pink]], 2.05, 2.15, 0.2],
  ] as [[BufferGeometry, Material][], number, number, number][]).map(([parts, x, y, z], i) => {
    const g = new Group()
    for (const [geometry, material] of parts) {
      const mesh = new Mesh(keep(geometry), material)
      mesh.castShadow = true
      g.add(mesh)
    }
    g.rotation.set(0.4 + i, i * 1.7, i * 0.9)
    group.add(g)
    return { g, home: new Vector3(x, y, z) }
  })

  const back = keep(new MeshStandardMaterial({ color: '#f4f6f9', roughness: 0.9, side: BackSide }))
  const pages = sheets.map((s, i) => {
    const tex = Object.assign(document.createElement('canvas'), { width: TEX.w / (light ? 2 : 1), height: TEX.h / (light ? 2 : 1) })
    const map = keep(new CanvasTexture(tex))
    map.colorSpace = SRGBColorSpace
    map.anisotropy = 8
    const geometry = keep(new PlaneGeometry(W, H, 1, ROWS))
    const front = new Mesh(geometry, keep(new MeshStandardMaterial({ map, color: '#cfcfcf', roughness: 0.85, side: FrontSide, shadowSide: DoubleSide })))
    front.castShadow = front.receiveShadow = true
    group.add(front, new Mesh(geometry, back))
    const p = { geometry, rest: (sheets.length - i) * 0.008, shown: -1, tex, map, ink: s.ink, rows: [] as Baris[], /** Rows ticked so far, with a fraction for the one in progress. */ tulis: 0 }
    draw(tex, s).then((rows) => { p.rows = rows; map.needsUpdate = true })
    return p
  })
  /** A stroke takes the first part of each row's turn, moving to the next row the rest. */
  const GORES = 0.65
  const warna = new Color()
  const idle = new Vector3()
  const tip = new Vector3()
  const spin = new Quaternion()
  const miring = new Quaternion().setFromEuler(new Euler(0.5, 0, -0.55))
  /** From the middle of the pencil to its point, while writing. */
  const keUjung = new Vector3(0, -1.46, 0).applyQuaternion(miring)
  /** Bend one sheet: the part at the clip turns first, the loose end trails behind. */
  function bend(i: number, f: number) {
    const p = pages[i]!
    if (p.shown === f) return
    p.shown = f
    const over = smoothstep(f, 0.35, 1)
    let y = TOP + Math.sin(over * Math.PI) * 0.5
    let z = lerp(p.rest, -0.16 - i * 0.008, over)
    const pos = p.geometry.attributes.position!
    for (let r = 0; r <= ROWS; r++) {
      if (r) {
        const a = Math.PI * 2 * smoothstep(clamp(f * 1.2 - (r / ROWS) * 0.2, 0, 1), 0, 1)
        y -= (Math.cos(a) * H) / ROWS
        z += (Math.sin(a) * H) / ROWS
      }
      for (const c of [0, 1]) {
        pos.setY(r * 2 + c, y)
        pos.setZ(r * 2 + c, z)
      }
    }
    pos.needsUpdate = true
    p.geometry.computeVertexNormals()
    p.geometry.computeBoundingSphere()
  }

  const pointer = { x: 0, y: 0 }
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    pointer.x = (e.clientX / innerWidth) * 2 - 1
    pointer.y = (e.clientY / innerHeight) * 2 - 1
  }
  addEventListener('pointermove', onPointer, { passive: true })
  let fit = 1
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    renderer.setPixelRatio(Math.min(devicePixelRatio, light ? 1.5 : 2))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    const halfH = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z
    fit = Math.min((halfH * 0.84) / 2.6, (halfH * camera.aspect * 0.84) / 2.1)
  }
  const sizes = new ResizeObserver(resize)
  sizes.observe(canvas)
  resize()

  let frame = 0
  let last = 0
  let clock = 0
  /** Like `clock`, but stands still while the visitor has paused the page. */
  let jalan = 0
  let visible = true
  let turn = { x: 0, y: 0 }
  let page = 0
  let kerja = 0
  let sapuan = 0
  let ayun = 0
  let laju = 0
  function render(now: number) {
    frame = requestAnimationFrame(render)
    if (!visible) { last = 0; return }
    if (light && last && now - last < 30) return
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 0.016
    last = now
    clock += dt
    const calm = still.matches
    const want = read()
    const tadi = page
    page = calm ? Math.round(want.page) : lerp(page, want.page, 1 - Math.exp(-9 * dt))
    pages.forEach((_, i) => bend(i, i === pages.length - 1 ? 0 : clamp(Math.abs(page - want.page) < 0.001 ? want.page - i : page - i, 0, 1)))
    const ease = calm ? 1 : 1 - Math.exp(-4 * dt)
    turn = { x: lerp(turn.x, calm ? 0 : pointer.y * 0.14, ease), y: lerp(turn.y, want.yaw + (calm ? 0 : pointer.x * 0.3), ease) }
    const enter = calm ? 1 : 1 - (1 - clamp(clock / 1.5, 0, 1)) ** 4
    if (!want.diam) jalan += dt
    const sway = calm ? 0 : Math.sin(jalan * 0.8)
    group.scale.setScalar(fit)
    group.position.y = -0.1 * fit - (1 - enter) * 9 + sway * 0.05
    group.rotation.set(0.04 + turn.x + (1 - enter) * 0.9, turn.y + (1 - enter) * 2.4, -0.045 + sway * 0.012)

    // Once a sheet lies flat the pencil comes over and ticks its list, once per sheet.
    const atas = pages[Math.round(page)]!
    const sisa = atas.tulis < atas.rows.length
    if (calm && sisa) {
      atas.rows.forEach(r => centang(atas.tex, r, atas.ink, 1))
      atas.tulis = atas.rows.length
      atas.map.needsUpdate = true
    }
    const menulis = !calm && sisa && enter > 0.99 && Math.abs(page - Math.round(page)) < 0.03
    kerja = calm ? 0 : lerp(kerja, menulis ? 1 : 0, 1 - Math.exp(-7 * dt))
    if (menulis && kerja > 0.93) {
      const n = Math.floor(atas.tulis)
      atas.tulis = Math.min(n + 1, atas.tulis + dt * 2.1)
      centang(atas.tex, atas.rows[n]!, atas.ink, clamp((atas.tulis - n) / GORES, 0, 1))
      atas.map.needsUpdate = true
    }
    if (atas.rows.length) {
      const n = Math.min(Math.floor(atas.tulis), atas.rows.length - 1)
      const t = atas.tulis - n
      const a = atas.rows[n]!
      const b = atas.rows[n + 1] ?? a
      const [ux, uy] = ujung(clamp(t / GORES, 0, 1))
      const [vx, vy] = t > GORES ? ujung(0) : [ux, uy]
      const k = smoothstep(t, GORES, 1)
      const px = lerp(a.x + ux, b.x + vx, k)
      const py = lerp(a.y + uy, b.y + vy, k)
      tip.set((px / TEX.w - 0.5) * W, TOP - (py / TEX.h) * H, atas.rest + 0.02 + Math.sin(k * Math.PI) * 0.12)
    }
    idle.set(1.92, -0.25 + sway * 0.04, 0.12)
    pencil.position.lerpVectors(idle, tip.sub(keUjung), kerja)
    pencil.position.z += Math.sin(kerja * Math.PI) * 0.5
    pencil.quaternion.setFromEuler(new Euler(0, calm ? 0 : jalan * 0.5, 0.1)).slerp(miring, kerja)

    // A turning sheet pushes air: the ring swings and the loose things are blown outwards.
    const angin = calm ? 0 : (page - tadi) / dt
    laju += (angin * 9 - ayun * 70 - laju * 5) * dt
    ayun = clamp(ayun + laju * dt, -0.9, 0.9)
    ring.rotation.x = ayun
    sapuan = lerp(sapuan, Math.min(1, Math.abs(angin) / 2), 1 - Math.exp(-5 * dt))
    pin.color.lerp(warna.set(atas.ink), ease)
    benda.forEach(({ g, home }, i) => {
      const apung = calm ? 0 : Math.sin(jalan * (0.6 + i * 0.11) + i * 2)
      g.position.copy(home).multiplyScalar(1 + sapuan * 0.16)
      g.position.y += apung * 0.12
      const putar = calm ? 0 : dt * ((want.diam ? 0 : 0.35) + sapuan * 5)
      g.rotation.x += putar * 0.7
      g.rotation.y += putar
    })
    renderer.render(scene, camera)
  }
  const watcher = new IntersectionObserver(([e]) => { visible = e!.isIntersecting })
  watcher.observe(canvas)
  frame = requestAnimationFrame(render)
  return () => {
    cancelAnimationFrame(frame)
    removeEventListener('pointermove', onPointer)
    sizes.disconnect()
    watcher.disconnect()
    for (const x of trash.reverse()) x.dispose()
  }
}
