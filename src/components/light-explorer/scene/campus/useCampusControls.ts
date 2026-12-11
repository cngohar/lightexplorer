import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { hasOpenDialog } from '@/components/ui/dialog'
import { useExplorer } from '@/lib/explorer-store'
import type { Action } from '../edison/factory-work'
import type { CampusPoint } from './campus-position'

export type WalkTarget = CampusPoint & { action?: Action }
export type CampusControls<T extends WalkTarget = WalkTarget> = {
  keys: Set<string>
  target: T | null
  position: CampusPoint
  busy: boolean
}

const MOVEMENT = new Set(['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'])

export function useCampusControls<T extends WalkTarget>(start: CampusPoint, canWalkTo: (target: T) => boolean, beforeMove?: () => void) {
  const controls = useRef<CampusControls<T>>({ keys: new Set(), target: null, position: { ...start }, busy: false })
  const [message, setMessage] = useState('')

  const stopWalking = useCallback(() => {
    controls.current.keys.clear()
    controls.current.target = null
  }, [])

  const walkTo = useCallback((target: T) => {
    if (controls.current.busy || useExplorer.getState().transitioning || !canWalkTo(target)) return
    beforeMove?.()
    setMessage('')
    stopWalking()
    controls.current.target = target
  }, [beforeMove, canWalkTo, stopWalking])

  return { controls, message, setMessage, stopWalking, walkTo }
}

export function useCampusKeys<T extends WalkTarget>({ controls, blocked, beforeMove, onInteract, onEscape, enterToInteract = false }: {
  controls: RefObject<CampusControls<T>>
  blocked: () => boolean
  beforeMove: () => void
  onInteract: () => void
  onEscape?: () => void
  enterToInteract?: boolean
}) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing || event.ctrlKey || event.metaKey || event.altKey ||
        useExplorer.getState().transitioning || blocked() || hasOpenDialog()) return
      if (event.key !== 'Escape' && event.target instanceof HTMLElement && event.target.closest('input, textarea, select, [contenteditable]')) return
      const input = controls.current
      const key = event.key.toLowerCase()
      if (key === 'escape') onEscape?.()
      else if (MOVEMENT.has(key)) {
        event.preventDefault()
        if (!input.busy) {
          beforeMove()
          input.keys.add(key)
          input.target = null
        }
      } else if (!event.repeat && !input.busy && (key === 'e' || (enterToInteract && key === 'enter' &&
        !(event.target instanceof HTMLElement && event.target.closest('button, a, summary, [role="button"]'))))) {
        if (key === 'enter') event.preventDefault()
        onInteract()
      }
    }
    const onKeyUp = (event: KeyboardEvent) => { controls.current.keys.delete(event.key.toLowerCase()) }
    const clearKeys = () => { controls.current.keys.clear() }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', clearKeys)
    document.addEventListener('visibilitychange', clearKeys)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', clearKeys)
      document.removeEventListener('visibilitychange', clearKeys)
    }
  }, [blocked, beforeMove, controls, onEscape, onInteract, enterToInteract])
}
