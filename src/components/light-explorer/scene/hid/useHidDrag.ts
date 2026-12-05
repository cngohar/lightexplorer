import { useEffect, useRef } from 'react'
import { useThree, type ThreeEvent } from '@react-three/fiber'
import type { OrbitControls } from 'three-stdlib'
import type { Camera, Object3D, Vector3 } from 'three'
import { setSceneCursor } from '@/lib/safe-canvas-events'

export function hidScreenPoint(object: Object3D, local: Vector3, camera: Camera, area: DOMRect) {
  const point = object.localToWorld(local).project(camera)
  return { x: area.left + (point.x + 1) * area.width / 2, y: area.top + (1 - point.y) * area.height / 2 }
}

/** Reserve one pointer for a bench control and hand it back to the camera on release. */
export function useHidDrag(grab?: (event: ThreeEvent<PointerEvent>, area: DOMRect) => ((event: PointerEvent) => void) | undefined) {
  const get = useThree((state) => state.get)
  const release = useRef<(() => void) | null>(null)
  const enabled = Boolean(grab)
  useEffect(() => () => release.current?.(), [enabled])

  if (!grab) return {}
  return {
    onPointerOver: (event: ThreeEvent<PointerEvent>) => {
      if (!release.current) setSceneCursor(event, 'grab')
    },
    onClick: (event: ThreeEvent<MouseEvent>) => event.stopPropagation(),
    onPointerDown: (event: ThreeEvent<PointerEvent>) => {
      if (event.nativeEvent.button !== 0 || release.current) return
      const { controls, gl } = get()
      const surface = gl.domElement
      const update = grab(event, surface.getBoundingClientRect())
      if (!update) return
      event.stopPropagation()
      const cameraControls = controls as OrbitControls | null
      const cameraEnabled = cameraControls?.enabled
      if (cameraControls) cameraControls.enabled = false
      surface.style.cursor = 'grabbing'
      const pointer = event.nativeEvent.pointerId
      const move = (next: PointerEvent) => { if (next.pointerId === pointer) update(next) }
      const end = (next: PointerEvent) => { if (next.pointerId === pointer) release.current?.() }
      const blur = () => release.current?.()
      release.current = () => {
        release.current = null
        if (cameraControls && cameraEnabled !== undefined) cameraControls.enabled = cameraEnabled
        surface.style.cursor = 'grab'
        window.removeEventListener('pointermove', move)
        window.removeEventListener('pointerup', end)
        window.removeEventListener('pointercancel', end)
        window.removeEventListener('blur', blur)
        surface.removeEventListener('lostpointercapture', end)
        if (surface.hasPointerCapture(pointer)) surface.releasePointerCapture(pointer)
      }
      window.addEventListener('pointermove', move)
      window.addEventListener('pointerup', end)
      window.addEventListener('pointercancel', end)
      window.addEventListener('blur', blur)
      surface.addEventListener('lostpointercapture', end)
      try {
        if (surface.isConnected) surface.setPointerCapture(pointer)
      } catch {
        // The window listeners still receive the release if capture is unavailable.
      }
    },
  }
}
