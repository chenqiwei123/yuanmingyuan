import * as T from 'three'

// 轻量水鸟层：只做湖面巡游、浮沉、转头和尾迹，不参与碰撞与寻路。
// 圆明园码头外湖面开阔，野鸭/鸳鸯比水下鱼群更易被反射水面呈现。
export function waterfowl(scene, {
  centerX = -38,
  centerZ = 47,
  radiusX = 15.5,
  radiusZ = 7.2,
  count = 6,
  waterY = -0.552,
} = {}) {
  const group = new T.Group()
  group.name = 'procedural-waterfowl'
  scene.add(group)

  const sphere = new T.SphereGeometry(1, 14, 9)
  const beakGeo = new T.ConeGeometry(0.035, 0.105, 8)
  const tailGeo = new T.ConeGeometry(0.075, 0.18, 7)
  const wakeGeo = new T.RingGeometry(0.16, 0.205, 32)
  const wakeMat = new T.MeshBasicMaterial({
    color: 0xd8f3ef,
    transparent: true,
    opacity: 0.22,
    side: T.DoubleSide,
    depthWrite: false,
  })

  const mat = color => new T.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0 })
  const materials = {
    drakeBody: mat(0x8d887b),
    drakeChest: mat(0x5b3827),
    drakeHead: mat(0x174f43),
    duckBody: mat(0x796149),
    duckWing: mat(0x5d4a38),
    beak: mat(0xd5a13a),
    darkBeak: mat(0x4a3828),
    eye: new T.MeshBasicMaterial({ color: 0x11100d }),
    tail: mat(0x3f3a32),
  }

  const birds = []

  function makeDuck(i) {
    const drake = i % 2 === 0
    const root = new T.Group()
    const visual = new T.Group()
    root.add(visual)

    const body = new T.Mesh(sphere, drake ? materials.drakeBody : materials.duckBody)
    body.scale.set(0.17, 0.115, 0.255)
    body.position.y = 0.055
    visual.add(body)

    const chest = new T.Mesh(sphere, drake ? materials.drakeChest : materials.duckWing)
    chest.scale.set(0.135, 0.12, 0.13)
    chest.position.set(0, 0.075, 0.17)
    visual.add(chest)

    for (const side of [-1, 1]) {
      const wing = new T.Mesh(sphere, drake ? materials.duckWing : materials.drakeBody)
      wing.scale.set(0.035, 0.07, 0.17)
      wing.position.set(side * 0.145, 0.065, -0.025)
      wing.rotation.z = side * 0.12
      visual.add(wing)
    }

    const tail = new T.Mesh(tailGeo, materials.tail)
    tail.rotation.x = -Math.PI / 2.35
    tail.position.set(0, 0.085, -0.245)
    visual.add(tail)

    const neck = new T.Mesh(sphere, drake ? materials.drakeHead : materials.duckWing)
    neck.scale.set(0.075, 0.115, 0.075)
    neck.position.set(0, 0.155, 0.175)
    visual.add(neck)

    const headPivot = new T.Group()
    headPivot.position.set(0, 0.235, 0.205)
    visual.add(headPivot)

    const head = new T.Mesh(sphere, drake ? materials.drakeHead : materials.duckBody)
    head.scale.set(0.087, 0.083, 0.092)
    headPivot.add(head)

    const beak = new T.Mesh(beakGeo, drake ? materials.beak : materials.darkBeak)
    beak.rotation.x = Math.PI / 2
    beak.position.set(0, -0.012, 0.095)
    headPivot.add(beak)

    for (const side of [-1, 1]) {
      const eye = new T.Mesh(sphere, materials.eye)
      eye.scale.setScalar(0.012)
      eye.position.set(side * 0.058, 0.018, 0.064)
      headPivot.add(eye)
    }

    const wakes = []
    for (let w = 0; w < 2; w++) {
      const ring = new T.Mesh(wakeGeo, wakeMat.clone())
      ring.rotation.x = -Math.PI / 2
      ring.position.set(0, 0.004 + w * 0.001, -0.18)
      ring.userData.phase = w * 0.52
      root.add(ring)
      wakes.push(ring)
    }

    const scale = 0.82 + (i % 3) * 0.08
    root.scale.setScalar(scale)
    group.add(root)

    const phase = i * 1.731 + Math.random() * 0.4
    const bird = {
      root,
      visual,
      headPivot,
      wakes,
      phase,
      angle: (i / count) * Math.PI * 2,
      speed: (i % 2 ? -1 : 1) * (0.105 + (i % 4) * 0.018),
      lastX: 0,
      lastZ: 0,
      initialized: false,
    }
    positionAt(bird, 0)
    bird.lastX = root.position.x
    bird.lastZ = root.position.z
    bird.initialized = true
    birds.push(bird)
    return bird
  }

  function positionAt(bird, t) {
    const a = bird.angle
    const wobbleX = 1.15 * Math.sin(a * 3 + bird.phase)
    const wobbleZ = 0.72 * Math.cos(a * 2 + bird.phase * 1.3)
    return {
      x: centerX + (radiusX + wobbleX) * Math.cos(a),
      z: centerZ + (radiusZ + wobbleZ) * Math.sin(a),
    }
  }

  for (let i = 0; i < count; i++) makeDuck(i)

  function update(t = 0, camera = null) {
    for (const bird of birds) {
      const dt = Math.min(0.05, update._lastTime == null ? 0.016 : Math.max(0, t - update._lastTime))
      bird.angle += bird.speed * dt
      const p = positionAt(bird, t)
      bird.root.position.set(p.x, waterY + Math.sin(t * 1.8 + bird.phase) * 0.012, p.z)

      const dx = p.x - bird.lastX
      const dz = p.z - bird.lastZ
      if (bird.initialized && dx * dx + dz * dz > 1e-8) {
        const targetYaw = Math.atan2(dx, dz)
        const current = bird.root.rotation.y
        const delta = Math.atan2(Math.sin(targetYaw - current), Math.cos(targetYaw - current))
        bird.root.rotation.y = current + delta * Math.min(1, dt * 5)
      }
      bird.lastX = p.x
      bird.lastZ = p.z

      bird.visual.rotation.z = Math.sin(t * 2.1 + bird.phase) * 0.025
      bird.visual.rotation.x = Math.sin(t * 1.55 + bird.phase * 0.7) * 0.018
      bird.headPivot.rotation.y = Math.sin(t * 0.72 + bird.phase) * 0.34
      bird.headPivot.rotation.x = Math.sin(t * 1.1 + bird.phase) * 0.05

      for (const ring of bird.wakes) {
        const q = (t * 0.42 + bird.phase * 0.13 + ring.userData.phase) % 1
        const s = 0.55 + q * 2.25
        ring.scale.setScalar(s)
        ring.material.opacity = (1 - q) * 0.20
      }

      if (camera) {
        const d = Math.hypot(camera.position.x - p.x, camera.position.z - p.z)
        bird.root.visible = d < 115
      }
    }
    update._lastTime = t
  }

  update._lastTime = null
  update.birds = birds
  return { group, update }
}
