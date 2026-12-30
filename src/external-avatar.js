import {adaptSculler} from './rowing.js'
import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {clone as cloneSkeleton} from 'three/examples/jsm/utils/SkeletonUtils.js'
import {getHeroEnvironment} from './wardrobe.js'
import {createProceduralRig} from './procedural-avatar.js'

const TARGET_HEIGHT = 1.62
const norm = s => String(s || '').toLowerCase()
const gltfCache = new Map()
function loadGLTF(url) {
  if (!gltfCache.has(url)) {
    gltfCache.set(url, new GLTFLoader().loadAsync(url))
  }
  return gltfCache.get(url)
}

function findClip(clips, ...patterns) {
  return clips.find(clip => {
    const name = norm(clip.name)
    return patterns.some(pattern => pattern instanceof RegExp ? pattern.test(name) : name === pattern)
  }) || null
}

export async function loadHeroAvatar(url, handAnchor, options = {}) {
  const gltf = await loadGLTF(url)
  const model = cloneSkeleton(gltf.scene)
  model.name = 'ProceduralVisitorGLB'

  // The generated file uses centimetre-like units and may carry a 2 m bound.
  // Normalize only height and feet; keep x/z origin because locomotion and the
  // lantern anchor are authored around the root bone.
  model.updateMatrixWorld(true)
  const box = new T.Box3().setFromObject(model)
  const size = box.getSize(new T.Vector3())
  const scale = TARGET_HEIGHT / Math.max(size.y, 0.001)
  model.scale.setScalar(scale)
  model.position.y = -box.min.y * scale

  const env = getHeroEnvironment?.() || null
  model.traverse(object => {
    if (!object.isMesh) return
    object.castShadow = false
    object.receiveShadow = true
    object.frustumCulled = false
    const materialMissing = !object.material || (Array.isArray(object.material) && object.material.length === 0)
    const defaultWhite = object.material && !Array.isArray(object.material) &&
      object.material.isMeshStandardMaterial && !object.material.map &&
      object.material.color && object.material.color.getHex() === 0xffffff
    if (materialMissing || defaultWhite || options.palette === 'coat') {
      const name = (object.name || '').toLowerCase()
      let color = 0x6b5a48
      if (name.includes('body')) color = 0xd2a98c
      else if (name.includes('eye') && !name.includes('lash')) color = 0xe8e2d4
      else if (name.includes('lash')) color = 0x241c18
      else if (name.includes('glove')) color = 0x3a2b24
      else if (name.includes('hat')) color = 0x2b2927
      else if (name.includes('shoe')) color = 0x201d1b
      else if (name.includes('bottom')) color = 0x30343a
      else if (name.includes('top')) color = 0x5a4636
      object.material = new T.MeshStandardMaterial({color, roughness: 0.86})
    }
    const materials = Array.isArray(object.material) ? object.material : [object.material]
    for (const material of materials) {
      if (!material) continue
      if (/parcel|shipping label|packing tape/i.test(material.name || '')) {
        material.visible = false
        continue
      }
      if (env) {
        material.envMap = env
        material.envMapIntensity = material.metalness > 0.25 ? 0.85 : 0.52
        material.needsUpdate = true
      }
      // AI-generated cloth textures can look harsh under image-based light.
      if ('roughness' in material && material.roughness < 0.38 && !material.metalness) {
        material.roughness = 0.48
      }
    }
  })

  const holder = new T.Group()
  holder.name = 'QingAvatarHolder'
  // The generated glTF faces +Z; the garden controller uses local -Z forward.
  holder.rotation.y = Math.PI
  holder.add(model)

  let rightHand = model.getObjectByName('RightHand') ||
    model.getObjectByName('Hand_R') ||
    model.getObjectByName('RightHand1')
  if (!rightHand) {
    model.traverse(object => {
      if (rightHand || !object.isBone) return
      const name = norm(object.name)
      if (/(index|middle|ring|pinky|thumb|finger)/.test(name)) return
      if (name.includes('righthand') || name === 'hand.r' || name.endsWith('hand_r') || name.endsWith('hand.r')) {
        rightHand = object
      }
    })
  }
  // 道具挂点放在 holder 下而不是直接绑在手掌骨上：不同骨架的手部局部轴差异很大，
  // 每帧只复制手掌世界坐标，可保证灯笼/扫帚始终竖直且不被手腕轴向带偏。
  if (handAnchor) {
    holder.add(handAnchor)
    handAnchor.position.set(0, 0.75, 0.02)
    handAnchor.rotation.set(0, 0, 0)
  }
  const anchorWorld = new T.Vector3()
  function syncHandAnchor() {
    if (!handAnchor || !rightHand) return
    holder.updateMatrixWorld(true)
    rightHand.getWorldPosition(anchorWorld)
    holder.worldToLocal(anchorWorld)
    handAnchor.position.copy(anchorWorld)
    handAnchor.quaternion.identity()
  }

  if (options.procedural) {
    const rig = createProceduralRig(model)
    const scull = adaptSculler(holder)
    return {
      kind: 'procedural-glb',
      holder,
      model,
      mixer: null,
      clips: [],
      handBone: rightHand,
      update(dt, state = {}) {
        scull(state.boat ? state.rowing : null)
        if(!state.boat)rig.update(dt, state)
        syncHandAnchor()
      },
      reset() { rig.reset() }
    }
  }

  const mixer = new T.AnimationMixer(model)
  const clips = gltf.animations || []
  const clipMap = {
    idle: findClip(clips, 'idle'),
    walk: findClip(clips, 'walk'),
    run: findClip(clips, 'run'),
    back: findClip(clips, 'walk backwards', /backward/),
    jumpStart: findClip(clips, 'jump start', /jump.*start/),
    air: findClip(clips, /jump \(in air\)/, /in air/, /jump.*air/),
    land: findClip(clips, 'jump land', /land/),
    runningJump: findClip(clips, 'running jump'),
    wave: findClip(clips, 'wave'),
    bow: findClip(clips, 'bow'),
    sitDown: findClip(clips, 'sit down (chair)', /sit down/),
    sitIdle: findClip(clips, 'sit idle (chair)', /sit idle/),
    stand: findClip(clips, 'stand up (chair)', /stand up/),
    carryIdle: findClip(clips, 'carry idle'),
    carryWalk: findClip(clips, 'carry walk')
  }
  const actions = {}
  for (const [key, clip] of Object.entries(clipMap)) {
    if (clip) actions[key] = mixer.clipAction(clip)
  }

  let currentName = ''
  let currentAction = null
  let forcedUntil = 0
  let sitEngaged = false
  const clock = {t: 0}

  function play(name, {once = false, fade = 0.18} = {}) {
    const action = actions[name]
    if (!action || currentName === name) return action
    action.reset()
    action.enabled = true
    action.paused = false
    action.setLoop(once ? T.LoopOnce : T.LoopRepeat, once ? 1 : Infinity)
    action.clampWhenFinished = once
    action.play()
    if (currentAction && fade > 0) action.crossFadeFrom(currentAction, fade, false)
    currentAction = action
    currentName = name
    return action
  }

  function locomotionRate(name, speed) {
    const clip = clipMap[name]
    if (!clip || !['walk', 'run', 'carryWalk', 'back'].includes(name)) return 1
    // Match the old procedural rig's cadence: phase += dt * speed * 2.23.
    const cyclesPerSecond = Math.max(0.45, speed * 2.23 / (Math.PI * 2))
    return T.MathUtils.clamp(cyclesPerSecond * clip.duration, 0.55, 2.4)
  }

  function update(dt, state = {}) {
    if (!dt) return
    clock.t += dt
    const speed = state.speed || 0
    const grip = state.grip || 0
    const air = !!state.air
    const land = state.land || 0
    const emote = state.emote || null

    if (forcedUntil > 0) {
      forcedUntil -= dt
    } else if (emote?.name === 'bow' && actions.bow) {
      play('bow', {once: true, fade: 0.12})
    } else if (emote?.name === 'wave' && actions.wave) {
      play('wave', {once: true, fade: 0.12})
    } else if (emote?.name === 'sit' && (actions.sitDown || actions.sitIdle)) {
      sitEngaged = true
      const k = T.MathUtils.clamp(emote.k ?? 1, 0, 1)
      if (k > 0.985 && actions.sitIdle) {
        play('sitIdle', {fade: 0.22})
      } else if (actions.sitDown) {
        const action = play('sitDown', {fade: 0.16})
        if (action) {
          action.paused = true
          action.time = Math.min(k, 0.985) * Math.max(0.01, clipMap.sitDown.duration)
        }
      }
    } else {
      if (sitEngaged) {
        sitEngaged = false
        if (actions.stand) {
          const action = play('stand', {once: true, fade: 0.18})
          forcedUntil = clipMap.stand?.duration || 1.1
          if (action) action.clampWhenFinished = true
        }
      }
      if (forcedUntil <= 0) {
        let next = 'idle'
        if (air) next = land > 0 && actions.land ? 'land' : (actions.air ? 'air' : 'jumpStart')
        else if (grip > 0.55) next = speed > 0.45 && actions.carryWalk ? 'carryWalk' : 'carryIdle'
        else if (speed > 5.4 && actions.run) next = 'run'
        else if (speed > 0.32 && actions.walk) next = 'walk'
        else next = 'idle'
        if (!actions[next]) next = actions.idle ? 'idle' : currentName
        const action = play(next, {fade: air || land > 0 ? 0.08 : 0.2})
        if (action && currentName === next) {
          action.timeScale = locomotionRate(next, speed)
        }
      }
    }

    mixer.update(dt)
    syncHandAnchor()
  }

  function reset() {
    forcedUntil = 0
    sitEngaged = false
    currentName = ''
    currentAction = null
    mixer.stopAllAction()
  }

  return {
    kind: 'external-glb',
    holder,
    model,
    mixer,
    clips,
    handBone: rightHand,
    update,
    reset,
    get currentClip() { return currentName }
  }
}
