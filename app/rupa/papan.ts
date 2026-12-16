import {
  AmbientLight, BackSide, BufferGeometry, CanvasTexture, ConeGeometry, CylinderGeometry, DirectionalLight, DoubleSide, ExtrudeGeometry, FrontSide, Group,
  MathUtils, Mesh, MeshStandardMaterial, PCFShadowMap, PMREMGenerator, PerspectiveCamera, PlaneGeometry, SRGBColorSpace, Scene, ShadowMaterial, Shape,
  TorusGeometry, WebGLRenderer, type Material,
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
  // The rest of a project sheet is a ticked checklist.
  s.points?.slice(0, 3).forEach((point, i) => {
    const row = y + 148 + i * 66
    c.strokeStyle = s.ink
    c.lineWidth = 7
    c.strokeRect(box.x + 4, row - 30, 34, 34)
    c.beginPath()
    c.moveTo(box.x + 11, row - 14)
    c.lineTo(box.x + 20, row - 4)
    c.lineTo(box.x + 44, row - 36)
    c.stroke()
    c.font = `500 32px ${FONT}`
    c.fillText(point, box.x + 64, row, box.w - 64)
  })
}

/** `read` is called every frame: `page` is the sheet on top, fractions are mid-flip; `yaw` turns the board. */
export function createPapan(canvas: HTMLCanvasElement, sheets: Lembar[], read: () => { page: number, yaw: number }) {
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
  add(new TorusGeometry(0.24, 0.045, 14, 40), steel, 0, 2.5, 0.12)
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

  const back = keep(new MeshStandardMaterial({ color: '#f4f6f9', roughness: 0.9, side: BackSide }))
  const pages = sheets.map((s, i) => {
    const tex = Object.assign(document.createElement('canvas'), { width: TEX.w / (light ? 2 : 1), height: TEX.h / (light ? 2 : 1) })
    const map = keep(new CanvasTexture(tex))
    map.colorSpace = SRGBColorSpace
    map.anisotropy = 8
    draw(tex, s).then(() => { map.needsUpdate = true })
    const geometry = keep(new PlaneGeometry(W, H, 1, ROWS))
    const front = new Mesh(geometry, keep(new MeshStandardMaterial({ map, color: '#cfcfcf', roughness: 0.85, side: FrontSide, shadowSide: DoubleSide })))
    front.castShadow = front.receiveShadow = true
    group.add(front, new Mesh(geometry, back))
    return { geometry, rest: (sheets.length - i) * 0.008, shown: -1 }
  })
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
  let visible = true
  let turn = { x: 0, y: 0 }
  let page = 0
  function render(now: number) {
    frame = requestAnimationFrame(render)
    if (!visible) { last = 0; return }
    if (light && last && now - last < 30) return
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 0.016
    last = now
    clock += dt
    const calm = still.matches
    const want = read()
    page = calm ? Math.round(want.page) : lerp(page, want.page, 1 - Math.exp(-9 * dt))
    pages.forEach((_, i) => bend(i, i === pages.length - 1 ? 0 : clamp(Math.abs(page - want.page) < 0.001 ? want.page - i : page - i, 0, 1)))
    const ease = calm ? 1 : 1 - Math.exp(-4 * dt)
    turn = { x: lerp(turn.x, calm ? 0 : pointer.y * 0.14, ease), y: lerp(turn.y, want.yaw + (calm ? 0 : pointer.x * 0.3), ease) }
    const enter = calm ? 1 : 1 - (1 - clamp(clock / 1.5, 0, 1)) ** 4
    const sway = calm ? 0 : Math.sin(clock * 0.8)
    group.scale.setScalar(fit)
    group.position.y = -0.1 * fit - (1 - enter) * 9 + sway * 0.05
    group.rotation.set(0.04 + turn.x + (1 - enter) * 0.9, turn.y + (1 - enter) * 2.4, -0.045 + sway * 0.012)
    pencil.position.set(1.92, -0.25 + sway * 0.04, 0.12)
    pencil.rotation.set(0, clock * (calm ? 0 : 0.5), 0.1)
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
