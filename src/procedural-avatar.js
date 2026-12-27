import * as T from 'three'

const compact = value => String(value || '').toLowerCase().replace(/mixamorig:|[\s\-_:]/g, '')

function findBone(bones, predicates) {
  for (const predicate of predicates) {
    const bone = bones.find(item => predicate(compact(item.name)))
    if (bone) return bone
  }
  return null
}

const isRight = n => n.includes('right') || n.includes('righthand') || /(^|[a-z])r($|[0-9])/.test(n)
const isLeft = n => n.includes('left') || n.includes('lefthand') || /(^|[a-z])l($|[0-9])/.test(n)
const notFinger = n => !/(index|middle|ring|pinky|thumb|finger)/.test(n)

export function createProceduralRig(model, options = {}) {
  const bones = []
  model.traverse(object => {
    if (object.isBone) bones.push(object)
  })

  const hip = findBone(bones, [n => n === 'hips' || n.includes('hips') || n === 'pelvis'])
  const spine = findBone(bones, [
    n => n.includes('spine2'), n => n.includes('spine004'), n => n.includes('spine1'),
    n => n.includes('spine002'), n => n.includes('spine')
  ])
  const head = findBone(bones, [n => n === 'head' || n.includes('head06') || n.includes('head')])
  const upperArmL = findBone(bones, [n => isLeft(n) && (n.includes('upperarm') || n.includes('leftarm') || n.endsWith('arm') || n.includes('arm09')) && !n.includes('forearm')])
  const upperArmR = findBone(bones, [n => isRight(n) && (n.includes('upperarm') || n.includes('rightarm') || n.endsWith('arm') || n.includes('arm17')) && !n.includes('forearm')])
  const foreArmL = findBone(bones, [n => isLeft(n) && (n.includes('forearm') || n.includes('lowerarm'))])
  const foreArmR = findBone(bones, [n => isRight(n) && (n.includes('forearm') || n.includes('lowerarm'))])
  const handL = findBone(bones, [n => isLeft(n) && notFinger(n) && (n.includes('hand') || n.endsWith('hand'))])
  const handR = findBone(bones, [n => isRight(n) && notFinger(n) && (n.includes('hand') || n.endsWith('hand'))])
  const thighL = findBone(bones, [n => isLeft(n) && (n.includes('upleg') || n.includes('thigh'))])
  const thighR = findBone(bones, [n => isRight(n) && (n.includes('upleg') || n.includes('thigh'))])
  const shinL = findBone(bones, [n => isLeft(n) && (n.includes('lowerleg') || n.includes('shin') || (n.includes('leg') && !n.includes('upleg') && !n.includes('toe')))])
  const shinR = findBone(bones, [n => isRight(n) && (n.includes('lowerleg') || n.includes('shin') || (n.includes('leg') && !n.includes('upleg') && !n.includes('toe')))])
  const footL = findBone(bones, [n => isLeft(n) && n.includes('foot') && !n.includes('toe')])
  const footR = findBone(bones, [n => isRight(n) && n.includes('foot') && !n.includes('toe')])

  const mapped = [hip, spine, head, upperArmL, upperArmR, foreArmL, foreArmR, handL, handR,
    thighL, thighR, shinL, shinR, footL, footR].filter(Boolean)
  const rest = new Map(mapped.map(bone => [bone, bone.quaternion.clone()]))
  const euler = new T.Euler(0, 0, 0, 'XYZ')
  const offsetQ = new T.Quaternion()
  const relaxQ = new T.Quaternion()
  const zAxis = new T.Vector3(0, 0, 1)
  const isMixamo = bones.some(bone => compact(bone.name).includes('mixamo'))
  const armRelax = options.armRelax ?? (isMixamo ? 1.05 : 0.34)
  const baseY = model.position.y

  // Rigify 与 Mixamo 的局部骨轴不一致：在静止姿态下实测哪根轴能把手臂向下放。
  model.updateMatrixWorld(true)
  const tmpA = new T.Vector3()
  const tmpB = new T.Vector3()
  const tmpDir = new T.Vector3()
  const tmpRestQ = new T.Quaternion()
  const tmpDeltaQ = new T.Quaternion()
  const tmpWorldQ = new T.Quaternion()
  function armSwingAxis(bone, child) {
    if (!bone || !child) return { axis: new T.Vector3(0, 0, 1), sign: 1 }
    bone.getWorldPosition(tmpA)
    child.getWorldPosition(tmpB)
    tmpDir.copy(tmpB).sub(tmpA).normalize()
    bone.getWorldQuaternion(tmpRestQ)
    let best = { score: -Infinity, axis: new T.Vector3(0, 0, 1), sign: 1 }
    for (const axis of [new T.Vector3(1, 0, 0), new T.Vector3(0, 1, 0), new T.Vector3(0, 0, 1)]) {
      for (const sign of [-1, 1]) {
        tmpDeltaQ.setFromAxisAngle(axis, sign * 0.1)
        tmpWorldQ.copy(tmpRestQ).multiply(tmpDeltaQ).multiply(tmpRestQ.clone().invert())
        const moved = tmpDir.clone().applyQuaternion(tmpWorldQ)
        const score = tmpDir.y - moved.y
        if (score > best.score) best = { score, axis: axis.clone(), sign }
      }
    }
    return best
  }
  const swingL = armSwingAxis(upperArmL, foreArmL)
  const swingR = armSwingAxis(upperArmR, foreArmR)
  let phase = 0
  let blend = 0
  let elapsed = 0

  function setRotation(bone, x = 0, y = 0, z = 0) {
    if (!bone || !rest.has(bone)) return
    euler.set(x, y, z)
    offsetQ.setFromEuler(euler)
    bone.quaternion.copy(rest.get(bone)).multiply(offsetQ)
  }

  function resetPose() {
    for (const bone of mapped) bone.quaternion.copy(rest.get(bone))
  }

  function locomotion(dt, state) {
    const speed = state.speed || 0
    const target = speed > 0.28 ? 1 : 0
    blend += (target - blend) * (1 - Math.exp(-dt * 9))
    phase += dt * speed * 2.23
    const s = Math.sin(phase)
    const stride = (speed > 5.2 ? 0.62 : 0.46) * blend

    setRotation(thighL, s * stride)
    setRotation(thighR, -s * stride)
    setRotation(shinL, -0.42 * Math.max(0, -s) * blend)
    setRotation(shinR, -0.42 * Math.max(0, s) * blend)
    setRotation(footL, 0.10 * Math.max(0, s) * blend)
    setRotation(footR, 0.10 * Math.max(0, -s) * blend)
    setRotation(upperArmL, -s * 0.34 * blend)
    setRotation(upperArmR, s * 0.34 * blend)
    setRotation(foreArmL, -0.10 * blend)
    setRotation(foreArmR, -0.10 * blend)
    setRotation(spine, 0.012 * Math.sin(elapsed * 2.1))

    const grip = T.MathUtils.clamp(state.grip || 0, 0, 1)
    if (grip > 0) {
      setRotation(upperArmR, T.MathUtils.lerp(s * 0.34 * blend, 1.18, grip), 0, T.MathUtils.lerp(0, 0.20, grip))
      setRotation(foreArmR, T.MathUtils.lerp(-0.10 * blend, -0.42, grip))
    }
  }

  function emotePose(state) {
    const emote = state.emote
    const k = T.MathUtils.clamp(emote?.k ?? 1, 0, 1)
    if (emote?.name === 'bow') {
      setRotation(spine, 0.30 * k)
      setRotation(upperArmL, 0.92 * k, 0, -0.18 * k)
      setRotation(upperArmR, 0.92 * k, 0, 0.18 * k)
      setRotation(foreArmL, -0.25 * k)
      setRotation(foreArmR, -0.25 * k)
      return true
    }
    if (emote?.name === 'wave') {
      const wave = Math.sin(elapsed * 9) * 0.16 * k
      setRotation(upperArmR, -0.18 * k, 0, -2.22 * k)
      setRotation(foreArmR, -0.22 * k, 0, wave)
      return true
    }
    if (emote?.name === 'sit') {
      setRotation(thighL, 1.28 * k)
      setRotation(thighR, 1.28 * k)
      setRotation(shinL, -1.18 * k)
      setRotation(shinR, -1.18 * k)
      setRotation(spine, 0.05 * k)
      return true
    }
    return false
  }

  function lifePose(life) {
    if (!life) return false
    const k = T.MathUtils.clamp(life.k ?? 1, 0, 1)
    if (k <= 0.01) return false
    if (life.name === 'sweep') {
      const s = Math.sin(elapsed * 3.35)
      setRotation(spine, 0.04, 0.13 * s * k)
      setRotation(upperArmR, (0.88 + 0.20 * s) * k, 0, 0.10 * k)
      setRotation(foreArmR, -0.28 * k)
      setRotation(upperArmL, 0.58 * k, 0, -0.12 * k)
      return true
    }
    if (life.name === 'greet') {
      const bow = Math.sin((elapsed % 3.6) / 3.6 * Math.PI) * k
      setRotation(spine, 0.27 * bow)
      setRotation(upperArmL, 0.86 * bow, 0, -0.18 * bow)
      setRotation(upperArmR, 0.86 * bow, 0, 0.18 * bow)
      setRotation(foreArmL, -0.22 * bow)
      setRotation(foreArmR, -0.22 * bow)
      return true
    }
    if (life.name === 'talk') {
      const gesture = Math.max(0, Math.sin(elapsed * 2.55)) * k
      setRotation(upperArmR, (0.52 + 0.18 * gesture) * k, 0, 0.16 * k)
      setRotation(foreArmR, -0.30 * gesture * k)
      return true
    }
    return false
  }

  return {
    kind: 'procedural-humanoid',
    bones: { hip, spine, head, handL, handR, thighL, thighR, shinL, shinR },
    update(dt, state = {}) {
      if (!dt) return
      elapsed += dt
      resetPose()
      model.position.y = baseY
      let sitK = 0
      if (!lifePose(state.life)) {
        emotePose(state)
        if (state.emote?.name === 'sit') sitK = T.MathUtils.clamp(state.emote.k ?? 0, 0, 1)
        if (!sitK && state.emote) {
          // Bow/wave own the full upper-body pose; keep their arm correction.
        } else if (!state.emote) {
          locomotion(dt, state)
        }
      }
      model.position.y = baseY - 0.27 * sitK
      if (upperArmL) {
        relaxQ.setFromAxisAngle(swingL.axis, swingL.sign * armRelax)
        upperArmL.quaternion.multiply(relaxQ)
      }
      if (upperArmR) {
        relaxQ.setFromAxisAngle(swingR.axis, swingR.sign * armRelax)
        upperArmR.quaternion.multiply(relaxQ)
      }
    },
    reset() {
      phase = 0
      blend = 0
      resetPose()
    }
  }
}
