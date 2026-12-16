import {
  CanvasTexture, Color, DirectionalLight, DynamicDrawUsage, Group, HemisphereLight, InstancedBufferAttribute, InstancedMesh,
  MathUtils, Matrix4, MeshLambertMaterial, PCFShadowMap, PerspectiveCamera, PlaneGeometry, Quaternion, Raycaster, Scene, Vector2, Vector3,
  SRGBColorSpace, WebGLRenderer, DoubleSide,
} from 'three'
import { COLS, COUNT, DRUM, ROWS, SHEET_H, SHEET_W, blend, isWall, poses, rand, type Pose, type ShapeName } from './shapes'

export interface View {
  shape: ShapeName
  ink: string
  /** Page colour; null keeps the canvas transparent. */
  bg: string | null
  x: number
  y: number
  fill: number
  radius: number
  tilt: number
  spin: number
  /** Resting angle for shapes that face the visitor. */
  yaw?: number
  /** What the fronts carry: the works, one web page, or the visitor's name. Blank paper when left out. */
  print?: 'karya' | 'halaman' | 'nama'
}
export interface StageState { from: View, to: View, t: number, text?: string, art?: string[], page?: { image: string, title: string } }

const INTRO_SECONDS = 2.2
const { lerp, clamp, smoothstep } = MathUtils
const ATLAS = { cols: 4, rows: 3, w: 256, h: 358 }
const loadImage = (src: string) => new Promise<HTMLImageElement>((done, fail) => {
  const img = new Image()
  img.onload = () => done(img)
  img.onerror = fail
  img.src = src
})

/** Runs the paper object on a canvas. `read` is called every frame, so callers just change their own state. */
export function createStage(canvas: HTMLCanvasElement, read: () => StageState) {
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  renderer.setClearAlpha(0)

  const scene = new Scene()
  const camera = new PerspectiveCamera(28, 1, 1, 60)
  camera.position.z = 20
  scene.add(new HemisphereLight('#ffffff', '#c3cde2', 2.45))
  const sun = new DirectionalLight('#ffffff', 0.95)
  sun.position.set(-5, 9, 9)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.normalBias = 0.03
  sun.shadow.radius = 3
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 })
  scene.add(sun)

  const textCanvas = document.createElement('canvas')
  textCanvas.width = 2048
  textCanvas.height = 1024
  const texture = new CanvasTexture(textCanvas)
  texture.anisotropy = 4
  const canvasTexture = (w: number, h: number) => {
    const c = Object.assign(document.createElement('canvas'), { width: w, height: h })
    const t = new CanvasTexture(c)
    t.colorSpace = SRGBColorSpace
    t.anisotropy = 8
    return { ctx: c.getContext('2d')!, t }
  }
  const atlas = canvasTexture(ATLAS.cols * ATLAS.w, ATLAS.rows * ATLAS.h)
  const page = canvasTexture(2048, 1024)
  const uniforms = {
    uArt: { value: atlas.t }, uArtCount: { value: 0 }, uArtShow: { value: 0 }, uPage: { value: page.t }, uSwap: { value: 0 },
    uInk: { value: new Color() }, uText: { value: texture }, uReveal: { value: 0 }, uBend: { value: 0.3 },
  }

  const geometry = new PlaneGeometry(SHEET_W, SHEET_H, 4, 1)
  const cells = new Float32Array(COUNT * 2)
  for (let i = 0; i < COUNT; i++) cells.set([i % COLS, ROWS - 1 - Math.floor(i / COLS)], i * 2)
  geometry.setAttribute('aCell', new InstancedBufferAttribute(cells, 2))
  // Shifted per drum ring, so the same work never sits right above itself.
  const works = Float32Array.from({ length: COUNT }, (_, i) => i + Math.floor(i / DRUM) * 3)
  geometry.setAttribute('aWork', new InstancedBufferAttribute(works, 1))

  const material = new MeshLambertMaterial({ side: DoubleSide })
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = `attribute vec2 aCell; attribute float aWork; uniform float uBend; uniform float uArtCount; varying vec2 vPage; varying vec2 vArt; varying float vCol;\n${shader.vertexShader}`
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal = normalize(vec3(-2.0 * uBend * position.x, 0.0, 1.0));')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\ntransformed.z += uBend * position.x * position.x;\nvPage = (aCell + uv) / vec2(${COLS}.0, ${ROWS}.0);
        vCol = aCell.x / ${COLS}.0;
        float tile = mod(aWork, max(uArtCount, 1.0));
        vArt = vec2((mod(tile, ${ATLAS.cols}.0) + uv.x) / ${ATLAS.cols}.0, 1.0 - (floor(tile / ${ATLAS.cols}.0) + 1.0 - uv.y) / ${ATLAS.rows}.0);`)
    shader.fragmentShader = `uniform vec3 uInk; uniform sampler2D uText; uniform sampler2D uArt; uniform sampler2D uPage; uniform float uArtCount; uniform float uArtShow; uniform float uSwap; uniform float uReveal; varying vec2 vPage; varying vec2 vArt; varying float vCol;\n${shader.fragmentShader}`
      .replace('#include <color_fragment>', `#include <color_fragment>
        if (gl_FrontFacing) {
          vec3 front = mix(diffuseColor.rgb, texture2D(uArt, vArt).rgb, uArtShow * step(0.5, uArtCount));
          vec3 named = mix(diffuseColor.rgb, uInk, texture2D(uText, vPage).r);
          vec3 wall = mix(texture2D(uPage, vPage).rgb, named, step(0.5, clamp(uSwap * 1.6 - vCol * 0.6, 0.0, 1.0)));
          diffuseColor.rgb = mix(front, wall, uReveal);
        } else diffuseColor.rgb = uInk;`)
  }
  const mesh = new InstancedMesh(geometry, material, COUNT)
  mesh.instanceMatrix.setUsage(DynamicDrawUsage)
  mesh.frustumCulled = false
  mesh.castShadow = mesh.receiveShadow = true
  const group = new Group()
  group.add(mesh)
  scene.add(group)

  const current: Pose[] = poses('tumpuk').map(p => ({ pos: p.pos.clone(), quat: p.quat.clone() }))
  const target: Pose = { pos: new Vector3(), quat: new Quaternion() }
  const turn = new Quaternion()
  const matrix = new Matrix4()
  const one = new Vector3(1, 1, 1)
  const X = new Vector3(1, 0, 0)
  const Y = new Vector3(0, 1, 0)
  const bg = new Color()
  const tmp = new Color()
  const ray = new Raycaster()
  const near = new Vector3()
  const pointer = new Vector2(9, 9)
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    const r = canvas.getBoundingClientRect()
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2)
  }
  addEventListener('pointermove', onPointer, { passive: true })

  let halfW = 1
  let halfH = 1
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    halfH = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z
    halfW = halfH * camera.aspect
  }
  const sizes = new ResizeObserver(resize)
  sizes.observe(canvas)
  resize()

  /** Turn a view into scale and offset for the current viewport. */
  function place(v: View) {
    const tall = halfW < halfH * 0.95
    let room = tall ? Math.min(halfW, halfH * 0.5) : Math.min(halfH, halfW * 0.55)
    if (v.shape === 'dinding') room = tall ? halfW : Math.min(halfW, halfH * 1.2)
    else if (v.shape === 'layar') room = tall ? halfW : Math.min(halfH * 1.3, halfW * 0.52)
    else if (v.shape === 'tercecer') room = Math.max(halfW, halfH) / 1.5
    else if (v.x === 0 && v.y === 0) room = Math.min(halfW, halfH)
    const wall = v.shape === 'dinding'
    return { scale: (room * v.fill) / v.radius, x: tall || wall ? 0 : v.x * halfW, y: tall || wall ? v.y * halfH : 0 }
  }

  let shownArt = ''
  function drawArt(list: string[]) {
    const srcs = list.slice(0, ATLAS.cols * ATLAS.rows)
    const key = srcs.join()
    if (key === shownArt) return
    shownArt = key
    if (!srcs.length) uniforms.uArtCount.value = 0
    Promise.allSettled(srcs.map(loadImage)).then((all) => {
      if (key !== shownArt) return
      const imgs = all.flatMap(r => (r.status === 'fulfilled' ? [r.value] : []))
      imgs.forEach((img, i) => {
        const s = Math.max(ATLAS.w / img.width, ATLAS.h / img.height)
        const sw = ATLAS.w / s
        const sh = ATLAS.h / s
        atlas.ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh,
          (i % ATLAS.cols) * ATLAS.w, Math.floor(i / ATLAS.cols) * ATLAS.h, ATLAS.w, ATLAS.h)
      })
      atlas.t.needsUpdate = true
      uniforms.uArtCount.value = imgs.length
    })
  }

  let shownPage = ''
  function drawPage({ image, title }: { image: string, title: string }) {
    if (shownPage === image) return
    shownPage = image
    Promise.all([loadImage(image), document.fonts.load('600 30px "Mona Sans Variable"')]).then(([img]) => {
      const c = page.ctx
      c.fillStyle = '#fff'
      c.fillRect(0, 0, 2048, 1024)
      c.drawImage(img, 0, 72, 2048, (img.height / img.width) * 2048)
      c.fillStyle = '#141b34'
      c.fillRect(0, 0, 2048, 72)
      c.fillStyle = '#fff'
      for (const x of [40, 76, 112]) { c.beginPath(); c.arc(x, 36, 10, 0, 7); c.fill() }
      c.font = '600 30px "Mona Sans Variable", sans-serif'
      c.textAlign = 'center'
      c.fillText(title, 1024, 47)
      page.t.needsUpdate = true
    }).catch(() => {})
  }

  let shownText: string | undefined
  let flipAt = -9
  function drawText(text: string) {
    const c = textCanvas.getContext('2d')!
    c.fillStyle = '#000'
    c.fillRect(0, 0, 2048, 1024)
    c.fillStyle = '#fff'
    c.textAlign = 'center'
    c.textBaseline = 'alphabetic'
    const font = (px: number) => `800 expanded ${px}px "Mona Sans Variable", sans-serif`
    // One line, or two when a long name has a space to break at.
    const words = text.split(/\s+/)
    const cut = Math.ceil(words.length / 2)
    const lines = text.length > 9 && words.length > 1 ? [words.slice(0, cut).join(' '), words.slice(cut).join(' ')] : [text]
    c.font = font(100)
    const widest = Math.max(...lines.map(l => c.measureText(l).width), 1)
    const px = Math.min((1840 / widest) * 100, lines.length > 1 ? 480 : 820)
    c.font = font(px)
    lines.forEach((l, i) => c.fillText(l, 1024, 512 + px * 0.36 + (i - (lines.length - 1) / 2) * px * 0.98))
    texture.needsUpdate = true
  }

  let angle = 0.5
  let clock = 0
  let last = 0
  let frame = 0
  let visible = true
  const cam = { scale: 0, x: 0, y: 0, tilt: 0 }

  function render(now: number) {
    frame = requestAnimationFrame(render)
    if (!visible) { last = 0; return }
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 0.016
    last = now
    clock += dt
    const calm = still.matches
    const { from, to, t, text, art, page: web } = read()
    if (art) drawArt(art)
    if (web) drawPage(web)
    const k = smoothstep(t, 0, 1)
    const ease = calm ? 1 : 1 - Math.exp(-6 * dt)

    const a = place(from)
    const b = place(to)
    const first = cam.scale === 0
    const follow = first ? 1 : ease
    cam.scale = lerp(cam.scale, lerp(a.scale, b.scale, k), follow)
    cam.x = lerp(cam.x, lerp(a.x, b.x, k), follow)
    cam.y = lerp(cam.y, lerp(a.y, b.y, k), follow)
    cam.tilt = lerp(cam.tilt, lerp(from.tilt, to.tilt, k), follow)

    // The wall only reads from the front, so the spin settles on a full turn as it forms.
    const wall = (isWall(from.shape) ? 1 - k : 0) + (isWall(to.shape) ? k : 0)
    const printed = (what: View['print']) => (from.print === what ? 1 - k : 0) + (to.print === what ? k : 0)
    const swap = printed('nama')
    if (!calm) angle += lerp(from.spin, to.spin, k) * dt
    const yaw = lerp(from.yaw ?? 0, to.yaw ?? 0, k)
    const full = Math.round((angle - yaw) / (Math.PI * 2)) * Math.PI * 2 + yaw
    angle = lerp(angle, full, calm ? wall : 1 - Math.exp(-7 * wall * dt))
    group.position.set(cam.x, cam.y, 0)
    group.scale.setScalar(cam.scale)
    group.rotation.set(cam.tilt, angle, 0)
    group.updateMatrixWorld()

    uniforms.uInk.value.set(from.ink).lerp(tmp.set(to.ink), k)
    uniforms.uArtShow.value = printed('karya')
    uniforms.uSwap.value = swap
    uniforms.uReveal.value = smoothstep(wall, 0.45, 0.95)
    uniforms.uBend.value = 0.3 * (1 - wall)
    if (from.bg && to.bg) renderer.setClearColor(bg.set(from.bg).lerp(tmp.set(to.bg), k), 1)

    if (text !== undefined && text !== shownText) {
      if (shownText !== undefined) flipAt = clock
      shownText = text
      drawText(text)
    }

    ray.setFromCamera(pointer, camera)
    ray.ray.applyMatrix4(matrix.copy(group.matrixWorld).invert())
    const intro = calm ? 1 : clock / INTRO_SECONDS
    for (let i = 0; i < COUNT; i++) {
      blend(from.shape, to.shape, t, i, target)
      if (intro < 1.5) {
        const open = smoothstep(clamp(intro * 1.5 - 0.15 - (1 - i / COUNT) * 0.5, 0, 1), 0, 1)
        const pile = poses('tumpuk')[i]!
        target.pos.lerp(pile.pos, 1 - open)
        target.quat.slerp(pile.quat, 1 - open)
      }
      if (!calm) {
        ray.ray.closestPointToPoint(target.pos, near)
        const lift = Math.exp(-near.distanceToSquared(target.pos) * 2.6)
        if (lift > 0.02) {
          // Push towards the visitor and open the sheet so its ink side shows.
          target.pos.addScaledVector(ray.ray.direction, -0.55 * lift)
          target.quat.multiply(turn.setFromAxisAngle(X, lift * (wall > 0.5 ? 0.5 : 1.3)))
        }
        const flip = clamp((clock - flipAt) * 1.7 - ((i % COLS) / COLS) * 0.8, 0, 1)
        if (flip > 0 && flip < 1) target.quat.multiply(turn.setFromAxisAngle(Y, smoothstep(flip, 0, 1) * Math.PI * 2))
      }
      // Between two pictures each sheet turns over once; the shader swaps its print while its back is showing.
      const turnover = from.print === 'halaman' || to.print === 'halaman' ? clamp(swap * 1.6 - ((i % COLS) / COLS) * 0.6, 0, 1) : 0
      if (turnover > 0 && turnover < 1) target.quat.multiply(turn.setFromAxisAngle(Y, turnover * Math.PI * 2))
      const c = current[i]!
      const step = calm ? 1 : 1 - Math.exp(-(5 + rand(i, 11) * 6) * dt)
      c.pos.lerp(target.pos, step)
      c.quat.slerp(target.quat, step)
      mesh.setMatrixAt(i, matrix.compose(c.pos, c.quat, one))
    }
    mesh.instanceMatrix.needsUpdate = true
    renderer.render(scene, camera)
  }

  const watcher = new IntersectionObserver(([e]) => { visible = e!.isIntersecting })
  watcher.observe(canvas)
  // The name is drawn on a 2D canvas, which does not wait for web fonts by itself.
  document.fonts.load('800 expanded 100px "Mona Sans Variable"').then(() => shownText !== undefined && drawText(shownText))
  frame = requestAnimationFrame(render)

  return () => {
    cancelAnimationFrame(frame)
    removeEventListener('pointermove', onPointer)
    sizes.disconnect()
    watcher.disconnect()
    texture.dispose()
    atlas.t.dispose()
    page.t.dispose()
    geometry.dispose()
    material.dispose()
    mesh.dispose()
    renderer.dispose()
  }
}
