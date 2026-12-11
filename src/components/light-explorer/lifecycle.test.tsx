import assert from 'node:assert/strict'
import { after, before, beforeEach, test, type TestContext } from 'node:test'
import { act, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { createRoot as createScene, type RenderProps } from '@react-three/fiber'
import { EventDispatcher, PerspectiveCamera, Vector3 } from 'three'
import { Window } from 'happy-dom'
import { EDISON_TOUR_STOPS } from '@/data/edison-tour'
import { livePerf, useExplorer } from '@/lib/explorer-store'
import { requestSnapshot } from '@/lib/scene-capture'
import CameraDirector from './scene/CameraDirector'
import LaboratoryRuntime, { configureCampusCanvas } from './scene/LaboratoryRuntime'
import CoachMarks from './ui/CoachMarks'

const browser = new Window({ url: 'http://localhost' })
const savedState = useExplorer.getState()
const savedPerf = { ...livePerf }

before(() => {
  Object.assign(globalThis, { window: browser, document: browser.document, IS_REACT_ACT_ENVIRONMENT: true })
})

beforeEach(() => {
  useExplorer.setState(useExplorer.getInitialState(), true)
  window.localStorage.clear()
})

after(async () => {
  useExplorer.setState(savedState, true)
  Object.assign(livePerf, savedPerf)
  for (const key of ['window', 'document', 'IS_REACT_ACT_ENVIRONMENT']) Reflect.deleteProperty(globalThis, key)
  await browser.happyDOM.close()
})

async function createSceneRoot(options: RenderProps<HTMLCanvasElement> = {}) {
  const canvas = document.createElement('canvas')
  const root = createScene(canvas)
  const gl = { domElement: canvas, render() {}, setSize() {}, setPixelRatio() {} }
  await root.configure({
    frameloop: 'never',
    gl,
    ...options,
  })
  return root
}

// Run the real frame subscribers with a manually stepped clock and no GPU.
async function mountScene(t: TestContext, children: ReactNode, options: RenderProps<HTMLCanvasElement> = {}) {
  const root = await createSceneRoot(options)
  const store = await act(async () => root.render(children))
  t.after(async () => { await act(() => root.unmount()) })
  return (dt: number) => {
    const state = store.getState()
    state.advance(state.clock.elapsedTime + dt)
  }
}

async function mountCamera(t: TestContext) {
  const camera = new PerspectiveCamera()
  camera.position.set(3.8, 3, 6)
  const controls = Object.assign(new EventDispatcher(), { target: new Vector3(), update() {} })
  const frame = await mountScene(t, <CameraDirector />, { camera, onCreated: (state) => state.set({ controls }) })
  return { camera, controls, frame }
}

test('finishing the intro preserves the camera target selected during the dolly', async (t) => {
  useExplorer.setState({ intro: true, entered: false })
  const { camera, controls, frame } = await mountCamera(t)
  frame(0.1)
  assert.ok(camera.position.z < 6 && camera.position.z > 5.95)

  await act(() => useExplorer.setState({ tourStep: 2 }))
  await act(() => useExplorer.getState().enterLab())
  for (let i = 0; i < 50; i++) frame(0.1)
  const pose = EDISON_TOUR_STOPS[2].pose
  assert.ok(camera.position.distanceTo(new Vector3(...pose.slice(0, 3))) < 0.02)
  assert.ok(controls.target.distanceTo(new Vector3(...pose.slice(3))) < 0.02)
})

test('a camera mounted without the intro eases into the seated view', async (t) => {
  useExplorer.setState({ entered: true, intro: false, mode: 'cutaway' })
  const { camera, frame } = await mountCamera(t)
  const seated = new Vector3(0.95, 1.95, 2.8)
  frame(0.1)
  assert.ok(camera.position.z < 6 && camera.position.z > seated.z)
  for (let i = 0; i < 50; i++) frame(0.1)
  assert.ok(camera.position.distanceTo(seated) < 0.02)
})

test('unmounting a lab canvas releases only its own capture and debug references', async (t) => {
  const previous = await createSceneRoot({ onCreated: configureCampusCanvas })
  await act(async () => previous.render(<LaboratoryRuntime />))
  const current = await createSceneRoot({ onCreated: configureCampusCanvas })
  const store = await act(async () => current.render(<LaboratoryRuntime />))
  const { gl, scene, camera } = store.getState()
  const render = t.mock.method(gl, 'render')

  await act(() => previous.unmount())
  assert.equal(Reflect.get(window, '__leScene'), scene)
  assert.equal(Reflect.get(window, '__leCamera'), camera)
  requestSnapshot()
  assert.equal(render.mock.callCount(), 1)
  assert.deepEqual(render.mock.calls[0].arguments, [scene, camera])

  await act(() => current.unmount())
  assert.equal(requestSnapshot(), false)
  assert.equal(render.mock.callCount(), 1)
  assert.equal(Reflect.get(window, '__leScene'), undefined)
  assert.equal(Reflect.get(window, '__leCamera'), undefined)
})

test('returning to auto during a quality cooldown starts a fresh grace period', async (t) => {
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'], now: 10_000 })
  t.mock.method(performance, 'now', () => Date.now())
  useExplorer.setState({ view: 'fluorescent', entered: true, quality: 'auto', effectiveQuality: 'high', detectedTier: 2 })
  const frame = await mountScene(t, <LaboratoryRuntime />)
  const renderFor = (ms: number) => act(() => {
    for (let elapsed = 0; elapsed < ms; elapsed += 50) {
      t.mock.timers.tick(50)
      frame(0.05) // 20 FPS, low enough to demote either tier
    }
  })
  const tier = () => useExplorer.getState().effectiveQuality
  await renderFor(5200)
  assert.equal(tier(), 'medium')
  await renderFor(2100)
  await act(() => useExplorer.getState().setQuality('low'))
  await act(() => useExplorer.getState().setQuality('auto'))
  await renderFor(4700) // old cooldown would have allowed a full 3.5 s sample by now
  assert.equal(tier(), 'high')
  await renderFor(500)
  assert.equal(tier(), 'medium')
  await renderFor(4000)
  assert.equal(tier(), 'medium')
  await renderFor(2600)
  assert.equal(tier(), 'low')
})

async function mountCoaches(t: TestContext) {
  t.mock.timers.enable({ apis: ['setInterval', 'setTimeout'] })
  const container = document.createElement('div')
  const root = createRoot(container)
  await act(() => root.render(<CoachMarks />))
  t.after(async () => { await act(() => root.unmount()) })
  return { container, tick: (ms: number) => act(() => t.mock.timers.tick(ms)) }
}

test('completing a coach mark just before reveal keeps it hidden during the advance', async (t) => {
  useExplorer.setState({ view: 'fluorescent', entered: true })
  const { container, tick } = await mountCoaches(t)
  await tick(1000)
  await act(() => useExplorer.getState().setMode('cutaway'))
  await tick(200) // completion polled at 1.2 s
  await tick(200) // original reveal was due at 1.4 s
  assert.equal(container.textContent, '')
  await tick(300) // next mark starts at 1.7 s
  await tick(1400)
  assert.match(container.textContent, /thermal starter/)
})

test('switching eras cancels the previous coach mark’s delayed advance', async (t) => {
  useExplorer.setState({ view: 'fluorescent', entered: true, mode: 'cutaway' })
  const { container, tick } = await mountCoaches(t)
  await tick(400) // the cutaway hint is complete, with its advance still pending
  await act(() => useExplorer.getState().setView('led'))
  await tick(500)
  await tick(900)
  assert.match(container.textContent, /Origins Gallery/)
  assert.equal(window.localStorage.getItem('le-coach-1938'), null)
})

test('a blocked final coach mark waits to record completion until the overlay closes', async (t) => {
  useExplorer.setState({ view: 'fluorescent', entered: true, mode: 'cutaway' })
  const { container, tick } = await mountCoaches(t)
  await tick(400)
  await tick(500) // the power hint is now waiting to appear
  await act(() => useExplorer.setState({ achievementsOpen: true, powered: true }))
  await tick(11_000)
  assert.equal(container.textContent, '')
  assert.equal(window.localStorage.getItem('le-coach-1938'), null)
  await act(() => useExplorer.setState({ achievementsOpen: false }))
  await tick(400)
  assert.equal(window.localStorage.getItem('le-coach-1938'), 'done')
})
